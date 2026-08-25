import React, { useState } from "react";
import { DashboardMetrics, Buyer, Invoice, AIInsightItem } from "../types";

interface DashboardViewProps {
  metrics?: DashboardMetrics | null;
  data?: DashboardMetrics | null;
  buyers?: Buyer[];
  invoices?: Invoice[];
  insights?: AIInsightItem[];
  onSelectBuyer?: (buyer: Buyer) => void;
  onSelectBuyerForAnalysis?: (buyer: Buyer) => void;
  onStartNegotiation?: (buyer: Buyer) => void;
  onAnalyzeBuyer?: (buyer: Buyer) => void;
  onMarkInvoicePaid?: (invoiceId: string) => void;
  setActiveView: (view: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  metrics,
  data,
  buyers = [],
  invoices = [],
  insights = [],
  onSelectBuyer = (_buyer: Buyer) => {},
  onSelectBuyerForAnalysis = (_buyer: Buyer) => {},
  onStartNegotiation = (_buyer: Buyer) => {},
  onAnalyzeBuyer = (_buyer: Buyer) => {},
  onMarkInvoicePaid = (_invoiceId: string) => {},
  setActiveView,
}) => {
  const effectiveMetrics = metrics || data || null;
  const safeInvoices = Array.isArray(invoices) ? invoices : [];
  const safeBuyers = Array.isArray(buyers) ? buyers : [];
  const safeInsights = Array.isArray(insights) ? insights : [];
  const handleAnalyze = onAnalyzeBuyer || onSelectBuyerForAnalysis || onSelectBuyer;

  const [selectedTimeframe, setSelectedTimeframe] = useState<"30D" | "90D" | "1Y">("90D");

  const overdueInvoices = safeInvoices.filter((i) => i.status === "Overdue");
  const pendingInvoices = safeInvoices.filter((i) => i.status === "Pending" || i.status === "Due Soon");

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-['EB_Garamond',serif] text-3xl sm:text-4xl font-bold text-[#3a302a] tracking-tight">
            Treasury & Working Capital Command
          </h1>
          <p className="text-sm text-[#605850] mt-1">
            Real-time analytics, buyer payment behavior, and AI-assisted term negotiation.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setActiveView("payment-analysis")}
            className="px-3.5 py-2 rounded-xl bg-[#f2ece4] hover:bg-[#e6e0d6] border border-[#d8d0c8] text-xs font-bold text-[#3a302a] transition-all flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-[16px] text-[#c2652a]">analytics</span>
            <span>Analyze Payment Terms</span>
          </button>

          <button
            onClick={() => setActiveView("negotiation")}
            className="px-4 py-2 rounded-xl bg-[#c2652a] hover:bg-[#a8521d] text-white text-xs font-bold shadow-sm shadow-[#c2652a]/25 transition-all flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-[16px]">smart_toy</span>
            <span>Open Negotiation Copilot</span>
          </button>
        </div>
      </div>

      {/* Top 4 KPI Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Trapped Capital */}
        <div className="p-5 rounded-2xl bg-white border border-[#d8d0c8]/70 shadow-xs hover:border-[#c2652a]/40 transition-all">
          <div className="flex items-center justify-between text-[#78706a] mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Trapped Capital</span>
            <div className="w-8 h-8 rounded-lg bg-[#fbe8d8] text-[#c2652a] flex items-center justify-center">
              <span className="material-symbols-outlined text-[18px]">lock</span>
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-['EB_Garamond',serif] text-3xl font-bold text-[#3a302a]">
              ${(effectiveMetrics?.trappedCapital || 1240000).toLocaleString()}
            </span>
          </div>
          <div className="flex items-center gap-1.5 mt-2 text-xs">
            <span className="text-emerald-700 font-bold flex items-center">
              <span className="material-symbols-outlined text-[14px]">trending_down</span>
              -14.2%
            </span>
            <span className="text-[#78706a]">vs last quarter</span>
          </div>
        </div>

        {/* Card 2: Average Payment Delay */}
        <div className="p-5 rounded-2xl bg-white border border-[#d8d0c8]/70 shadow-xs hover:border-[#c2652a]/40 transition-all">
          <div className="flex items-center justify-between text-[#78706a] mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Average Payment Term</span>
            <div className="w-8 h-8 rounded-lg bg-[#eae2da] text-[#78706a] flex items-center justify-center">
              <span className="material-symbols-outlined text-[18px]">schedule</span>
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-['EB_Garamond',serif] text-3xl font-bold text-[#3a302a]">
              {effectiveMetrics?.avgPaymentDays || 42} <span className="text-lg font-normal text-[#78706a]">Days</span>
            </span>
          </div>
          <div className="flex items-center gap-1.5 mt-2 text-xs">
            <span className="text-[#c2652a] font-semibold">Target: 28 Days</span>
            <span className="text-[#9a9088]">|</span>
            <span className="text-[#78706a]">+14d gap</span>
          </div>
        </div>

        {/* Card 3: Overdue Receivables */}
        <div className="p-5 rounded-2xl bg-white border border-[#d8d0c8]/70 shadow-xs hover:border-[#c2652a]/40 transition-all">
          <div className="flex items-center justify-between text-[#78706a] mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Overdue Receivables</span>
            <div className="w-8 h-8 rounded-lg bg-[#fce0e0] text-[#8c3c3c] flex items-center justify-center">
              <span className="material-symbols-outlined text-[18px]">warning</span>
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-['EB_Garamond',serif] text-3xl font-bold text-[#8c3c3c]">
              ${(effectiveMetrics?.overdueReceivables || 450000).toLocaleString()}
            </span>
          </div>
          <div className="flex items-center gap-1.5 mt-2 text-xs">
            <span className="text-[#8c3c3c] font-bold">
              {overdueInvoices.length} invoices overdue
            </span>
            <span className="text-[#78706a]">• High alert</span>
          </div>
        </div>

        {/* Card 4: Negotiation Win Rate */}
        <div className="p-5 rounded-2xl bg-white border border-[#d8d0c8]/70 shadow-xs hover:border-[#c2652a]/40 transition-all">
          <div className="flex items-center justify-between text-[#78706a] mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Negotiation Success</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <span className="material-symbols-outlined text-[18px]">verified</span>
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-['EB_Garamond',serif] text-3xl font-bold text-[#3a302a]">
              {effectiveMetrics?.negotiationSuccessRate || 78}%
            </span>
          </div>
          <div className="flex items-center gap-1.5 mt-2 text-xs">
            <span className="text-emerald-700 font-bold">
              {effectiveMetrics?.termsImprovedCount || 34} contracts
            </span>
            <span className="text-[#78706a]">improved</span>
          </div>
        </div>
      </div>

      {/* Main Grid: Chart & Priority Actions (2 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: 90-Day Liquidity Curve */}
        <div className="lg:col-span-2 p-6 rounded-2xl bg-white border border-[#d8d0c8]/70 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-['EB_Garamond',serif] text-xl font-bold text-[#3a302a]">
                  90-Day Cash Flow Liquidity Curve
                </span>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#fbe8d8] text-[#c2652a]">
                  +$1.05M Projected
                </span>
              </div>
              <p className="text-xs text-[#605850] mt-0.5">
                Comparing current terms baseline vs AI-optimized term restructuring.
              </p>
            </div>

            <div className="flex items-center gap-1 p-1 bg-[#faf5ee] rounded-xl border border-[#d8d0c8]/60">
              {(["30D", "90D", "1Y"] as const).map((tf) => (
                <button
                  key={tf}
                  onClick={() => setSelectedTimeframe(tf)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                    selectedTimeframe === tf
                      ? "bg-[#c2652a] text-white shadow-2xs"
                      : "text-[#605850] hover:text-[#3a302a]"
                  }`}
                >
                  {tf}
                </button>
              ))}
            </div>
          </div>

          {/* Interactive SVG Area Chart */}
          <div className="relative h-64 w-full pt-4">
            <svg className="w-full h-full overflow-visible" viewBox="0 0 600 200" preserveAspectRatio="none">
              <defs>
                <linearGradient id="optGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#c2652a" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#c2652a" stopOpacity="0.0" />
                </linearGradient>
                <linearGradient id="baseGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#9a9088" stopOpacity="0.15" />
                  <stop offset="100%" stopColor="#9a9088" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Grid Lines */}
              <line x1="0" y1="40" x2="600" y2="40" stroke="#ece6dc" strokeDasharray="3 3" />
              <line x1="0" y1="90" x2="600" y2="90" stroke="#ece6dc" strokeDasharray="3 3" />
              <line x1="0" y1="140" x2="600" y2="140" stroke="#ece6dc" strokeDasharray="3 3" />
              <line x1="0" y1="190" x2="600" y2="190" stroke="#d8d0c8" />

              {/* Baseline Area (Current Terms) */}
              <path
                d="M 0 160 Q 150 140 300 110 T 600 70 L 600 190 L 0 190 Z"
                fill="url(#baseGrad)"
              />
              <path
                d="M 0 160 Q 150 140 300 110 T 600 70"
                fill="none"
                stroke="#9a9088"
                strokeWidth="2.5"
                strokeDasharray="4 4"
              />

              {/* Optimized Area (AI Restructured Terms) */}
              <path
                d="M 0 150 Q 150 90 300 50 T 600 15 L 600 190 L 0 190 Z"
                fill="url(#optGrad)"
              />
              <path
                d="M 0 150 Q 150 90 300 50 T 600 15"
                fill="none"
                stroke="#c2652a"
                strokeWidth="3.5"
              />

              {/* Highlight Point at 90 Days */}
              <circle cx="600" cy="15" r="5" fill="#c2652a" stroke="#ffffff" strokeWidth="2" />
              <circle cx="300" cy="50" r="4" fill="#c2652a" />
            </svg>

            {/* X-Axis Labels */}
            <div className="flex justify-between text-[11px] font-semibold text-[#78706a] mt-2">
              <span>Today ($250k)</span>
              <span>Day 15 ($520k)</span>
              <span>Day 30 ($980k)</span>
              <span>Day 60 ($1.65M)</span>
              <span className="text-[#c2652a] font-bold">Day 90 ($2.40M)</span>
            </div>
          </div>

          {/* Chart Legend */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-[#d8d0c8]/50 text-xs">
            <div className="flex items-center gap-5">
              <div className="flex items-center gap-2">
                <span className="w-3.5 h-1 bg-[#c2652a] rounded-full"></span>
                <span className="font-semibold text-[#3a302a]">AI Optimized Inflow (Net 15 + Adv)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3.5 h-1 bg-[#9a9088] rounded-full border-t border-dashed border-white"></span>
                <span className="text-[#78706a]">Historical Baseline (Net 60)</span>
              </div>
            </div>

            <button
              onClick={() => setActiveView("cash-flow")}
              className="text-xs font-bold text-[#c2652a] hover:underline flex items-center gap-1"
            >
              <span>Explore Scenario Simulator</span>
              <span className="material-symbols-outlined text-[14px]">chevron_right</span>
            </button>
          </div>
        </div>

        {/* Right 1 Col: AI Copilot Recommendations */}
        <div className="p-6 rounded-2xl bg-white border border-[#d8d0c8]/70 shadow-xs flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-[#d8d0c8]/50">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-[#fbe8d8] text-[#c2652a] flex items-center justify-center">
                  <span className="material-symbols-outlined text-[16px]">auto_awesome</span>
                </div>
                <span className="font-['EB_Garamond',serif] font-bold text-lg text-[#3a302a]">
                  Copilot Feed
                </span>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#f2ece4] text-[#605850]">
                {safeInsights.length} Active
              </span>
            </div>

            <div className="space-y-3 mt-3">
              {safeInsights.slice(0, 3).map((ins) => (
                <div
                  key={ins.id}
                  className="p-3 rounded-xl bg-[#faf5ee] border border-[#d8d0c8]/60 hover:border-[#c2652a]/50 transition-all group"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-xs text-[#3a302a]">{ins.title}</span>
                    <span
                      className={`text-[9px] font-bold uppercase px-1.5 py-0.2 rounded ${
                        ins.severity === "high"
                          ? "bg-red-100 text-red-700"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {ins.severity}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#605850] leading-relaxed mb-2">
                    {ins.explanation}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-[#78706a] font-mono">
                      {ins.supporting_metrics.split("|")[0]}
                    </span>
                    <button
                      onClick={() => {
                        const targetBuyer = safeBuyers.find((b) => b.id === ins.buyer_id) || safeBuyers[0];
                        if (ins.action_type === "negotiate" && targetBuyer) {
                          onStartNegotiation(targetBuyer);
                        } else if (ins.action_type === "review_invoices") {
                          setActiveView("invoices");
                        } else {
                          setActiveView("ai-insights");
                        }
                      }}
                      className="text-[11px] font-bold text-[#c2652a] group-hover:underline flex items-center gap-1"
                    >
                      <span>{ins.action_label}</span>
                      <span className="material-symbols-outlined text-[12px]">arrow_forward</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={() => setActiveView("ai-insights")}
            className="w-full py-2 rounded-xl bg-[#f2ece4] hover:bg-[#e6e0d6] text-xs font-bold text-[#3a302a] transition-colors text-center"
          >
            View All AI Insights ({safeInsights.length})
          </button>
        </div>
      </div>

      {/* Priority Buyer Action Cards */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="font-['EB_Garamond',serif] text-2xl font-bold text-[#3a302a]">
              High-Exposure Buyers Requiring Term Action
            </span>
            <span className="text-xs text-[#78706a]">
              (Top accounts driving working capital drag)
            </span>
          </div>
          <button
            onClick={() => setActiveView("buyers")}
            className="text-xs font-bold text-[#c2652a] hover:underline"
          >
            View All {safeBuyers.length} Enterprise Buyers →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {safeBuyers.slice(0, 3).map((buyer) => (
            <div
              key={buyer.id}
              className="p-5 rounded-2xl bg-white border border-[#d8d0c8]/80 shadow-xs flex flex-col justify-between space-y-4 hover:border-[#c2652a] transition-all"
            >
              <div>
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-bold text-sm text-[#3a302a]">{buyer.name}</h3>
                    <p className="text-xs text-[#78706a]">{buyer.industry}</p>
                  </div>
                  <span
                    className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                      buyer.risk_level === "low"
                        ? "bg-emerald-100 text-emerald-800"
                        : buyer.risk_level === "medium"
                        ? "bg-amber-100 text-amber-800"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    {buyer.risk_level} risk
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 mt-4 p-3 rounded-xl bg-[#faf5ee] border border-[#d8d0c8]/50 text-xs">
                  <div>
                    <span className="text-[#78706a] text-[10px] block">Current Terms</span>
                    <span className="font-bold text-[#3a302a]">{buyer.current_payment_terms}</span>
                  </div>
                  <div>
                    <span className="text-[#78706a] text-[10px] block">Avg Days to Pay</span>
                    <span className={`font-bold ${buyer.average_payment_days > 50 ? "text-red-700" : "text-[#3a302a]"}`}>
                      {buyer.average_payment_days} Days
                    </span>
                  </div>
                  <div>
                    <span className="text-[#78706a] text-[10px] block">Annual Volume</span>
                    <span className="font-bold text-[#3a302a]">${(buyer.annual_transaction_value).toLocaleString()}</span>
                  </div>
                  <div>
                    <span className="text-[#78706a] text-[10px] block">Late Rate</span>
                    <span className="font-bold text-[#3a302a]">{buyer.late_payment_rate}%</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-[#d8d0c8]/40">
                <button
                  onClick={() => handleAnalyze(buyer)}
                  className="flex-1 py-1.5 px-2.5 rounded-lg border border-[#d8d0c8] bg-white hover:bg-[#f6f0e8] text-xs font-bold text-[#3a302a] transition-colors"
                >
                  Analyze Terms
                </button>
                <button
                  onClick={() => onStartNegotiation(buyer)}
                  className="flex-1 py-1.5 px-2.5 rounded-lg bg-[#c2652a] hover:bg-[#a8521d] text-white text-xs font-bold transition-all shadow-2xs"
                >
                  Negotiate
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Invoices Table */}
      <div className="p-6 rounded-2xl bg-white border border-[#d8d0c8]/70 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-['EB_Garamond',serif] text-xl font-bold text-[#3a302a]">
              Active Receivables & Settlement Tracker
            </h2>
            <p className="text-xs text-[#605850]">
              Showing pending, due soon, and overdue commercial invoices.
            </p>
          </div>

          <button
            onClick={() => setActiveView("invoices")}
            className="text-xs font-bold text-[#c2652a] hover:underline"
          >
            Manage All Invoices →
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#d8d0c8] text-[#78706a] uppercase text-[10px] tracking-wider">
                <th className="py-2.5 font-bold">Invoice #</th>
                <th className="py-2.5 font-bold">Buyer</th>
                <th className="py-2.5 font-bold">Amount</th>
                <th className="py-2.5 font-bold">Terms</th>
                <th className="py-2.5 font-bold">Due Date</th>
                <th className="py-2.5 font-bold">Status</th>
                <th className="py-2.5 font-bold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ece6dc]">
              {safeInvoices.slice(0, 6).map((inv) => (
                <tr key={inv.id} className="hover:bg-[#faf5ee]/70 transition-colors">
                  <td className="py-3 font-mono font-semibold text-[#3a302a]">
                    {inv.invoice_number}
                  </td>
                  <td className="py-3 font-medium text-[#3a302a]">
                    {inv.buyer_name}
                  </td>
                  <td className="py-3 font-bold text-[#3a302a]">
                    ${inv.amount.toLocaleString()}
                  </td>
                  <td className="py-3 text-[#605850]">{inv.payment_terms}</td>
                  <td className="py-3 text-[#605850]">{inv.due_date}</td>
                  <td className="py-3">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        inv.status === "Paid"
                          ? "bg-emerald-100 text-emerald-800"
                          : inv.status === "Overdue"
                          ? "bg-red-100 text-red-800"
                          : inv.status === "Due Soon"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-blue-100 text-blue-800"
                      }`}
                    >
                      {inv.status}
                      {inv.overdue_days > 0 ? ` (${inv.overdue_days}d late)` : ""}
                    </span>
                  </td>
                  <td className="py-3 text-right">
                    {inv.status !== "Paid" ? (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => onMarkInvoicePaid(inv.id)}
                          className="px-2.5 py-1 rounded bg-[#f2ece4] hover:bg-[#e6e0d6] text-[#3a302a] text-[11px] font-bold transition-colors"
                          title="Mark Invoice as Paid"
                        >
                          Mark Paid
                        </button>
                        <button
                          onClick={() => {
                            const b = safeBuyers.find((x) => x.id === inv.buyer_id) || safeBuyers[0];
                            if (b) onStartNegotiation(b);
                          }}
                          className="px-2.5 py-1 rounded bg-[#fbe8d8] hover:bg-[#f0a878]/50 text-[#c2652a] text-[11px] font-bold transition-colors"
                          title="Negotiate Terms with Buyer"
                        >
                          Negotiate
                        </button>
                      </div>
                    ) : (
                      <span className="text-[11px] text-emerald-700 font-semibold flex items-center justify-end gap-1">
                        <span className="material-symbols-outlined text-[14px]">check</span>
                        Settled
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
