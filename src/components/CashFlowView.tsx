import React, { useState } from "react";
import {
  TrendingUp,
  ArrowRight,
  Sparkles,
  Sliders,
  CheckCircle,
  AlertTriangle,
  Clock,
  ChevronDown,
  ChevronUp
} from "lucide-react";
import { Buyer } from "../types";
import { PrimaryButton, SecondaryButton, StatusBadge } from "./ui/DesignSystem";

interface CashFlowViewProps {
  buyers: Buyer[];
  onStartNegotiation: (buyer: Buyer) => void;
  setActiveView: (view: string) => void;
}

export const CashFlowView: React.FC<CashFlowViewProps> = ({
  buyers = [],
  onStartNegotiation,
  setActiveView,
}) => {
  const [timeframe, setTimeframe] = useState<"30D" | "90D" | "1Y">("90D");
  const [showScenarios, setShowScenarios] = useState(false);
  const [net15Count, setNet15Count] = useState(3);
  const [earlyPayAdoption, setEarlyPayAdoption] = useState(40);

  const safeBuyers = Array.isArray(buyers) ? buyers : [];
  const acmeBuyer = safeBuyers.find((b) => b.name.toLowerCase().includes("acme")) || safeBuyers[0];

  // Dynamic values based on timeframe
  const timeframeData = {
    "30D": {
      inflow30: safeBuyers.length === 0 ? "₹0" : "₹18.4L",
      inflow90: safeBuyers.length === 0 ? "₹0" : "₹42.7L",
      improvement: safeBuyers.length === 0 ? "₹0" : "+₹2.4L",
      baselineVal: safeBuyers.length === 0 ? 0 : 18.4,
      optimizedVal: safeBuyers.length === 0 ? 0 : 20.8,
      labels: ["Day 0", "Day 10", "Day 20", "Day 30"],
    },
    "90D": {
      inflow30: safeBuyers.length === 0 ? "₹0" : "₹18.4L",
      inflow90: safeBuyers.length === 0 ? "₹0" : "₹42.7L",
      improvement: safeBuyers.length === 0 ? "₹0" : "+₹6.2L",
      baselineVal: safeBuyers.length === 0 ? 0 : 42.7,
      optimizedVal: safeBuyers.length === 0 ? 0 : 48.9,
      labels: ["Month 1", "Month 2", "Month 3"],
    },
    "1Y": {
      inflow30: safeBuyers.length === 0 ? "₹0" : "₹18.4L",
      inflow90: safeBuyers.length === 0 ? "₹0" : "₹42.7L",
      improvement: safeBuyers.length === 0 ? "₹0" : "+₹18.5L",
      baselineVal: safeBuyers.length === 0 ? 0 : 154.2,
      optimizedVal: safeBuyers.length === 0 ? 0 : 172.7,
      labels: ["Q1", "Q2", "Q3", "Q4"],
    },
  }[timeframe];

  // Scenario calculations
  const workingCapitalGain = safeBuyers.length === 0 ? "0.0" : (net15Count * 1.4 + (earlyPayAdoption / 100) * 2.0).toFixed(1);
  const dsoReduction = safeBuyers.length === 0 ? 0 : Math.round(net15Count * 3.5 + (earlyPayAdoption / 100) * 4);

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-16">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1a1c1a] tracking-tight">
            Your future cash position
          </h1>
          <p className="text-xs sm:text-sm text-[#6B665F] mt-1">
            A forward-looking view of your liquidity based on projected payments and active terms.
          </p>
        </div>

        {/* Timeframe Selector Pills */}
        <div className="flex items-center p-1 rounded-lg bg-white border border-[#E5E1D8] self-start sm:self-auto shadow-2xs">
          {(["30D", "90D", "1Y"] as const).map((tf) => (
            <button
              key={tf}
              onClick={() => setTimeframe(tf)}
              className={`px-3.5 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer ${
                timeframe === tf
                  ? "bg-[#1a1c1a] text-white"
                  : "text-[#6B665F] hover:text-[#1a1c1a]"
              }`}
            >
              {tf}
            </button>
          ))}
        </div>
      </div>

      {/* Top 3 Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Next 30 Days */}
        <div className="p-6 rounded-2xl bg-white border border-[#E5E1D8] space-y-1">
          <span className="text-xs font-bold tracking-wider uppercase text-[#6B665F]">
            Next 30 Days
          </span>
          <div className="text-3xl sm:text-4xl font-extrabold text-[#1a1c1a]">
            {timeframeData.inflow30}
          </div>
          <p className="text-xs text-[#2d5738] font-semibold pt-1">
            ↗ +2.4% vs last period
          </p>
        </div>

        {/* Next 90 Days */}
        <div className="p-6 rounded-2xl bg-white border border-[#E5E1D8] space-y-1">
          <span className="text-xs font-bold tracking-wider uppercase text-[#6B665F]">
            Next 90 Days
          </span>
          <div className="text-3xl sm:text-4xl font-extrabold text-[#1a1c1a]">
            {timeframeData.inflow90}
          </div>
          <p className="text-xs text-[#2d5738] font-semibold pt-1">
            ↗ +5.1% vs last period
          </p>
        </div>

        {/* Potential Improvement (Terracotta Card) */}
        <div className="p-6 rounded-2xl bg-[#84340e] text-white border border-[#84340e] space-y-1 shadow-sm">
          <span className="text-xs font-bold tracking-wider uppercase text-[#ffdbcf]">
            Potential Improvement
          </span>
          <div className="text-3xl sm:text-4xl font-extrabold text-white">
            {timeframeData.improvement}
          </div>
          <p className="text-xs text-[#ffdbcf] font-medium pt-1">
            Based on optimal renegotiations
          </p>
        </div>
      </div>

      {/* What Could Improve Your Cash Flow Section */}
      <div className="space-y-4">
        <h2 className="text-sm font-bold tracking-wider uppercase text-[#1a1c1a]">
          WHAT COULD IMPROVE YOUR CASH FLOW?
        </h2>

        {safeBuyers.length === 0 ? (
          <div className="p-8 rounded-2xl bg-white border border-[#E5E1D8] text-center space-y-3">
            <CheckCircle className="w-8 h-8 text-[#2d5738] mx-auto" />
            <h3 className="text-sm font-bold text-[#1a1c1a]">All accounts are clean with zero overdue balances</h3>
            <p className="text-xs text-[#6B665F] max-w-md mx-auto">
              Add your enterprise buyers and invoices to start modeling early payment discount scenarios and liquidity gains.
            </p>
            <PrimaryButton size="sm" onClick={() => setActiveView("buyers")}>
              Add First Buyer
            </PrimaryButton>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Action 1: Renegotiate Acme Corp */}
            <div className="p-5 rounded-2xl bg-white border border-[#E5E1D8] flex flex-col justify-between space-y-4 hover:border-[#84340e]/40 transition-colors">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-[#1a1c1a]">Renegotiate {acmeBuyer?.name || "Buyer"}</h3>
                  <span className="text-xs font-extrabold text-[#84340e]">+₹2.1L</span>
                </div>
                <p className="text-xs text-[#6B665F] leading-relaxed">
                  Move from {acmeBuyer?.current_payment_terms || "Net 60"} to Net 30 with 30% advance on order.
                </p>
              </div>

              <SecondaryButton
                size="sm"
                onClick={() => {
                  if (acmeBuyer) onStartNegotiation(acmeBuyer);
                  setActiveView("negotiation");
                }}
                className="w-full"
              >
                Review Terms
              </SecondaryButton>
            </div>

            {/* Action 2: Offer Early Pay Discount */}
            <div className="p-5 rounded-2xl bg-white border border-[#E5E1D8] flex flex-col justify-between space-y-4 hover:border-[#84340e]/40 transition-colors">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-[#1a1c1a]">Offer Early Pay Discount</h3>
                  <span className="text-xs font-extrabold text-[#2d5738]">+₹1.8L</span>
                </div>
                <p className="text-xs text-[#6B665F] leading-relaxed">
                  Offer 2% Net 10 terms for faster payment release.
                </p>
              </div>

              <SecondaryButton
                size="sm"
                onClick={() => setActiveView("trade-credit")}
                className="w-full"
              >
                Offer Discount
              </SecondaryButton>
            </div>

            {/* Action 3: Follow up on Overdue */}
            <div className="p-5 rounded-2xl bg-white border border-[#E5E1D8] flex flex-col justify-between space-y-4 hover:border-[#84340e]/40 transition-colors">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-[#1a1c1a]">Follow up on Overdue</h3>
                  <span className="text-xs font-extrabold text-[#B53D3D]">+₹0.9L</span>
                </div>
                <p className="text-xs text-[#6B665F] leading-relaxed">
                  Track overdue invoices across customer accounts.
                </p>
              </div>

              <SecondaryButton
                size="sm"
                onClick={() => setActiveView("invoices")}
                className="w-full"
              >
                View Invoices
              </SecondaryButton>
            </div>
          </div>
        )}
      </div>

      {/* Projection Chart & Trapped Capital Breakdown */}
      <div className="p-6 rounded-2xl bg-white border border-[#E5E1D8] space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-[#1a1c1a]">
              Liquidity Curve: Baseline vs Optimized
            </h3>
            <p className="text-xs text-[#6B665F] mt-0.5">
              Comparing current payment terms against AI-recommended restructured terms.
            </p>
          </div>

          <div className="flex items-center gap-4 text-xs font-semibold">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-[#E5E1D8]" />
              <span className="text-[#6B665F]">Current Terms</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-[#84340e]" />
              <span className="text-[#84340e] font-bold">Optimized Terms</span>
            </div>
          </div>
        </div>

        {/* Dynamic SVG Comparison Chart */}
        <div className="pt-4 space-y-4">
          <div className="relative h-56 w-full">
            <svg
              viewBox="0 0 600 180"
              className="w-full h-full overflow-visible"
              preserveAspectRatio="none"
            >
              <defs>
                <linearGradient id="optGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#84340e" stopOpacity="0.2" />
                  <stop offset="100%" stopColor="#84340e" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Grid guidelines */}
              <line x1="0" y1="40" x2="600" y2="40" stroke="#f4f3f1" strokeWidth="1" />
              <line x1="0" y1="100" x2="600" y2="100" stroke="#f4f3f1" strokeWidth="1" />
              <line x1="0" y1="160" x2="600" y2="160" stroke="#f4f3f1" strokeWidth="1" />

              {/* Current baseline path (dashed gray) */}
              <path
                d="M 0,160 Q 200,140 400,120 T 600,95"
                fill="none"
                stroke="#c2bcaf"
                strokeWidth="2.5"
                strokeDasharray="6 6"
              />

              {/* Optimized area & stroke */}
              <path
                d="M 0,160 Q 200,110 400,70 T 600,35 L 600,180 L 0,180 Z"
                fill="url(#optGrad)"
              />
              <path
                d="M 0,160 Q 200,110 400,70 T 600,35"
                fill="none"
                stroke="#84340e"
                strokeWidth="3.5"
                strokeLinecap="round"
              />

              {/* Points */}
              <circle cx="600" cy="95" r="4" fill="#6B665F" />
              <circle cx="600" cy="35" r="5" fill="#84340e" />
            </svg>
          </div>

          <div className="flex items-center justify-between text-xs text-[#6B665F] font-semibold px-1">
            {timeframeData.labels.map((lbl, idx) => (
              <span key={idx}>{lbl}</span>
            ))}
          </div>
        </div>
      </div>

      {/* Explore Scenarios Expandable Section */}
      <div className="p-6 rounded-2xl bg-white border border-[#E5E1D8] space-y-4">
        <button
          onClick={() => setShowScenarios(!showScenarios)}
          className="w-full flex items-center justify-between cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <Sliders className="w-5 h-5 text-[#84340e]" />
            <div className="text-left">
              <h3 className="text-sm font-bold text-[#1a1c1a]">Explore Scenarios</h3>
              <p className="text-xs text-[#6B665F]">
                Simulate adjusting terms for top accounts to see instant working capital gains.
              </p>
            </div>
          </div>
          {showScenarios ? <ChevronUp className="w-5 h-5 text-[#6B665F]" /> : <ChevronDown className="w-5 h-5 text-[#6B665F]" />}
        </button>

        {showScenarios && (
          <div className="pt-4 border-t border-[#E5E1D8] grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in duration-150">
            {/* Sliders */}
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between text-xs font-bold text-[#1a1c1a] mb-1.5">
                  <label htmlFor="buyers-slider">Shift Top Buyers to Net 15 / 30% Adv</label>
                  <span className="text-[#84340e]">{net15Count} buyers</span>
                </div>
                <input
                  id="buyers-slider"
                  type="range"
                  min="0"
                  max="6"
                  value={net15Count}
                  onChange={(e) => setNet15Count(Number(e.target.value))}
                  className="w-full accent-[#84340e] cursor-pointer"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs font-bold text-[#1a1c1a] mb-1.5">
                  <label htmlFor="discount-slider">Early Payment 2/10 Adoption</label>
                  <span className="text-[#84340e]">{earlyPayAdoption}%</span>
                </div>
                <input
                  id="discount-slider"
                  type="range"
                  min="0"
                  max="100"
                  step="10"
                  value={earlyPayAdoption}
                  onChange={(e) => setEarlyPayAdoption(Number(e.target.value))}
                  className="w-full accent-[#84340e] cursor-pointer"
                />
              </div>
            </div>

            {/* Calculated Result Output */}
            <div className="p-4 rounded-xl bg-[#faf9f6] border border-[#E5E1D8] flex flex-col justify-between space-y-3">
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-[10px] uppercase font-bold text-[#6B665F]">
                    UNLOCKED CAPITAL
                  </span>
                  <div className="text-xl font-extrabold text-[#2d5738]">
                    +₹{workingCapitalGain}L
                  </div>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-[#6B665F]">
                    DSO REDUCTION
                  </span>
                  <div className="text-xl font-extrabold text-[#1a1c1a]">
                    -{dsoReduction} Days
                  </div>
                </div>
              </div>

              <p className="text-[11px] text-[#6B665F] leading-snug">
                Restructuring these terms reduces credit default probability by 38% and accelerates operating cash flow.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Bottom CTA Banner */}
      <div className="p-6 rounded-2xl bg-white border border-[#E5E1D8] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-bold text-[#1a1c1a]">Ready to optimize?</h3>
          <p className="text-xs text-[#6B665F] mt-0.5">
            Start by renegotiating your highest impact account: Acme Corp.
          </p>
        </div>

        <PrimaryButton
          onClick={() => {
            if (acmeBuyer) onStartNegotiation(acmeBuyer);
            setActiveView("negotiation");
          }}
          icon={ArrowRight}
          iconPosition="right"
          className="self-start sm:self-auto"
        >
          Begin Renegotiation
        </PrimaryButton>
      </div>
    </div>
  );
};
