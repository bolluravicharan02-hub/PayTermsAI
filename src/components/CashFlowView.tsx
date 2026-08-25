import React, { useState } from "react";
import { CashFlowForecast, Buyer } from "../types";

interface CashFlowViewProps {
  buyers: Buyer[];
  onStartNegotiation: (buyer: Buyer) => void;
  setActiveView: (view: string) => void;
}

export const CashFlowView: React.FC<CashFlowViewProps> = ({
  buyers,
  onStartNegotiation,
  setActiveView,
}) => {
  const [timeframe, setTimeframe] = useState<"30D" | "90D" | "1Y">("90D");
  const [simShiftTopBuyers, setSimShiftTopBuyers] = useState(true);
  const [simDiscountAdoption, setSimDiscountAdoption] = useState(40); // 40% adoption of 2/10 discount

  // Simulation calculations
  const baseInflow = timeframe === "30D" ? 650000 : timeframe === "90D" ? 2400000 : 8500000;
  const trappedCapital = 1240000;
  const simulatedGain = simShiftTopBuyers ? Math.round(trappedCapital * 0.45 + (simDiscountAdoption / 100) * 280000) : 0;
  const optimizedInflow = baseInflow + simulatedGain;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#d8d0c8]/60 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold tracking-wider uppercase text-[#c2652a]">
              Liquidity & Runway Intelligence
            </span>
            <span className="text-xs text-[#9a9088]">•</span>
            <span className="text-xs text-[#78706a]">Cash Conversion Optimization</span>
          </div>
          <h1 className="font-['EB_Garamond',serif] text-3xl sm:text-4xl font-bold text-[#3a302a] tracking-tight mt-0.5">
            Cash Flow Command & Simulator
          </h1>
        </div>

        <div className="flex items-center gap-2 bg-white p-1 rounded-2xl border border-[#d8d0c8] shadow-2xs">
          {(["30D", "90D", "1Y"] as const).map((tf) => (
            <button
              key={tf}
              onClick={() => setTimeframe(tf)}
              className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all ${
                timeframe === tf
                  ? "bg-[#c2652a] text-white shadow-2xs"
                  : "text-[#605850] hover:text-[#3a302a]"
              }`}
            >
              {tf} Forecast
            </button>
          ))}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-3xl bg-white border border-[#d8d0c8]/70 shadow-xs">
          <span className="text-[10px] uppercase font-bold text-[#78706a]">Projected Cash Inflow ({timeframe})</span>
          <div className="font-['EB_Garamond',serif] text-3xl font-bold text-[#3a302a] mt-1">
            ${optimizedInflow.toLocaleString()}
          </div>
          <div className="text-xs text-emerald-700 font-bold mt-1 flex items-center gap-1">
            <span className="material-symbols-outlined text-[14px]">arrow_upward</span>
            +${simulatedGain.toLocaleString()} unlocked with restructured terms
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-[#d8d0c8]/70 shadow-xs">
          <span className="text-[10px] uppercase font-bold text-[#c2652a]">Trapped Working Capital</span>
          <div className="font-['EB_Garamond',serif] text-3xl font-bold text-[#c2652a] mt-1">
            ${trappedCapital.toLocaleString()}
          </div>
          <div className="text-xs text-[#78706a] mt-1">
            Locked in Net 60+ terms across 7 enterprise accounts
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-[#d8d0c8]/70 shadow-xs">
          <span className="text-[10px] uppercase font-bold text-[#78706a]">Average Cash Conversion Days (DSO)</span>
          <div className="font-['EB_Garamond',serif] text-3xl font-bold text-[#3a302a] mt-1">
            42 <span className="text-base font-normal text-[#78706a]">Days</span>
          </div>
          <div className="text-xs text-emerald-700 font-semibold mt-1">
            Potential reduction to 24 days (-18d)
          </div>
        </div>
      </div>

      {/* Main Grid: Visual Curve (8 Cols) + Interactive Simulator (4 Cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Visual Liquidity Curve (8 Cols) */}
        <div className="lg:col-span-8 p-6 rounded-3xl bg-white border border-[#d8d0c8]/70 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-['EB_Garamond',serif] text-2xl font-bold text-[#3a302a]">
                Inflow Acceleration Curve
              </h2>
              <p className="text-xs text-[#605850]">
                Comparing status quo receivables against simulated AI payment milestones.
              </p>
            </div>
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#fbe8d8] text-[#c2652a]">
              Scenario: Active
            </span>
          </div>

          <div className="h-64 w-full relative pt-6">
            <svg className="w-full h-full overflow-visible" viewBox="0 0 600 200" preserveAspectRatio="none">
              <defs>
                <linearGradient id="cfGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#c2652a" stopOpacity="0.32" />
                  <stop offset="100%" stopColor="#c2652a" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Grid Lines */}
              <line x1="0" y1="40" x2="600" y2="40" stroke="#ece6dc" strokeDasharray="3 3" />
              <line x1="0" y1="90" x2="600" y2="90" stroke="#ece6dc" strokeDasharray="3 3" />
              <line x1="0" y1="140" x2="600" y2="140" stroke="#ece6dc" strokeDasharray="3 3" />

              {/* Status Quo Line */}
              <path
                d="M 0 160 Q 150 140 300 110 T 600 70"
                fill="none"
                stroke="#9a9088"
                strokeWidth="2.5"
                strokeDasharray="4 4"
              />

              {/* Simulated Optimized Inflow Area */}
              <path
                d="M 0 140 Q 150 75 300 35 T 600 10 L 600 190 L 0 190 Z"
                fill="url(#cfGrad)"
              />
              <path
                d="M 0 140 Q 150 75 300 35 T 600 10"
                fill="none"
                stroke="#c2652a"
                strokeWidth="3.5"
              />

              <circle cx="600" cy="10" r="5" fill="#c2652a" stroke="#fff" strokeWidth="2" />
              <circle cx="300" cy="35" r="4" fill="#c2652a" />
            </svg>

            <div className="flex justify-between text-[11px] font-semibold text-[#78706a] mt-2">
              <span>Day 0</span>
              <span>Day 15</span>
              <span>Day 30</span>
              <span>Day 60</span>
              <span className="text-[#c2652a] font-bold">Day 90 (${(optimizedInflow / 1000000).toFixed(2)}M)</span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-[#d8d0c8]/50 text-xs">
            <div className="p-3 rounded-2xl bg-[#faf5ee]">
              <span className="text-[10px] text-[#78706a] block">Status Quo Inflow</span>
              <span className="font-bold text-[#3a302a]">${baseInflow.toLocaleString()}</span>
            </div>
            <div className="p-3 rounded-2xl bg-[#faf5ee]">
              <span className="text-[10px] text-[#78706a] block">Optimized Inflow</span>
              <span className="font-bold text-[#c2652a]">${optimizedInflow.toLocaleString()}</span>
            </div>
            <div className="p-3 rounded-2xl bg-[#faf5ee]">
              <span className="text-[10px] text-[#78706a] block">Working Capital Gain</span>
              <span className="font-bold text-emerald-700">+${simulatedGain.toLocaleString()}</span>
            </div>
            <div className="p-3 rounded-2xl bg-[#faf5ee]">
              <span className="text-[10px] text-[#78706a] block">Days Recovered</span>
              <span className="font-bold text-emerald-700">+18 Calendar Days</span>
            </div>
          </div>
        </div>

        {/* Interactive Scenario Simulator (4 Cols) */}
        <div className="lg:col-span-4 p-6 rounded-3xl bg-white border border-[#d8d0c8]/70 shadow-xs space-y-5 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-[#d8d0c8]/50">
              <div className="w-7 h-7 rounded-lg bg-[#fbe8d8] text-[#c2652a] flex items-center justify-center">
                <span className="material-symbols-outlined text-[16px]">tune</span>
              </div>
              <h3 className="font-['EB_Garamond',serif] text-xl font-bold text-[#3a302a]">
                Scenario Simulator
              </h3>
            </div>

            {/* Toggle 1: Shift Top 3 Buyers */}
            <div className="p-3.5 rounded-2xl bg-[#faf5ee] border border-[#d8d0c8]/60 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#3a302a]">
                  Shift Top 3 Accounts to Net 15
                </span>
                <input
                  type="checkbox"
                  checked={simShiftTopBuyers}
                  onChange={(e) => setSimShiftTopBuyers(e.target.checked)}
                  className="w-4 h-4 accent-[#c2652a] rounded cursor-pointer"
                />
              </div>
              <p className="text-[11px] text-[#605850]">
                Applies 30% Advance + Net 30 to Acme Corp, TechNova, and Globex.
              </p>
            </div>

            {/* Slider 2: Early Pay Discount Adoption */}
            <div className="p-3.5 rounded-2xl bg-[#faf5ee] border border-[#d8d0c8]/60 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#3a302a]">2/10 Net 30 Adoption Rate</span>
                <span className="text-xs font-bold text-[#c2652a]">{simDiscountAdoption}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                step="5"
                value={simDiscountAdoption}
                onChange={(e) => setSimDiscountAdoption(Number(e.target.value))}
                className="w-full accent-[#c2652a] cursor-pointer"
              />
              <p className="text-[11px] text-[#605850]">
                Percentage of enterprise buyers taking the 2% 10-day early settlement incentive.
              </p>
            </div>

            {/* Result Box */}
            <div className="p-4 rounded-2xl bg-[#fbe8d8]/50 border border-[#c2652a]/30 space-y-1">
              <div className="text-[10px] uppercase font-bold text-[#c2652a]">Simulation Outcome</div>
              <div className="font-['EB_Garamond',serif] text-2xl font-bold text-[#3a302a]">
                +${simulatedGain.toLocaleString()}
              </div>
              <p className="text-[11px] text-[#605850]">
                Instant working capital injected directly into operational cash flow without debt.
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              const b = buyers.find((x) => x.id === "buyer_technova") || buyers[0];
              onStartNegotiation(b);
            }}
            className="w-full py-3 px-4 rounded-xl bg-[#c2652a] hover:bg-[#a8521d] text-white text-xs font-bold shadow-md shadow-[#c2652a]/20 transition-all flex items-center justify-center gap-2"
          >
            <span className="material-symbols-outlined text-[16px]">handshake</span>
            <span>Execute Term Negotiations</span>
          </button>
        </div>
      </div>
    </div>
  );
};
