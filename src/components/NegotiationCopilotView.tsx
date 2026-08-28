import React, { useState, useEffect } from "react";
import {
  Sparkles,
  Copy,
  Check,
  Send,
  Mail,
  MessageCircle,
  Users,
  ArrowRight,
  RotateCcw,
  Bot,
  Save,
  CheckCircle
} from "lucide-react";
import { Buyer, NegotiationSession } from "../types";
import { api } from "../api";
import { PrimaryButton, SecondaryButton, StatusBadge } from "./ui/DesignSystem";

interface NegotiationCopilotViewProps {
  buyers: Buyer[];
  selectedBuyer: Buyer | null;
  onSelectBuyer: (buyer: Buyer) => void;
  onCreateProposal?: (buyer: Buyer, proposalData?: any) => void;
  onNavigateToMatrix?: (amount?: number, currentDays?: number) => void;
  setActiveView?: (view: string) => void;
}

export const NegotiationCopilotView: React.FC<NegotiationCopilotViewProps> = ({
  buyers = [],
  selectedBuyer,
  onSelectBuyer,
  onCreateProposal,
  onNavigateToMatrix,
  setActiveView,
}) => {
  const currentBuyer = selectedBuyer || buyers[0] || null;

  const [channel, setChannel] = useState<"email" | "whatsapp" | "meeting">("email");
  const [subject, setSubject] = useState("");
  const [draftBody, setDraftBody] = useState("");
  const [copied, setCopied] = useState(false);
  const [savedToast, setSavedToast] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  const [phone, setPhone] = useState(currentBuyer?.contact_phone || "");
  const [email, setEmail] = useState(currentBuyer?.contact_email || "");
  const [isSavingDraft, setIsSavingDraft] = useState(false);

  // Dynamic calculations based on current buyer metrics
  const avgDays = currentBuyer?.average_payment_days || 60;
  const currentTerms = currentBuyer?.current_payment_terms || "Net 60";
  const targetTerms = "30% Adv + Net 30";
  const openingOffer = "50% Adv + Net 30";
  const walkAwayTerms = "Net 45";
  const annualVal = currentBuyer?.annual_transaction_value || 500000;
  const estimatedRecovery = Math.round((annualVal * 0.12) / 1000) * 1000;

  // Talking points for meeting channel
  const meetingPoints = [
    `Acknowledge the ${currentBuyer?.relationship_months || 18}+ month track record and mutual business growth.`,
    `Present current DSO impact (${avgDays} days average payment cycle).`,
    "Propose 30% Advance on order confirmation to cover supplier raw materials.",
    "Offer Net 30 settlement on balance in exchange for priority delivery scheduling.",
    "Fall back to Net 45 without advance only if executive approvals are blocked."
  ];

  // Assistant Chat State
  const [chatMessages, setChatMessages] = useState<
    { role: "assistant" | "user"; text: string }[]
  >([
    {
      role: "assistant",
      text: `I've prepared a high-conversion negotiation brief for ${
        currentBuyer?.name || "the buyer"
      }. Their payment cycle averages ${avgDays} days. I recommend anchoring at 50% advance to settle comfortably at 30% advance + Net 30.`,
    },
  ]);
  const [chatInput, setChatInput] = useState("");

  const populateDefaultDrafts = (buyerName: string) => {
    setSubject(`Proposal: Updated Payment Terms for ${buyerName} Partnership`);
    setDraftBody(
`Dear Procurement Team,

Thank you for your ongoing partnership with our team over the past ${currentBuyer?.relationship_months || 18} months. As we prepare our production schedule and inventory allocations for the upcoming quarter, we are updating our standard vendor agreement terms.

To ensure uninterrupted supply and prioritized manufacturing schedules, we are proposing updated terms:
• 30% Advance on Purchase Order confirmation
• Net 30 Days on the remaining invoice balance

This structure enables us to absorb upstream raw material volatility while maintaining our standard delivery guarantees.

We value our close collaboration and would be glad to discuss this on a brief call this week.

Warm regards,
Alex Rivera
Finance & Operations`
    );
  };

  useEffect(() => {
    if (currentBuyer) {
      populateDefaultDrafts(currentBuyer.name);
      setPhone(currentBuyer.contact_phone || "");
      setEmail(currentBuyer.contact_email || "");
    }
  }, [currentBuyer?.id]);

  const handleCopy = () => {
    let contentToCopy = draftBody;
    if (channel === "email") {
      contentToCopy = `Subject: ${subject}\n\n${draftBody}`;
    } else if (channel === "meeting") {
      contentToCopy = meetingPoints.map((pt, i) => `${i + 1}. ${pt}`).join("\n");
    }
    navigator.clipboard.writeText(contentToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSaveDraft = async () => {
    if (!currentBuyer) return;
    setIsSavingDraft(true);
    try {
      await api.createProposal({
        buyer_id: currentBuyer.id,
        buyer_name: currentBuyer.name,
        title: subject || `Negotiation Strategy Draft — ${currentBuyer.name}`,
        status: "draft",
        proposed_terms: targetTerms,
        current_terms: currentTerms,
        notes: draftBody,
      });
      setSavedToast(true);
      setTimeout(() => setSavedToast(false), 2500);
    } catch (err) {
      console.error("Failed to persist negotiation draft to proposals:", err);
    } finally {
      setIsSavingDraft(false);
    }
  };

  const handleGenerateNewMessage = async (customPrompt?: string) => {
    if (!currentBuyer) return;
    setIsGenerating(true);
    try {
      const res = await api.generateNegotiationMessage({
        buyerId: currentBuyer.id,
        tone: "balanced",
        channel: channel === "meeting" ? "email" : channel,
        proposedTerms: targetTerms,
        customContext: customPrompt,
      });

      if (res && res.message) {
        if (channel === "email" && res.message.subject) {
          setSubject(res.message.subject);
        }
        if (res.message.body) {
          setDraftBody(res.message.body);
        }
      }
    } catch (err) {
      console.error("Failed to generate AI message:", err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSendChat = async (promptText: string) => {
    const text = promptText || chatInput;
    if (!text.trim()) return;

    const userMsg = text.trim();
    setChatMessages((prev) => [...prev, { role: "user", text: userMsg }]);
    setChatInput("");

    // Simulate intelligent response + refine draft
    setIsGenerating(true);
    setTimeout(() => {
      let assistantReply = "";
      if (userMsg.toLowerCase().includes("less aggressive") || userMsg.toLowerCase().includes("gentle")) {
        assistantReply = "I've softened the tone, focusing on mutual partnership benefits and supply consistency rather than hard payment deadlines.";
        setDraftBody(
`Dear Partner Team,

We deeply value our working relationship with ${currentBuyer?.name || "your team"}. To support our continued growth and ensure priority fulfillment, we'd love to explore adjusting our payment cadence to 30% advance with Net 30 terms.

Let us know if you'd be open to a brief chat to align on what works best for both teams.

Best,
Alex Rivera`
        );
      } else if (userMsg.toLowerCase().includes("relationship")) {
        assistantReply = "Emphasized the 18+ month track record, highlighting reliability and mutual volume growth.";
      } else {
        assistantReply = "Updated the message based on your guidance. You can review the draft or copy it directly.";
      }

      setChatMessages((prev) => [...prev, { role: "assistant", text: assistantReply }]);
      setIsGenerating(false);
    }, 600);
  };

  if (!currentBuyer) {
    return (
      <div className="p-12 text-center bg-white rounded-2xl border border-[#E5E1D8] space-y-4 max-w-md mx-auto my-12">
        <Sparkles className="w-10 h-10 text-[#84340e] mx-auto" />
        <div className="space-y-1">
          <h3 className="text-base font-bold text-[#1a1c1a]">No buyer available for negotiation</h3>
          <p className="text-xs text-[#6B665F]">
            Add or select a buyer to generate AI-backed negotiation strategies, talking points, and tailored counter-proposals.
          </p>
        </div>
        {setActiveView && (
          <PrimaryButton size="sm" onClick={() => setActiveView("buyers")}>
            Go to Buyers
          </PrimaryButton>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-16">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E5E1D8] pb-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1a1c1a] tracking-tight">
            {currentBuyer?.name || "Negotiation"} Strategy
          </h1>
          <p className="text-xs sm:text-sm text-[#6B665F] mt-0.5">Negotiation Setup</p>
        </div>

        <div className="flex items-center gap-2.5">
          <SecondaryButton
            size="sm"
            onClick={() => currentBuyer && populateDefaultDrafts(currentBuyer.name)}
            icon={RotateCcw}
          >
            Discard Draft
          </SecondaryButton>

          <PrimaryButton
            size="sm"
            onClick={() => handleGenerateNewMessage()}
            isLoading={isGenerating}
            icon={Sparkles}
          >
            Generate Message
          </PrimaryButton>
        </div>
      </div>

      {savedToast && (
        <div className="p-3 rounded-xl bg-[#edf7ee] border border-[#c7e9ce] text-[#2d5738] text-xs font-bold flex items-center gap-2 animate-in fade-in duration-150">
          <CheckCircle className="w-4 h-4" />
          <span>Draft successfully saved to your proposal registry.</span>
        </div>
      )}

      {/* 2-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (7 Cols): Comparison + Brief + Draft */}
        <div className="lg:col-span-7 space-y-5">
          {/* Terms Comparison Card */}
          <div className="p-5 rounded-2xl bg-white border border-[#E5E1D8] grid grid-cols-2 gap-4">
            {/* Current Terms */}
            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#6B665F]">
                CURRENT TERMS
              </span>
              <div className="text-xl font-bold text-[#1a1c1a]">{currentTerms}</div>
              <p className="text-xs text-[#6B665F]">Average settlement: {avgDays} days</p>
            </div>

            {/* Recommended Target */}
            <div className="space-y-1 p-3 rounded-xl bg-[#005468]/10 border border-[#005468]/30">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#005468]">
                RECOMMENDED TARGET
              </span>
              <div className="text-xl font-extrabold text-[#005468]">{targetTerms}</div>
              <p className="text-xs text-[#005468] font-medium">+₹{estimatedRecovery.toLocaleString()} estimated liquidity gain</p>
            </div>
          </div>

          {/* AI Strategy Brief */}
          <div className="p-5 rounded-2xl bg-white border border-[#E5E1D8] space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#6B665F]">
              AI Strategy Brief
            </h3>

            <div className="grid grid-cols-3 gap-3 pt-1">
              <div className="p-3 rounded-xl bg-[#faf9f6] border border-[#E5E1D8]">
                <span className="text-[10px] font-bold uppercase text-[#6B665F]">
                  BEST OPENING
                </span>
                <p className="text-xs font-extrabold text-[#1a1c1a] mt-1">{openingOffer}</p>
              </div>

              <div className="p-3 rounded-xl bg-[#faf9f6] border border-[#E5E1D8]">
                <span className="text-[10px] font-bold uppercase text-[#6B665F]">
                  TARGET
                </span>
                <p className="text-xs font-extrabold text-[#84340e] mt-1">{targetTerms}</p>
              </div>

              <div className="p-3 rounded-xl bg-[#faf9f6] border border-[#E5E1D8]">
                <span className="text-[10px] font-bold uppercase text-[#6B665F]">
                  WALK AWAY
                </span>
                <p className="text-xs font-extrabold text-[#1a1c1a] mt-1">{walkAwayTerms}</p>
              </div>
            </div>
          </div>

          {/* Draft Communication Card */}
          <div className="p-6 rounded-2xl bg-white border border-[#E5E1D8] space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#1a1c1a]">Draft Communication</h3>

              {/* Channel Selector Pills */}
              <div className="flex items-center p-1 rounded-lg bg-[#f4f3f1] border border-[#E5E1D8]">
                {[
                  { id: "email", label: "Email", icon: Mail },
                  { id: "whatsapp", label: "WhatsApp", icon: MessageCircle },
                  { id: "meeting", label: "Meeting", icon: Users },
                ].map((ch) => {
                  const Icon = ch.icon;
                  return (
                    <button
                      key={ch.id}
                      onClick={() => setChannel(ch.id as any)}
                      className={`flex items-center gap-1.5 px-3 py-1 text-xs font-bold rounded-md transition-all cursor-pointer ${
                        channel === ch.id
                          ? "bg-white text-[#1a1c1a] shadow-2xs"
                          : "text-[#6B665F] hover:text-[#1a1c1a]"
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{ch.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Email Mode */}
            {channel === "email" && (
              <div className="space-y-3 pt-1">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="draft-to" className="block text-xs font-bold text-[#1a1c1a] mb-1">
                      Recipient Email
                    </label>
                    <input
                      id="draft-to"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="procurement@client.com"
                      className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#E5E1D8] text-xs font-medium text-[#1a1c1a] focus:outline-none focus:border-[#84340e]"
                    />
                  </div>
                  <div>
                    <label htmlFor="draft-subject" className="block text-xs font-bold text-[#1a1c1a] mb-1">
                      Subject Line
                    </label>
                    <input
                      id="draft-subject"
                      type="text"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#E5E1D8] text-xs font-medium text-[#1a1c1a] focus:outline-none focus:border-[#84340e]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="draft-body" className="block text-xs font-bold text-[#1a1c1a] mb-1">
                    Message Body
                  </label>
                  <textarea
                    id="draft-body"
                    rows={9}
                    value={draftBody}
                    onChange={(e) => setDraftBody(e.target.value)}
                    className="w-full p-3.5 rounded-xl bg-white border border-[#E5E1D8] text-xs leading-relaxed text-[#1a1c1a] focus:outline-none focus:border-[#84340e] font-sans"
                  />
                </div>
              </div>
            )}

            {/* WhatsApp Mode (No subject line!) */}
            {channel === "whatsapp" && (
              <div className="space-y-3 pt-1">
                <div>
                  <label htmlFor="wa-phone" className="block text-xs font-bold text-[#1a1c1a] mb-1">
                    Recipient Phone Number (with Country Code)
                  </label>
                  <input
                    id="wa-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#E5E1D8] text-xs font-medium text-[#1a1c1a] focus:outline-none focus:border-[#84340e]"
                  />
                </div>

                <div>
                  <label htmlFor="wa-body" className="block text-xs font-bold text-[#1a1c1a] mb-1">
                    WhatsApp Message Body
                  </label>
                  <textarea
                    id="wa-body"
                    rows={8}
                    value={draftBody}
                    onChange={(e) => setDraftBody(e.target.value)}
                    className="w-full p-3.5 rounded-xl bg-white border border-[#E5E1D8] text-xs leading-relaxed text-[#1a1c1a] focus:outline-none focus:border-[#84340e] font-sans"
                  />
                </div>
              </div>
            )}

            {/* Meeting Mode */}
            {channel === "meeting" && (
              <div className="space-y-3 pt-1">
                <label className="block text-xs font-bold text-[#1a1c1a]">
                  Talking Points & Battlecard
                </label>
                <div className="space-y-2 p-4 rounded-xl bg-[#faf9f6] border border-[#E5E1D8]">
                  {meetingPoints.map((pt, idx) => (
                    <div key={idx} className="flex items-start gap-2 text-xs text-[#1a1c1a]">
                      <span className="w-5 h-5 rounded-full bg-[#E5E1D8] text-[#1a1c1a] font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <p className="leading-relaxed">{pt}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Bottom Actions */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E5E1D8]">
              <div className="flex items-center gap-2">
                <SecondaryButton
                  size="sm"
                  onClick={handleCopy}
                  icon={copied ? Check : Copy}
                >
                  {copied ? "Copied!" : channel === "email" ? "Copy Email" : channel === "whatsapp" ? "Copy Message" : "Copy Talking Points"}
                </SecondaryButton>

                {channel === "whatsapp" && phone && (
                  <a
                    href={`https://wa.me/${phone.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(draftBody)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#2d5738] text-white text-xs font-bold hover:bg-[#23452c] transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>Open WhatsApp</span>
                  </a>
                )}

                {channel === "email" && email && (
                  <a
                    href={`mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(draftBody)}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#005468] text-white text-xs font-bold hover:bg-[#003f4f] transition-colors"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Open Email</span>
                  </a>
                )}
              </div>

              <PrimaryButton
                size="sm"
                onClick={handleSaveDraft}
                isLoading={isSavingDraft}
                icon={Save}
              >
                Save as Proposal Draft
              </PrimaryButton>
            </div>
          </div>
        </div>

        {/* Right Column (5 Cols): Interactive Assistant Chat */}
        <div className="lg:col-span-5">
          <div className="p-6 rounded-2xl bg-white border border-[#E5E1D8] shadow-xs flex flex-col h-[620px]">
            {/* Assistant Header */}
            <div className="flex items-center gap-2.5 pb-4 border-b border-[#E5E1D8]">
              <div className="w-8 h-8 rounded-xl bg-[#84340e] text-white flex items-center justify-center">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#1a1c1a]">Negotiation Assistant</h3>
                <p className="text-[11px] text-[#6B665F]">Real-time strategy & script adjustment</p>
              </div>
            </div>

            {/* Messages Thread */}
            <div className="flex-1 overflow-y-auto py-4 space-y-3.5 pr-1">
              {chatMessages.map((msg, index) => (
                <div
                  key={index}
                  className={`flex gap-2.5 ${
                    msg.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  {msg.role === "assistant" && (
                    <div className="w-6 h-6 rounded-md bg-[#ffdbcf] text-[#84340e] flex items-center justify-center shrink-0 mt-0.5 text-xs font-bold">
                      AI
                    </div>
                  )}

                  <div
                    className={`max-w-[85%] p-3.5 rounded-2xl text-xs leading-relaxed ${
                      msg.role === "user"
                        ? "bg-[#84340e] text-white rounded-tr-none font-medium"
                        : "bg-[#faf9f6] text-[#1a1c1a] border border-[#E5E1D8] rounded-tl-none"
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}

              {isGenerating && (
                <div className="flex items-center gap-2 text-xs text-[#6B665F] italic">
                  <div className="w-4 h-4 border-2 border-[#84340e] border-t-transparent rounded-full animate-spin" />
                  <span>Assistant is thinking...</span>
                </div>
              )}
            </div>

            {/* Quick Action Suggestion Chips */}
            <div className="pt-2 pb-3 border-t border-[#E5E1D8] flex flex-wrap gap-1.5">
              {[
                "Looks good",
                "Make this less aggressive",
                "Try again",
                "Emphasize relationship",
              ].map((chip, i) => (
                <button
                  key={i}
                  onClick={() => handleSendChat(chip)}
                  className="px-2.5 py-1 rounded-full bg-[#f4f3f1] hover:bg-[#eae8e5] text-[#1a1c1a] border border-[#E5E1D8] text-[11px] font-semibold transition-colors cursor-pointer"
                >
                  {chip}
                </button>
              ))}
            </div>

            {/* Chat Input Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendChat(chatInput);
              }}
              className="flex items-center gap-2 pt-2"
            >
              <input
                type="text"
                placeholder="Ask the assistant to tweak tone, terms..."
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                className="flex-1 px-3 py-2 rounded-xl bg-white border border-[#E5E1D8] text-xs text-[#1a1c1a] focus:outline-none focus:border-[#84340e]"
              />
              <PrimaryButton
                type="submit"
                size="sm"
                icon={Send}
                disabled={!chatInput.trim()}
                className="px-3"
              >
                Send
              </PrimaryButton>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
