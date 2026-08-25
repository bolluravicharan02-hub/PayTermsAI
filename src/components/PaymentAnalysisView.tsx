import React, { useState, useEffect } from "react";
import { Buyer, AnalysisOutput, Invoice } from "../types";
import { api } from "../api";

interface PaymentAnalysisViewProps {
  buyers: Buyer[];
  selectedBuyer: Buyer | null;
  onSelectBuyer: (buyer: Buyer) => void;
  onDraftProposal: (buyer: Buyer, analysis: AnalysisOutput) => void;
  onStartNegotiation: (buyer: Buyer) => void;
}

export const PaymentAnalysisView: React.FC<PaymentAnalysisViewProps> = ({
  buyers,
  selectedBuyer,
  onSelectBuyer,
  onDraftProposal,
  onStartNegotiation,
}) => {
  const currentBuyer = selectedBuyer || buyers[0] || null;
  const [analysis, setAnalysis] = useState<AnalysisOutput | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [exporting, setExporting] = useState(false);

  const fetchAnalysis = async (buyerId: string) => {
    setLoading(true);
    try {
      const res = await api.runPaymentAnalysis(buyerId);
      setAnalysis(res.analysis);
    } catch (err) {
      console.error("Failed to run analysis:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (currentBuyer) {
      fetchAnalysis(currentBuyer.id);
    }
  }, [currentBuyer?.id]);

  const handleExportPDF = () => {
    setExporting(true);
    setTimeout(() => {
      window.print();
      setExporting(false);
    }, 400);
  };

  if (!currentBuyer) {
    return (
      <div className="p-8 text-center bg-white rounded-2xl border border-[#d8d0c8]">
        <p className="text-sm text-[#605850]">No buyer selected for analysis.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-16 print:p-0">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#d8d0c8]/60 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold tracking-wider uppercase text-[#c2652a]">
              AI Risk & Optimization Engine
            </span>
            <span className="text-xs text-[#9a9088]">•</span>
            <span className="text-xs text-[#78706a]">
              Updated: {new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
            </span>
          </div>
          <h1 className="font-['EB_Garamond',serif] text-3xl sm:text-4xl font-bold text-[#3a302a] tracking-tight mt-0.5">
            Payment-Term Analysis
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Buyer Selector Dropdown */}
          <div className="relative">
            <select
              value={currentBuyer.id}
              onChange={(e) => {
                const found = buyers.find((b) => b.id === e.target.value);
                if (found) onSelectBuyer(found);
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
            onClick={() => fetchAnalysis(currentBuyer.id)}
            disabled={loading}
            className="p-2 rounded-xl bg-white border border-[#d8d0c8] text-[#605850] hover:text-[#3a302a] hover:bg-[#f6f0e8] transition-colors"
            title="Re-run AI Analysis"
          >
            <span className={`material-symbols-outlined text-[18px] ${loading ? "animate-spin text-[#c2652a]" : ""}`}>
              refresh
            </span>
          </button>

          <button
            onClick={handleExportPDF}
            className="px-3.5 py-2 rounded-xl border border-[#d8d0c8] bg-white hover:bg-[#f6f0e8] text-xs font-bold text-[#3a302a] transition-colors flex items-center gap-1.5 shadow-2xs"
          >
            <span className="material-symbols-outlined text-[16px]">picture_as_pdf</span>
            <span>{exporting ? "Generating PDF..." : "Export PDF"}</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-[#d8d0c8] shadow-xs space-y-3">
          <div className="w-10 h-10 border-3 border-[#c2652a] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="font-['EB_Garamond',serif] text-xl font-bold text-[#3a302a]">
            Synthesizing Payment History for {currentBuyer.name}...
          </p>
          <p className="text-xs text-[#605850]">
            Evaluating treasury liquidity, credit risk, and optimal contract terms.
          </p>
        </div>
      ) : analysis ? (
        <>
          {/* Top Big Banner Card (Matching Stitch UI) */}
          <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-[#ffffff] via-[#faf5ee] to-[#f6f0e8] border border-[#d8d0c8] shadow-xs">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              {/* Current Structure */}
              <div className="md:col-span-4 space-y-1">
                <div className="text-[11px] font-bold tracking-wider uppercase text-[#78706a] flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#9a9088]"></span>
                  CURRENT STRUCTURE
                </div>
                <div className="font-['EB_Garamond',serif] text-3xl sm:text-4xl font-bold text-[#3a302a]">
                  {analysis.current_terms}
                </div>
                <p className="text-xs text-[#605850]">
                  Standard commercial invoice with full deferred settlement.
                </p>
              </div>

              {/* Arrow Connector */}
              <div className="md:col-span-1 flex justify-center text-[#c2652a]">
                <div className="w-10 h-10 rounded-full bg-[#fbe8d8] flex items-center justify-center">
                  <span className="material-symbols-outlined text-[22px]">trending_flat</span>
                </div>
              </div>

              {/* AI Recommendation */}
              <div className="md:col-span-4 space-y-1">
                <div className="text-[11px] font-bold tracking-wider uppercase text-[#c2652a] flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#c2652a] animate-pulse"></span>
                  AI RECOMMENDATION
                </div>
                <div className="font-['EB_Garamond',serif] text-3xl sm:text-4xl font-bold text-[#c2652a]">
                  {analysis.recommended_terms}
                </div>
                <p className="text-xs text-[#605850]">
                  Unlocks immediate working capital and reduces buyer credit exposure.
                </p>
              </div>

              {/* Circular Confidence Score */}
              <div className="md:col-span-3 flex flex-col items-center justify-center p-4 rounded-2xl bg-white border border-[#d8d0c8]/60 shadow-2xs text-center">
                <div className="relative w-16 h-16 flex items-center justify-center">
                  <svg className="w-16 h-16 -rotate-90" viewBox="0 0 36 36">
                    <path
                      className="text-[#ece6dc]"
                      strokeWidth="3.5"
                      stroke="currentColor"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                    <path
                      className="text-[#c2652a]"
                      strokeDasharray={`${analysis.confidence_score}, 100`}
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      stroke="currentColor"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                  </svg>
                  <span className="absolute font-['EB_Garamond',serif] text-xl font-bold text-[#3a302a]">
                    {analysis.confidence_score}%
                  </span>
                </div>
                <span className="text-[11px] font-bold text-[#78706a] mt-1.5">
                  Analysis Confidence
                </span>
                <span className="text-[10px] text-emerald-700 font-semibold mt-0.5">
                  +{analysis.expected_cashflow_improvement_days} Days Inflow Gain
                </span>
              </div>
            </div>
          </div>

          {/* Main 2-Column Split */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Column: Algorithmic Reasoning & Leverage (7 Cols) */}
            <div className="lg:col-span-7 space-y-6">
              {/* Reasoning Section */}
              <div className="p-6 rounded-3xl bg-white border border-[#d8d0c8]/70 shadow-xs space-y-4">
                <div className="flex items-center gap-2 pb-3 border-b border-[#d8d0c8]/50">
                  <div className="w-7 h-7 rounded-lg bg-[#fbe8d8] text-[#c2652a] flex items-center justify-center">
                    <span className="material-symbols-outlined text-[16px]">psychology</span>
                  </div>
                  <h2 className="font-['EB_Garamond',serif] text-2xl font-bold text-[#3a302a]">
                    Algorithmic Reasoning
                  </h2>
                </div>

                <div className="space-y-3">
                  {analysis.reasoning.map((r, i) => (
                    <div
                      key={i}
                      className="p-4 rounded-2xl bg-[#faf5ee] border border-[#d8d0c8]/60 flex items-start gap-3.5"
                    >
                      <div className="w-8 h-8 rounded-xl bg-white text-[#c2652a] flex items-center justify-center shrink-0 border border-[#d8d0c8]/50 shadow-2xs font-bold text-xs">
                        0{i + 1}
                      </div>
                      <p className="text-xs text-[#3a302a] leading-relaxed pt-0.5 font-medium">
                        {r}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Macro Context Badges */}
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div className="p-3 rounded-xl bg-[#f2ece4] border border-[#d8d0c8]/50">
                    <span className="text-[10px] uppercase font-bold text-[#78706a] block">
                      Sector Volatility
                    </span>
                    <span className="text-xs font-bold text-[#3a302a] mt-0.5 block">
                      {analysis.sector_volatility} Volatility ({currentBuyer.industry})
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#f2ece4] border border-[#d8d0c8]/50">
                    <span className="text-[10px] uppercase font-bold text-[#78706a] block">
                      Market Liquidity
                    </span>
                    <span className="text-xs font-bold text-[#3a302a] mt-0.5 block">
                      {analysis.market_liquidity} Liquidity Index
                    </span>
                  </div>
                </div>
              </div>

              {/* Negotiation Leverage Points */}
              <div className="p-6 rounded-3xl bg-white border border-[#d8d0c8]/70 shadow-xs space-y-4">
                <div className="flex items-center gap-2 pb-3 border-b border-[#d8d0c8]/50">
                  <div className="w-7 h-7 rounded-lg bg-[#fbe8d8] text-[#c2652a] flex items-center justify-center">
                    <span className="material-symbols-outlined text-[16px]">balance</span>
                  </div>
                  <h3 className="font-['EB_Garamond',serif] text-xl font-bold text-[#3a302a]">
                    Negotiation Leverage Points
                  </h3>
                </div>

                <div className="space-y-2.5">
                  {analysis.negotiation_leverage.map((lev, idx) => (
                    <div key={idx} className="flex items-start gap-2.5 text-xs text-[#3a302a]">
                      <span className="material-symbols-outlined text-[#c2652a] text-[18px] shrink-0 mt-0.5">
                        check_circle
                      </span>
                      <span className="leading-relaxed font-medium">{lev}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Buyer Risk Profile & Action Checklist (5 Cols) */}
            <div className="lg:col-span-5 space-y-6">
              {/* Buyer Risk Profile Card */}
              <div className="p-6 rounded-3xl bg-white border border-[#d8d0c8]/70 shadow-xs space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[#d8d0c8]/50">
                  <div>
                    <h3 className="font-['EB_Garamond',serif] text-xl font-bold text-[#3a302a]">
                      Buyer Risk Profile
                    </h3>
                    <p className="text-xs text-[#78706a]">{currentBuyer.name}</p>
                  </div>
                  <span
                    className={`text-[11px] font-bold uppercase px-2.5 py-1 rounded-full ${
                      analysis.risk_level === "low"
                        ? "bg-emerald-100 text-emerald-800"
                        : analysis.risk_level === "medium"
                        ? "bg-amber-100 text-amber-800"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    {analysis.risk_level} risk
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-[#faf5ee] border border-[#d8d0c8]/50">
                    <span className="text-[10px] text-[#78706a] block">Average Settlement</span>
                    <span className="font-bold text-sm text-[#3a302a] mt-0.5 block">
                      {currentBuyer.average_payment_days} Days
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#faf5ee] border border-[#d8d0c8]/50">
                    <span className="text-[10px] text-[#78706a] block">Late Payment Rate</span>
                    <span className="font-bold text-sm text-[#c2652a] mt-0.5 block">
                      {currentBuyer.late_payment_rate}%
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#faf5ee] border border-[#d8d0c8]/50">
                    <span className="text-[10px] text-[#78706a] block">Annual Volume</span>
                    <span className="font-bold text-sm text-[#3a302a] mt-0.5 block">
                      ${currentBuyer.annual_transaction_value.toLocaleString()}
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#faf5ee] border border-[#d8d0c8]/50">
                    <span className="text-[10px] text-[#78706a] block">Relationship</span>
                    <span className="font-bold text-sm text-[#3a302a] mt-0.5 block">
                      {currentBuyer.relationship_months} Months
                    </span>
                  </div>
                </div>
              </div>

              {/* Recommended Actions Checklist */}
              <div className="p-6 rounded-3xl bg-white border border-[#d8d0c8]/70 shadow-xs space-y-4">
                <div className="flex items-center gap-2 pb-3 border-b border-[#d8d0c8]/50">
                  <div className="w-7 h-7 rounded-lg bg-[#fbe8d8] text-[#c2652a] flex items-center justify-center">
                    <span className="material-symbols-outlined text-[16px]">task_alt</span>
                  </div>
                  <h3 className="font-['EB_Garamond',serif] text-xl font-bold text-[#3a302a]">
                    Recommended Action Plan
                  </h3>
                </div>

                <div className="space-y-3">
                  {analysis.recommended_actions.map((act, i) => (
                    <div
                      key={i}
                      className="p-3 rounded-xl bg-[#faf5ee] border border-[#d8d0c8]/60 flex items-start gap-2.5 text-xs text-[#3a302a]"
                    >
                      <span className="material-symbols-outlined text-[#c2652a] text-[18px] shrink-0 mt-0.5">
                        arrow_right_alt
                      </span>
                      <span className="font-medium leading-snug">{act}</span>
                    </div>
                  ))}
                </div>

                {/* Primary CTA Buttons */}
                <div className="pt-2 space-y-2">
                  <button
                    onClick={() => onDraftProposal(currentBuyer, analysis)}
                    className="w-full py-3 px-4 rounded-xl bg-[#c2652a] hover:bg-[#a8521d] text-white text-xs font-bold shadow-md shadow-[#c2652a]/25 transition-all flex items-center justify-center gap-2 hover:scale-[1.01] active:scale-[0.99]"
                  >
                    <span className="material-symbols-outlined text-[18px]">edit_document</span>
                    <span>Draft Payment-Term Proposal</span>
                  </button>

                  <button
                    onClick={() => onStartNegotiation(currentBuyer)}
                    className="w-full py-2.5 px-4 rounded-xl bg-[#f2ece4] hover:bg-[#e6e0d6] text-[#3a302a] text-xs font-bold transition-colors flex items-center justify-center gap-2"
                  >
                    <span className="material-symbols-outlined text-[18px] text-[#c2652a]">chat</span>
                    <span>Open Live Negotiation Copilot</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
};
