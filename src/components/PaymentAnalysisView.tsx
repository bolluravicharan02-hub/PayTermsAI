import React, { useState, useEffect } from "react";
import {
  ArrowRight,
  TrendingUp,
  CheckCircle,
  Clock,
  Sparkles,
  Calendar,
  ChevronDown,
  ChevronUp,
  FileText,
  AlertTriangle,
  RefreshCw
} from "lucide-react";
import { Buyer, AnalysisOutput } from "../types";
import { api } from "../api";
import { PrimaryButton, SecondaryButton, StatusBadge, LoadingState } from "./ui/DesignSystem";

interface PaymentAnalysisViewProps {
  buyers: Buyer[];
  selectedBuyer: Buyer | null;
  onSelectBuyer: (buyer: Buyer) => void;
  onDraftProposal?: (buyer: Buyer, proposalData?: any) => void;
  onStartNegotiation: (buyer: Buyer) => void;
  setActiveView?: (view: string) => void;
}

export const PaymentAnalysisView: React.FC<PaymentAnalysisViewProps> = ({
  buyers = [],
  selectedBuyer,
  onSelectBuyer,
  onStartNegotiation,
  setActiveView,
}) => {
  const currentBuyer = selectedBuyer || buyers[0] || null;
  const [analysis, setAnalysis] = useState<AnalysisOutput | null>(null);
  const [loading, setLoading] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const safeBuyers = Array.isArray(buyers) ? buyers : [];

  const fetchAnalysis = async (buyerId: string, force = false) => {
    setLoading(true);
    try {
      const res = await api.runPaymentAnalysis(buyerId, force);
      setAnalysis(res.analysis);
    } catch (err) {
      console.error("Failed to run payment analysis:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (currentBuyer) {
      fetchAnalysis(currentBuyer.id, false);
    }
  }, [currentBuyer?.id]);

  if (!currentBuyer) {
    return (
      <div className="p-12 text-center bg-white rounded-2xl border border-[#E5E1D8] space-y-4 max-w-md mx-auto my-12">
        <Clock className="w-10 h-10 text-[#6B665F] mx-auto" />
        <div className="space-y-1">
          <h3 className="text-base font-bold text-[#1a1c1a]">No buyers registered</h3>
          <p className="text-xs text-[#6B665F]">
            Add a buyer account first to analyze payment behaviors, simulate discounts, and identify trapped capital.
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

  const isAttention = currentBuyer.risk_level === "high" || currentBuyer.average_payment_days > 45;
  const agreedDays = parseInt((currentBuyer.current_payment_terms || "60").replace(/\D/g, ""), 10) || 30;
  const actualDays = currentBuyer.average_payment_days || agreedDays;
  const delayDays = Math.max(0, actualDays - agreedDays);

  const formatCurrencyINR = (amount: number) => {
    return `₹${amount.toLocaleString()}`;
  };

  const outstandingAmount = currentBuyer.annual_transaction_value || 0;

  // AI Recommended Terms from analysis or tailored default
  const recommendedTerms =
    typeof analysis?.recommended_terms === "string"
      ? analysis.recommended_terms
      : (analysis?.recommended_terms as any)?.term_structure || "30% Advance + Net 30";

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-16">
      {/* Breadcrumb Navigation */}
      <div className="flex items-center gap-2 text-xs font-bold tracking-wider uppercase text-[#6B665F]">
        <button
          onClick={() => setActiveView && setActiveView("buyers")}
          className="hover:text-[#1a1c1a] cursor-pointer"
        >
          BUYERS
        </button>
        <span className="text-[#dcc1b7]">&gt;</span>
        <span className="text-[#84340e]">{currentBuyer.name}</span>
      </div>

      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E5E1D8] pb-4">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1a1c1a] tracking-tight">
            {currentBuyer.name}
          </h1>
          <StatusBadge status={isAttention ? "Needs Attention" : "Healthy"} />

          {/* Buyer quick switcher dropdown */}
          <div className="relative hidden md:inline-block ml-2">
            <label htmlFor="quick-buyer-select" className="sr-only">Switch Buyer</label>
            <select
              id="quick-buyer-select"
              value={currentBuyer.id}
              onChange={(e) => {
                const found = safeBuyers.find((b) => b.id === e.target.value);
                if (found) onSelectBuyer(found);
              }}
              className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-white border border-[#E5E1D8] text-[#6B665F] hover:text-[#1a1c1a] cursor-pointer focus:outline-none"
            >
              {safeBuyers.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Total Outstanding Callout */}
        <div className="text-left sm:text-right">
          <span className="block text-[10px] font-bold uppercase tracking-wider text-[#6B665F]">
            TOTAL OUTSTANDING
          </span>
          <span className="text-2xl sm:text-3xl font-extrabold text-[#84340e]">
            {formatCurrencyINR(outstandingAmount)}
          </span>
        </div>
      </div>

      {loading ? (
        <LoadingState message={`Analyzing payment patterns for ${currentBuyer.name}...`} />
      ) : (
        /* 2-Column Grid */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column (7 Cols): Payment Behavior & Current Agreement */}
          <div className="lg:col-span-7 space-y-6">
            {/* Payment Behavior Card */}
            <div className="p-6 rounded-2xl bg-white border border-[#E5E1D8] space-y-5">
              <div>
                <h2 className="text-base font-bold text-[#1a1c1a]">Payment Behavior</h2>
                <p className="text-xs text-[#6B665F] mt-0.5">Historical analysis of invoice settlements.</p>
              </div>

              {/* Progress timeline */}
              <div className="space-y-2 pt-2">
                <div className="relative flex items-center justify-between text-xs font-semibold text-[#6B665F] px-1">
                  <span>Day 0</span>
                  <span className="text-[#1a1c1a]">Agreed: {agreedDays}</span>
                  <span className="text-[#84340e] font-bold">Actual: {actualDays}</span>
                </div>

                {/* Timeline track */}
                <div className="relative w-full h-3 rounded-full bg-[#f4f3f1] border border-[#E5E1D8] overflow-visible">
                  {/* Agreed segment */}
                  <div
                    className="absolute top-0 bottom-0 left-0 bg-[#E5E1D8] rounded-l-full"
                    style={{ width: "75%" }}
                  />
                  {/* Delay segment */}
                  <div
                    className="absolute top-0 bottom-0 bg-[#ffdbcf] border-l-2 border-[#84340e] rounded-r-full"
                    style={{ left: "75%", width: "20%" }}
                  />
                </div>
              </div>

              {/* Consistent Delay Callout Box */}
              <div className="p-4 rounded-xl bg-[#faf9f6] border border-[#E5E1D8] flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#ffdbcf] text-[#84340e] flex items-center justify-center shrink-0">
                  <TrendingUp className="w-4 h-4" />
                </div>
                <div className="space-y-0.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#84340e]">
                    CONSISTENT DELAY
                  </span>
                  <p className="text-xs text-[#1a1c1a] leading-relaxed">
                    Payments arrive an average of <strong className="text-[#84340e]">+{delayDays} days late</strong> across the last 12 invoices.
                  </p>
                </div>
              </div>
            </div>

            {/* Current Agreement Card */}
            <div className="p-6 rounded-2xl bg-white border border-[#E5E1D8] space-y-4">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#6B665F]" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#6B665F]">
                  Current Agreement
                </h3>
              </div>

              <div>
                <div className="text-2xl font-extrabold text-[#1a1c1a]">
                  {currentBuyer.current_payment_terms || "Net 60"}
                </div>
                <p className="text-xs text-[#6B665F] italic mt-1">
                  "You receive payment approximately 60 days after issuing an invoice."
                </p>
              </div>

              <div className="pt-2 border-t border-[#E5E1D8] text-[11px] font-bold text-[#6B665F] uppercase tracking-wider">
                ACTIVE SINCE OCT 2022
              </div>
            </div>

            {/* Expandable Advanced Metrics */}
            <div className="p-4 rounded-2xl bg-white border border-[#E5E1D8]">
              <button
                onClick={() => setShowAdvanced(!showAdvanced)}
                className="w-full flex items-center justify-between text-xs font-bold text-[#6B665F] hover:text-[#1a1c1a] cursor-pointer"
              >
                <span>Advanced Risk & Financial Metrics</span>
                {showAdvanced ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>

              {showAdvanced && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-4 mt-3 border-t border-[#E5E1D8] text-xs">
                  <div className="p-3 rounded-lg bg-[#faf9f6]">
                    <span className="text-[#6B665F] block text-[10px] uppercase font-bold">DSO</span>
                    <span className="text-sm font-bold text-[#1a1c1a]">{actualDays} Days</span>
                  </div>
                  <div className="p-3 rounded-lg bg-[#faf9f6]">
                    <span className="text-[#6B665F] block text-[10px] uppercase font-bold">Trapped Capital</span>
                    <span className="text-sm font-bold text-[#84340e]">₹2.4L</span>
                  </div>
                  <div className="p-3 rounded-lg bg-[#faf9f6]">
                    <span className="text-[#6B665F] block text-[10px] uppercase font-bold">Risk Score</span>
                    <span className="text-sm font-bold text-[#1a1c1a]">68 / 100</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Column (5 Cols): AI Recommended Terms Featured Card */}
          <div className="lg:col-span-5">
            <div className="p-6 sm:p-7 rounded-2xl bg-white border-2 border-[#84340e] shadow-sm space-y-6">
              {/* Badge & Title */}
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#84340e]" />
                  <span className="text-xs font-extrabold uppercase tracking-wider text-[#84340e]">
                    AI RECOMMENDED TERMS
                  </span>
                </div>

                <div className="text-3xl font-extrabold tracking-tight text-[#1a1c1a]">
                  {recommendedTerms}
                </div>
              </div>

              <hr className="border-[#E5E1D8]" />

              {/* Why This Works Section */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#1a1c1a]">
                  WHY THIS WORKS
                </h4>

                <div className="space-y-3">
                  <div className="flex items-start gap-2.5">
                    <CheckCircle className="w-4 h-4 text-[#2d5738] shrink-0 mt-0.5" />
                    <p className="text-xs text-[#1a1c1a] leading-relaxed">
                      <strong>Reduces Waiting Time:</strong> Secures immediate liquidity to cover upfront supplier and production costs.
                    </p>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <CheckCircle className="w-4 h-4 text-[#2d5738] shrink-0 mt-0.5" />
                    <p className="text-xs text-[#1a1c1a] leading-relaxed">
                      <strong>Lowers Pressure:</strong> Mitigates the operational impact of their recurring {delayDays}-day settlement delays.
                    </p>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <CheckCircle className="w-4 h-4 text-[#2d5738] shrink-0 mt-0.5" />
                    <p className="text-xs text-[#1a1c1a] leading-relaxed">
                      <strong>Relationship Matches History:</strong> A reasonable, balanced pivot given the 18+ month track record and volume.
                    </p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2.5 pt-2">
                <PrimaryButton
                  onClick={() => setActiveView && setActiveView("cash-flow")}
                  className="w-full justify-between"
                  icon={ArrowRight}
                  iconPosition="right"
                >
                  See How This Changes Cash Flow
                </PrimaryButton>

                <SecondaryButton
                  onClick={() => onStartNegotiation(currentBuyer)}
                  className="w-full"
                >
                  Start Negotiation
                </SecondaryButton>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
