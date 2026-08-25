import React, { useState } from "react";
import confetti from "canvas-confetti";
import { Buyer, Proposal, AnalysisOutput } from "../types";
import { api } from "../api";

interface ProposalBuilderViewProps {
  buyers: Buyer[];
  selectedBuyer: Buyer | null;
  proposals: Proposal[];
  onSelectBuyer: (buyer: Buyer) => void;
  onRefreshProposals: () => void;
}

export const ProposalBuilderView: React.FC<ProposalBuilderViewProps> = ({
  buyers,
  selectedBuyer,
  proposals,
  onSelectBuyer,
  onRefreshProposals,
}) => {
  const currentBuyer = selectedBuyer || buyers[0] || null;

  const [title, setTitle] = useState("2025 Commercial Terms Amendment & Optimization Agreement");
  const [advancePercent, setAdvancePercent] = useState(30);
  const [dueDays, setDueDays] = useState(30);
  const [discountPercent, setDiscountPercent] = useState(2.0);
  const [discountDays, setDiscountDays] = useState(10);
  const [lateFeePercent, setLateFeePercent] = useState(1.5);
  const [notes, setNotes] = useState(
    "This amendment updates standard payment structures to support dedicated production bandwidth and guaranteed lead times."
  );

  const [milestones, setMilestones] = useState([
    { stage: "Order Confirmation & Material Allocation", percentage: 30, trigger: "Upon PO Issuance" },
    { stage: "Factory Assembly & QA Clearance", percentage: 40, trigger: "Upon Shipping Dispatch" },
    { stage: "Final Site Delivery & Acceptance", percentage: 30, trigger: `Net ${dueDays} Days from Receipt` },
  ]);

  const [saving, setSaving] = useState(false);
  const [sentToast, setSentToast] = useState(false);

  const handleUpdateMilestone = (index: number, field: string, value: any) => {
    const updated = [...milestones];
    (updated[index] as any)[field] = value;
    setMilestones(updated);
  };

  const handleCreateProposal = async (status: "draft" | "sent" = "draft") => {
    if (!currentBuyer) return;
    setSaving(true);
    try {
      await api.createProposal({
        buyer_id: currentBuyer.id,
        title,
        proposed_terms: `${advancePercent}% Advance + Net ${dueDays}`,
        advance_percentage: advancePercent,
        milestone_payments: milestones,
        discount_percentage: discountPercent,
        discount_days: discountDays,
        late_fee_percentage: lateFeePercent,
        notes,
      });

      if (status === "sent") {
        confetti({
          particleCount: 90,
          spread: 80,
          origin: { y: 0.6 },
          colors: ["#c2652a", "#fbe8d8", "#3a302a", "#10b981"],
        });
      }

      setSentToast(true);
      setTimeout(() => setSentToast(false), 3000);
      onRefreshProposals();
    } catch (err) {
      console.error("Failed to create proposal:", err);
    } finally {
      setSaving(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#d8d0c8]/60 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold tracking-wider uppercase text-[#c2652a]">
              Contractual Architecture
            </span>
            <span className="text-xs text-[#9a9088]">•</span>
            <span className="text-xs text-[#78706a]">Custom B2B Agreement Engine</span>
          </div>
          <h1 className="font-['EB_Garamond',serif] text-3xl sm:text-4xl font-bold text-[#3a302a] tracking-tight mt-0.5">
            Proposal & Term Builder
          </h1>
        </div>

        <div className="flex items-center gap-3">
          {/* Buyer Selector */}
          <div className="relative">
            <select
              value={currentBuyer?.id}
              onChange={(e) => {
                const b = buyers.find((x) => x.id === e.target.value);
                if (b) onSelectBuyer(b);
              }}
              className="appearance-none bg-white border border-[#d8d0c8] rounded-xl px-3.5 py-2 pr-9 text-xs font-bold text-[#3a302a] hover:border-[#c2652a] focus:outline-none cursor-pointer shadow-2xs"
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
            onClick={handlePrint}
            className="px-3.5 py-2 rounded-xl border border-[#d8d0c8] bg-white hover:bg-[#f6f0e8] text-xs font-bold text-[#3a302a] transition-colors flex items-center gap-1.5 shadow-2xs"
          >
            <span className="material-symbols-outlined text-[16px]">print</span>
            <span>Print Agreement</span>
          </button>
        </div>
      </div>

      {sentToast && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold flex items-center justify-between animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-emerald-600">check_circle</span>
            <span>Proposal saved and ready for transmission to buyer!</span>
          </div>
          <span className="text-[10px] text-emerald-700">Archived in Contracts</span>
        </div>
      )}

      {/* 2-Column Split: Left Controls (5 Cols) + Right Live Preview Document (7 Cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Form Builder (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="p-6 rounded-3xl bg-white border border-[#d8d0c8]/70 shadow-xs space-y-4">
            <h2 className="font-['EB_Garamond',serif] text-xl font-bold text-[#3a302a] pb-2 border-b border-[#d8d0c8]/50">
              Terms & Clause Parameters
            </h2>

            <div>
              <label className="text-[11px] font-bold text-[#78706a] uppercase block mb-1">
                Document Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#faf5ee] border border-[#d8d0c8] text-xs text-[#3a302a] font-semibold focus:outline-none focus:ring-1 focus:ring-[#c2652a]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-bold text-[#78706a] uppercase block mb-1">
                  Advance Payment (%)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={advancePercent}
                    onChange={(e) => setAdvancePercent(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-[#faf5ee] border border-[#d8d0c8] text-xs text-[#3a302a] font-bold"
                  />
                  <span className="absolute right-3 top-2 text-xs text-[#78706a] font-bold">%</span>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-[#78706a] uppercase block mb-1">
                  Net Balance Due Days
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min="7"
                    max="90"
                    value={dueDays}
                    onChange={(e) => setDueDays(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-[#faf5ee] border border-[#d8d0c8] text-xs text-[#3a302a] font-bold"
                  />
                  <span className="absolute right-3 top-2 text-xs text-[#78706a] font-bold">Days</span>
                </div>
              </div>
            </div>

            {/* Prompt Payment Discount Clause */}
            <div className="p-3.5 rounded-2xl bg-[#fbe8d8]/40 border border-[#c2652a]/30 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#c2652a] flex items-center gap-1">
                  <span className="material-symbols-outlined text-[16px]">percent</span>
                  Early Payment Incentive
                </span>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#c2652a] text-white">
                  2/10 Net 30
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-[10px] text-[#78706a] block">Discount Rate</span>
                  <input
                    type="number"
                    step="0.5"
                    value={discountPercent}
                    onChange={(e) => setDiscountPercent(Number(e.target.value))}
                    className="w-full mt-1 px-2.5 py-1.5 rounded-lg bg-white border border-[#d8d0c8] text-xs font-bold"
                  />
                </div>
                <div>
                  <span className="text-[10px] text-[#78706a] block">Within Days</span>
                  <input
                    type="number"
                    value={discountDays}
                    onChange={(e) => setDiscountDays(Number(e.target.value))}
                    className="w-full mt-1 px-2.5 py-1.5 rounded-lg bg-white border border-[#d8d0c8] text-xs font-bold"
                  />
                </div>
              </div>
            </div>

            {/* Milestones Config */}
            <div className="space-y-2">
              <span className="text-[11px] font-bold text-[#78706a] uppercase block">
                Milestone Stages
              </span>
              {milestones.map((m, idx) => (
                <div key={idx} className="p-2.5 rounded-xl bg-[#faf5ee] border border-[#d8d0c8]/60 text-xs space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#3a302a]">Stage 0{idx + 1}</span>
                    <span className="font-bold text-[#c2652a]">{m.percentage}%</span>
                  </div>
                  <input
                    type="text"
                    value={m.stage}
                    onChange={(e) => handleUpdateMilestone(idx, "stage", e.target.value)}
                    className="w-full px-2 py-1 rounded bg-white border border-[#d8d0c8] text-[11px] font-medium"
                  />
                </div>
              ))}
            </div>

            {/* Actions */}
            <div className="pt-3 space-y-2">
              <button
                onClick={() => handleCreateProposal("sent")}
                disabled={saving}
                className="w-full py-3 px-4 rounded-xl bg-[#c2652a] hover:bg-[#a8521d] text-white text-xs font-bold shadow-md shadow-[#c2652a]/20 transition-all flex items-center justify-center gap-2"
              >
                <span className="material-symbols-outlined text-[18px]">send</span>
                <span>Dispatch Formal Proposal</span>
              </button>

              <button
                onClick={() => handleCreateProposal("draft")}
                disabled={saving}
                className="w-full py-2 px-4 rounded-xl bg-[#f2ece4] hover:bg-[#e6e0d6] text-[#3a302a] text-xs font-bold transition-colors"
              >
                Save as Draft
              </button>
            </div>
          </div>
        </div>

        {/* Right Live Printable Agreement Preview (7 Cols) */}
        <div className="lg:col-span-7">
          <div className="p-8 sm:p-10 rounded-3xl bg-white border border-[#d8d0c8] shadow-sm space-y-6 text-[#3a302a] font-serif">
            {/* Header of Proposal */}
            <div className="flex items-start justify-between border-b-2 border-[#3a302a] pb-6">
              <div>
                <div className="font-['EB_Garamond',serif] text-2xl sm:text-3xl font-bold tracking-tight text-[#3a302a]">
                  PAYMENT TERMS AMENDMENT
                </div>
                <div className="text-xs font-sans text-[#78706a] uppercase tracking-widest mt-1">
                  COMMERCIAL ADDENDUM REF: PTA-{new Date().getFullYear()}-042
                </div>
              </div>
              <div className="text-right font-sans text-xs">
                <div className="font-bold text-[#3a302a]">Apex Global Mfg & Supply</div>
                <div className="text-[#78706a]">Vendor Org: US-882194</div>
                <div className="text-[#78706a]">Date: {new Date().toLocaleDateString()}</div>
              </div>
            </div>

            {/* Parties */}
            <div className="grid grid-cols-2 gap-4 font-sans text-xs bg-[#faf5ee] p-4 rounded-2xl border border-[#d8d0c8]/60">
              <div>
                <span className="text-[10px] uppercase font-bold text-[#78706a] block">SUPPLIER</span>
                <strong className="text-[#3a302a] block">Apex Global Manufacturing & Supply</strong>
                <span className="text-[#605850]">Alex Sterling, VP Finance</span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-[#78706a] block">BUYER</span>
                <strong className="text-[#3a302a] block">{currentBuyer?.name}</strong>
                <span className="text-[#605850]">Attn: Procurement & AP Department</span>
              </div>
            </div>

            {/* Recitals */}
            <div className="space-y-2 text-xs font-sans text-[#3a302a] leading-relaxed">
              <p>
                <strong>1. Purpose & Scope:</strong> This amendment modifies the default credit settlement terms between Supplier and Buyer. To ensure continuous dedicated production throughput and priority supply scheduling, the parties agree to the following updated terms:
              </p>
            </div>

            {/* Terms Schedule Table */}
            <div className="font-sans">
              <table className="w-full text-left text-xs border-collapse border border-[#d8d0c8]">
                <thead>
                  <tr className="bg-[#f2ece4] text-[#3a302a] border-b border-[#d8d0c8]">
                    <th className="p-2.5 font-bold">Milestone / Stage</th>
                    <th className="p-2.5 font-bold text-center">Allocation</th>
                    <th className="p-2.5 font-bold">Settlement Trigger</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ece6dc]">
                  {milestones.map((m, i) => (
                    <tr key={i}>
                      <td className="p-2.5 font-medium">{m.stage}</td>
                      <td className="p-2.5 text-center font-bold text-[#c2652a]">{m.percentage}%</td>
                      <td className="p-2.5 text-[#605850]">{m.trigger}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Prompt Payment Clause */}
            <div className="font-sans text-xs bg-[#fbe8d8]/30 p-4 rounded-xl border border-[#c2652a]/20 space-y-1">
              <div className="font-bold text-[#c2652a]">
                2. Early Settlement Discount Clause (2/10 Net {dueDays}):
              </div>
              <p className="text-[#605850] leading-relaxed">
                Buyer is entitled to a <strong>{discountPercent}% deduction</strong> from total invoice face value if full settlement is completed within <strong>{discountDays} calendar days</strong> of invoice transmission.
              </p>
            </div>

            {/* Execution Signatures */}
            <div className="grid grid-cols-2 gap-8 pt-8 border-t border-[#d8d0c8] font-sans text-xs">
              <div>
                <div className="h-10 border-b border-[#3a302a]"></div>
                <div className="font-bold text-[#3a302a] mt-1.5">For Supplier: Alex Sterling</div>
                <div className="text-[10px] text-[#78706a]">CFO, Apex Global Mfg</div>
              </div>
              <div>
                <div className="h-10 border-b border-[#3a302a] border-dashed"></div>
                <div className="font-bold text-[#3a302a] mt-1.5">For Buyer: Authorized Officer</div>
                <div className="text-[10px] text-[#78706a]">Procurement Director, {currentBuyer?.name}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
