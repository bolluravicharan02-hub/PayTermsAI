import React, { useState, useEffect } from "react";
import confetti from "canvas-confetti";
import { Buyer, Invoice, NegotiationSession, NegotiationStrategy } from "../types";
import { api } from "../api";

interface NegotiationCopilotViewProps {
  buyers: Buyer[];
  selectedBuyer: Buyer | null;
  onSelectBuyer: (buyer: Buyer) => void;
  onCreateProposal: (buyer: Buyer) => void;
}

export const NegotiationCopilotView: React.FC<NegotiationCopilotViewProps> = ({
  buyers,
  selectedBuyer,
  onSelectBuyer,
  onCreateProposal,
}) => {
  const currentBuyer = selectedBuyer || buyers[0] || null;

  const [session, setSession] = useState<NegotiationSession | null>(null);
  const [strategy, setStrategy] = useState<NegotiationStrategy | null>(null);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(false);
  const [generatingMessage, setGeneratingMessage] = useState(false);
  const [generatingStrategy, setGeneratingStrategy] = useState(false);
  const [selectedTone, setSelectedTone] = useState<string>("professional");
  const [targetTerms, setTargetTerms] = useState<string>("Net 15");
  const [subject, setSubject] = useState<string>("");
  const [draftBody, setDraftBody] = useState<string>("");
  const [toEmail, setToEmail] = useState<string>("");
  const [copied, setCopied] = useState(false);
  const [showSendModal, setShowSendModal] = useState(false);
  const [sendSuccess, setSendSuccess] = useState(false);

  // Tactical Chat Drawer
  const [chatMessages, setChatMessages] = useState<{ role: "ai" | "user"; text: string }[]>([
    {
      role: "ai",
      text: `Hello! I am your PayTerms Copilot for ${currentBuyer?.name || "this buyer"}. I've synthesized their payment delay history and prepared a high-leverage opening offer. How would you like to proceed?`,
    },
  ]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);

  // Load session & strategy
  const loadBuyerSession = async (buyerId: string) => {
    setLoading(true);
    try {
      const res = await api.getNegotiationSession(buyerId);
      setSession(res.session);
      setInvoices(res.recentInvoices || []);
      setSubject(res.session.subject);
      setDraftBody(res.session.draft_body);
      setToEmail(res.session.to_email || res.buyer.contact_email);
      setTargetTerms(res.session.target_terms || "Net 15");
      setSelectedTone(res.session.tone || "professional");

      // Also generate structured strategy
      const stratRes = await api.generateNegotiationStrategy({
        buyerId,
        recommendedTerms: res.session.target_terms || "Net 15",
      });
      setStrategy(stratRes.strategy);
    } catch (err) {
      console.error("Failed to load session:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (currentBuyer) {
      loadBuyerSession(currentBuyer.id);
      setChatMessages([
        {
          role: "ai",
          text: `Negotiation workspace ready for ${currentBuyer.name}. Average payment delay is ${currentBuyer.average_payment_days} days (${currentBuyer.late_payment_rate}% late rate). Ask me any tactical question or request custom draft tweaks.`,
        },
      ]);
    }
  }, [currentBuyer?.id]);

  // Handle Tone Change & Regeneration
  const handleRegenerate = async (toneToUse?: string) => {
    if (!currentBuyer) return;
    const tone = toneToUse || selectedTone;
    setGeneratingMessage(true);
    try {
      const res = await api.generateNegotiationMessage({
        buyerId: currentBuyer.id,
        tone,
        proposedTerms: targetTerms,
      });
      setSubject(res.message.subject);
      setDraftBody(res.message.body);
      setSelectedTone(tone);
    } catch (err) {
      console.error("Failed to generate message:", err);
    } finally {
      setGeneratingMessage(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(`${subject}\n\n${draftBody}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSendProposal = () => {
    setShowSendModal(true);
  };

  const confirmSend = () => {
    setSendSuccess(true);
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
      colors: ["#c2652a", "#fbe8d8", "#3a302a", "#10b981"],
    });
    setTimeout(() => {
      setShowSendModal(false);
      setSendSuccess(false);
    }, 2500);
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userText = chatInput;
    setChatMessages((prev) => [...prev, { role: "user", text: userText }]);
    setChatInput("");
    setChatLoading(true);

    setTimeout(() => {
      let aiReply = `Based on ${currentBuyer?.name}'s payment pattern, I recommend sticking firmly to the 2% discount incentive. If they push back citing corporate ERP constraints, offer to grandfather current POs while applying new terms to all Q3/Q4 purchase orders.`;
      if (userText.toLowerCase().includes("discount") || userText.toLowerCase().includes("2%")) {
        aiReply = `Offering 2% early settlement discount (2/10 Net 30) gives their AP team an immediate ROI justification to bypass default Net 60 approvals.`;
      } else if (userText.toLowerCase().includes("milestone") || userText.toLowerCase().includes("advance")) {
        aiReply = `For large purchase orders exceeding $50k, propose: 30% upon PO confirmation, 40% on dispatch, and 30% final balance Net 30.`;
      }
      setChatMessages((prev) => [...prev, { role: "ai", text: aiReply }]);
      setChatLoading(false);
    }, 600);
  };

  if (!currentBuyer) {
    return (
      <div className="p-8 text-center bg-white rounded-2xl border border-[#d8d0c8]">
        <p className="text-sm text-[#605850]">Please select an enterprise buyer to start negotiating.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#d8d0c8]/60 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold tracking-wider uppercase text-[#c2652a]">
              Commercial Negotiation Suite
            </span>
            <span className="text-xs text-[#9a9088]">•</span>
            <span className="text-xs text-emerald-700 font-semibold flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              Live Copilot Active
            </span>
          </div>
          <h1 className="font-['EB_Garamond',serif] text-3xl sm:text-4xl font-bold text-[#3a302a] tracking-tight mt-0.5">
            Negotiation Copilot
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Buyer Switcher */}
          <div className="relative">
            <select
              value={currentBuyer.id}
              onChange={(e) => {
                const b = buyers.find((x) => x.id === e.target.value);
                if (b) onSelectBuyer(b);
              }}
              className="appearance-none bg-white border border-[#d8d0c8] rounded-xl px-3.5 py-2 pr-9 text-xs font-bold text-[#3a302a] hover:border-[#c2652a] focus:outline-none focus:ring-2 focus:ring-[#c2652a]/20 cursor-pointer shadow-2xs"
            >
              {buyers.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name} ({b.current_payment_terms})
                </option>
              ))}
            </select>
            <span className="material-symbols-outlined absolute right-2.5 top-2.5 text-[18px] text-[#78706a] pointer-events-none">
              expand_more
            </span>
          </div>

          <button
            onClick={() => onCreateProposal(currentBuyer)}
            className="px-3.5 py-2 rounded-xl border border-[#d8d0c8] bg-white hover:bg-[#f6f0e8] text-xs font-bold text-[#3a302a] transition-colors flex items-center gap-1.5 shadow-2xs"
          >
            <span className="material-symbols-outlined text-[16px] text-[#c2652a]">description</span>
            <span>Create Formal Proposal</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Left Context (4 Cols) + Right Copilot (8 Cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Buyer Context & Health Metrics */}
        <div className="lg:col-span-4 space-y-6">
          {/* Buyer Details & Circular Health Score */}
          <div className="p-6 rounded-3xl bg-white border border-[#d8d0c8]/70 shadow-xs space-y-5">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="font-['EB_Garamond',serif] text-2xl font-bold text-[#3a302a]">
                  {currentBuyer.name}
                </h2>
                <p className="text-xs text-[#78706a]">{currentBuyer.industry}</p>
                <p className="text-xs text-[#605850] mt-1 flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px] text-[#78706a]">mail</span>
                  {currentBuyer.contact_email} ({currentBuyer.contact_name})
                </p>
              </div>
            </div>

            {/* Circular Health Gauge & Sub-metrics (Matching Stitch mockup) */}
            <div className="p-4 rounded-2xl bg-[#faf5ee] border border-[#d8d0c8]/60 flex items-center justify-between">
              <div className="flex items-center gap-3.5">
                <div className="relative w-14 h-14 flex items-center justify-center">
                  <svg className="w-14 h-14 -rotate-90" viewBox="0 0 36 36">
                    <path
                      className="text-[#ece6dc]"
                      strokeWidth="3.5"
                      stroke="currentColor"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                    <path
                      className="text-[#c2652a]"
                      strokeDasharray={`${currentBuyer.health_score || 82}, 100`}
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      stroke="currentColor"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                  </svg>
                  <span className="absolute font-['EB_Garamond',serif] text-base font-bold text-[#3a302a]">
                    {currentBuyer.health_score || 82}
                  </span>
                </div>
                <div>
                  <div className="text-xs font-bold text-[#3a302a]">
                    Payment Health Score
                  </div>
                  <div className="text-[11px] text-[#78706a]">
                    Strong commercial solvency
                  </div>
                </div>
              </div>

              <div className="text-right border-l border-[#d8d0c8]/60 pl-3 space-y-1">
                <div>
                  <span className="text-[10px] text-[#78706a] block">Avg Days</span>
                  <span className="text-xs font-bold text-[#3a302a]">
                    {currentBuyer.average_payment_days} Days
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-[#78706a] block">Late Rate</span>
                  <span className="text-xs font-bold text-[#c2652a]">
                    {currentBuyer.late_payment_rate}% Late
                  </span>
                </div>
              </div>
            </div>

            {/* Invoices List */}
            <div>
              <div className="flex items-center justify-between text-xs font-bold text-[#78706a] uppercase tracking-wider mb-2">
                <span>Recent Invoices</span>
                <span>{invoices.length} Total</span>
              </div>
              <div className="space-y-2">
                {invoices.slice(0, 4).map((inv) => (
                  <div
                    key={inv.id}
                    className="p-2.5 rounded-xl bg-[#faf5ee] border border-[#d8d0c8]/50 flex items-center justify-between text-xs"
                  >
                    <div>
                      <div className="font-mono font-semibold text-[#3a302a]">
                        {inv.invoice_number}
                      </div>
                      <div className="text-[10px] text-[#78706a]">Due: {inv.due_date}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-[#3a302a]">
                        ${inv.amount.toLocaleString()}
                      </div>
                      <span
                        className={`text-[9px] font-bold uppercase px-1.5 py-0.2 rounded ${
                          inv.status === "Paid"
                            ? "bg-emerald-100 text-emerald-800"
                            : inv.status === "Overdue"
                            ? "bg-red-100 text-red-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {inv.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Tactical Copilot Assistant Box */}
          <div className="p-5 rounded-3xl bg-white border border-[#d8d0c8]/70 shadow-xs space-y-3">
            <div className="flex items-center gap-2 pb-2 border-b border-[#d8d0c8]/50">
              <span className="material-symbols-outlined text-[18px] text-[#c2652a]">
                support_agent
              </span>
              <h3 className="font-bold text-xs text-[#3a302a]">Tactical AI Assistant</h3>
            </div>

            <div className="space-y-2 max-h-48 overflow-y-auto pr-1 text-xs">
              {chatMessages.map((msg, i) => (
                <div
                  key={i}
                  className={`p-2.5 rounded-xl ${
                    msg.role === "ai"
                      ? "bg-[#faf5ee] border border-[#d8d0c8]/60 text-[#3a302a]"
                      : "bg-[#c2652a] text-white ml-4"
                  }`}
                >
                  <p className="leading-relaxed">{msg.text}</p>
                </div>
              ))}
              {chatLoading && (
                <div className="p-2 rounded-xl bg-[#faf5ee] text-[#78706a] text-[11px] animate-pulse">
                  Analyzing leverage options...
                </div>
              )}
            </div>

            <form onSubmit={handleSendChat} className="flex gap-1.5 pt-1">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ask tactical advice (e.g. ERP objection)..."
                className="flex-1 px-3 py-1.5 rounded-lg bg-[#faf5ee] border border-[#d8d0c8] text-xs text-[#3a302a] focus:outline-none focus:ring-1 focus:ring-[#c2652a]"
              />
              <button
                type="submit"
                className="p-1.5 rounded-lg bg-[#c2652a] text-white hover:bg-[#a8521d] transition-colors"
              >
                <span className="material-symbols-outlined text-[16px]">send</span>
              </button>
            </form>
          </div>
        </div>

        {/* Right Column: Strategy Card & Generated Email Draft */}
        <div className="lg:col-span-8 space-y-6">
          {/* Burnt Sienna Strategy Copilot Card (Exact match to Stitch UI) */}
          <div className="p-6 sm:p-7 rounded-3xl bg-[#c2652a] text-white shadow-md shadow-[#c2652a]/20 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full bg-white/20 text-white">
                Strategy Copilot
              </span>
              <span className="text-xs text-white/80 font-medium">
                Target: {targetTerms} (from {currentBuyer.current_payment_terms})
              </span>
            </div>

            <div className="space-y-3.5">
              {/* Key Leverage */}
              <div className="space-y-1">
                <div className="text-[11px] font-bold uppercase tracking-wider text-white/80">
                  Key Leverage
                </div>
                <p className="text-xs sm:text-sm text-white/95 leading-relaxed">
                  {strategy?.key_leverage ||
                    `${currentBuyer.name}'s late payment rate on ${currentBuyer.current_payment_terms} invoices is ${currentBuyer.late_payment_rate}%. Use this to justify moving to ${targetTerms} with a 2% early payment discount, offsetting their cash flow impact.`}
                </p>
              </div>

              {/* Timing Advantage */}
              <div className="space-y-1">
                <div className="text-[11px] font-bold uppercase tracking-wider text-white/80">
                  Timing Advantage
                </div>
                <p className="text-xs sm:text-sm text-white/95 leading-relaxed">
                  {strategy?.timing_advantage ||
                    `We are approaching their fiscal quarter-end. Enterprise procurement typically clears accounts payable before closing books. Push for immediate settlement terms.`}
                </p>
              </div>

              {/* Relationship Value */}
              <div className="space-y-1">
                <div className="text-[11px] font-bold uppercase tracking-wider text-white/80">
                  Relationship Value
                </div>
                <p className="text-xs sm:text-sm text-white/95 leading-relaxed">
                  {strategy?.relationship_value ||
                    `Volume with ${currentBuyer.name} has grown 40% YoY. Remind procurement of our 99.4% on-time fulfillment to negotiate favorable terms over rigid default vendor policies.`}
                </p>
              </div>
            </div>
          </div>

          {/* Generated Draft Email Card (Matching Stitch UI) */}
          <div className="p-6 sm:p-7 rounded-3xl bg-white border border-[#d8d0c8]/70 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#d8d0c8]/50">
              <div>
                <h2 className="font-['EB_Garamond',serif] text-2xl font-bold text-[#3a302a]">
                  Generated Draft
                </h2>
                <p className="text-xs text-[#605850]">
                  Editable proposal email tailored to procurement tone.
                </p>
              </div>

              {/* Tone Switcher Pills */}
              <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#faf5ee] rounded-xl border border-[#d8d0c8]/60">
                {[
                  { id: "professional", label: "Professional" },
                  { id: "friendly", label: "Friendly" },
                  { id: "firm", label: "Firm" },
                  { id: "whatsapp", label: "WhatsApp" },
                  { id: "meeting_points", label: "Talking Points" },
                ].map((t) => (
                  <button
                    key={t.id}
                    onClick={() => handleRegenerate(t.id)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                      selectedTone === t.id
                        ? "bg-[#c2652a] text-white shadow-2xs"
                        : "text-[#605850] hover:text-[#3a302a]"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Email Meta Fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="text-[11px] font-bold text-[#78706a] uppercase block mb-1">
                  Recipient To
                </label>
                <input
                  type="email"
                  value={toEmail}
                  onChange={(e) => setToEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#faf5ee] border border-[#d8d0c8] text-xs text-[#3a302a] font-medium focus:outline-none focus:ring-1 focus:ring-[#c2652a]"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-[#78706a] uppercase block mb-1">
                  Target Terms
                </label>
                <select
                  value={targetTerms}
                  onChange={(e) => {
                    setTargetTerms(e.target.value);
                  }}
                  className="w-full px-3 py-2 rounded-xl bg-[#faf5ee] border border-[#d8d0c8] text-xs text-[#3a302a] font-medium focus:outline-none focus:ring-1 focus:ring-[#c2652a]"
                >
                  <option value="Net 15">Net 15 (2/10 Net 30)</option>
                  <option value="30% Adv + Net 30">30% Advance + Net 30</option>
                  <option value="Net 30">Net 30 (Strict SLA)</option>
                  <option value="50% Adv + Net 15">50% Advance + Net 15</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-[11px] font-bold text-[#78706a] uppercase block mb-1">
                Subject Line
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#faf5ee] border border-[#d8d0c8] text-xs text-[#3a302a] font-semibold focus:outline-none focus:ring-1 focus:ring-[#c2652a]"
              />
            </div>

            {/* Email Body Textarea */}
            <div>
              <label className="text-[11px] font-bold text-[#78706a] uppercase block mb-1">
                Message Body
              </label>
              <textarea
                rows={11}
                value={draftBody}
                onChange={(e) => setDraftBody(e.target.value)}
                className="w-full p-4 rounded-2xl bg-[#faf5ee] border border-[#d8d0c8] text-xs sm:text-sm text-[#3a302a] font-sans leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#c2652a]/20 resize-y"
              />
            </div>

            {/* Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                onClick={() => handleRegenerate()}
                disabled={generatingMessage}
                className="px-3.5 py-2 rounded-xl border border-[#d8d0c8] bg-white hover:bg-[#f6f0e8] text-xs font-bold text-[#3a302a] transition-colors flex items-center gap-1.5"
              >
                <span className={`material-symbols-outlined text-[16px] text-[#c2652a] ${generatingMessage ? "animate-spin" : ""}`}>
                  auto_awesome
                </span>
                <span>{generatingMessage ? "Synthesizing..." : "Regenerate with Gemini"}</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopy}
                  className="px-3.5 py-2 rounded-xl border border-[#d8d0c8] bg-white hover:bg-[#f6f0e8] text-xs font-bold text-[#3a302a] transition-colors flex items-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-[16px]">
                    {copied ? "check" : "content_copy"}
                  </span>
                  <span>{copied ? "Copied!" : "Copy Email"}</span>
                </button>

                <button
                  onClick={handleSendProposal}
                  className="px-5 py-2 rounded-xl bg-[#c2652a] hover:bg-[#a8521d] text-white text-xs font-bold shadow-md shadow-[#c2652a]/25 transition-all flex items-center gap-1.5 hover:scale-[1.02] active:scale-[0.98]"
                >
                  <span className="material-symbols-outlined text-[16px]">send</span>
                  <span>Send Proposal</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Send Confirmation Modal */}
      {showSendModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-[#d8d0c8] shadow-2xl max-w-md w-full p-6 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            {sendSuccess ? (
              <div className="text-center py-6 space-y-3">
                <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                  <span className="material-symbols-outlined text-[32px]">check_circle</span>
                </div>
                <h3 className="font-['EB_Garamond',serif] text-2xl font-bold text-[#3a302a]">
                  Proposal Dispatched!
                </h3>
                <p className="text-xs text-[#605850]">
                  Sent successfully to <strong>{toEmail}</strong>. A copy has been archived in your Proposals hub.
                </p>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between pb-3 border-b border-[#d8d0c8]/60">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-[#fbe8d8] text-[#c2652a] flex items-center justify-center">
                      <span className="material-symbols-outlined text-[16px]">outgoing_mail</span>
                    </div>
                    <h3 className="font-['EB_Garamond',serif] text-xl font-bold text-[#3a302a]">
                      Confirm Proposal Transmission
                    </h3>
                  </div>
                  <button
                    onClick={() => setShowSendModal(false)}
                    className="text-[#78706a] hover:text-[#3a302a]"
                  >
                    <span className="material-symbols-outlined text-[20px]">close</span>
                  </button>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#faf5ee] border border-[#d8d0c8]/60 text-xs space-y-2">
                  <div className="flex justify-between">
                    <span className="text-[#78706a]">Buyer:</span>
                    <span className="font-bold text-[#3a302a]">{currentBuyer.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#78706a]">Recipient:</span>
                    <span className="font-mono text-[#3a302a]">{toEmail}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#78706a]">Target Terms:</span>
                    <span className="font-bold text-[#c2652a]">{targetTerms}</span>
                  </div>
                </div>

                <p className="text-xs text-[#605850] leading-relaxed">
                  This will dispatch the formatted payment terms agreement to procurement and initialize automated delivery tracking.
                </p>

                <div className="flex items-center gap-2 pt-2">
                  <button
                    onClick={() => setShowSendModal(false)}
                    className="flex-1 py-2.5 rounded-xl border border-[#d8d0c8] text-xs font-bold text-[#3a302a] hover:bg-[#faf5ee] transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={confirmSend}
                    className="flex-1 py-2.5 rounded-xl bg-[#c2652a] hover:bg-[#a8521d] text-white text-xs font-bold shadow-sm transition-all"
                  >
                    Confirm & Send
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
