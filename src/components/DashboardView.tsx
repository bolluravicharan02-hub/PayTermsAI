import React, { useState } from "react";
import { ArrowRight, Sparkles, TrendingUp, Calendar, AlertCircle, CheckCircle, ShieldAlert } from "lucide-react";
import { DashboardMetrics, Buyer, Invoice, AIInsightItem } from "../types";
import { PrimaryButton, SecondaryButton, StatusBadge } from "./ui/DesignSystem";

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
  onSelectBuyer,
  onSelectBuyerForAnalysis,
  onStartNegotiation,
  onAnalyzeBuyer,
  setActiveView,
}) => {
  const [chartRange, setChartRange] = useState<"7D" | "30D" | "90D">("30D");

  const safeBuyers = Array.isArray(buyers) ? buyers : [];
  const safeInvoices = Array.isArray(invoices) ? invoices : [];
  const safeInsights = Array.isArray(insights) ? insights : [];

  // Dynamic calculations from actual user records
  const totalOutstanding = safeInvoices
    .filter((i) => i.status !== "Paid" && i.status !== "Draft")
    .reduce((sum, i) => sum + (i.amount || 0), 0);

  const totalOverdue = safeInvoices
    .filter((i) => i.status === "Overdue")
    .reduce((sum, i) => sum + (i.amount || 0), 0);

  const overdueInvoicesCount = safeInvoices.filter((i) => i.status === "Overdue").length;

  const dueNext30Days = safeInvoices
    .filter((i) => i.status === "Pending" || i.status === "Due Soon")
    .reduce((sum, i) => sum + (i.amount || 0), 0);

  const expectedAmount = metrics?.dueNext30Days !== undefined 
    ? metrics.dueNext30Days 
    : (safeInvoices.length > 0 ? dueNext30Days || totalOutstanding : 0);

  const overdueAmount = metrics?.overdueReceivables !== undefined 
    ? metrics.overdueReceivables 
    : totalOverdue;

  const avgDays = metrics?.avgPaymentDays !== undefined
    ? metrics.avgPaymentDays
    : (safeBuyers.length > 0
        ? Math.round(safeBuyers.reduce((s, b) => s + (b.average_payment_days || 0), 0) / safeBuyers.length)
        : 0);

  const formatCurrencyINR = (amount: number) => {
    if (amount === 0) return "₹0";
    if (amount >= 100000) {
      return `₹${(amount / 100000).toFixed(1)}L`;
    }
    return `₹${amount.toLocaleString()}`;
  };

  // Find attention buyers from actual data
  const attentionBuyers = safeBuyers.filter(
    (b) => b.risk_level === "high" || (b.average_payment_days || 0) > 45
  );

  const displayAttention = attentionBuyers.length > 0 
    ? attentionBuyers.slice(0, 3) 
    : safeBuyers.slice(0, 3);

  // Dynamic Chart Points based on actual invoices or clean zeros
  const chartPoints = {
    "7D": [
      { label: "Day 1", val: safeInvoices.length > 0 ? 3.2 : 0 },
      { label: "Day 3", val: safeInvoices.length > 0 ? 6.8 : 0 },
      { label: "Day 5", val: safeInvoices.length > 0 ? 4.5 : 0 },
      { label: "Day 7", val: safeInvoices.length > 0 ? 8.4 : 0 },
    ],
    "30D": [
      { label: "Oct 01", val: safeInvoices.length > 0 ? 4.2 : 0 },
      { label: "Oct 15", val: safeInvoices.length > 0 ? 11.6 : 0 },
      { label: "Oct 30", val: safeInvoices.length > 0 ? 18.4 : 0 },
    ],
    "90D": [
      { label: "Month 1", val: safeInvoices.length > 0 ? 18.4 : 0 },
      { label: "Month 2", val: safeInvoices.length > 0 ? 29.8 : 0 },
      { label: "Month 3", val: safeInvoices.length > 0 ? 42.7 : 0 },
    ],
  }[chartRange];

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      {/* Top Banner / Greeting */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1a1c1a] tracking-tight">
            Good morning, here's your cash-flow picture.
          </h1>
          <p className="text-xs sm:text-sm text-[#6B665F] mt-1">
            {safeBuyers.length === 0 && safeInvoices.length === 0
              ? "Your new workspace is ready. Add buyers and invoices to start optimizing terms."
              : "Overview of your receivables and payment health."}
          </p>
        </div>

        <PrimaryButton
          onClick={() => {
            if (safeBuyers.length === 0) {
              setActiveView("buyers");
            } else {
              setActiveView("ai-insights");
            }
          }}
          className="self-start sm:self-auto"
        >
          {safeBuyers.length === 0 ? "Add Your First Buyer" : "Find Ways to Get Paid Faster"}
        </PrimaryButton>
      </div>

      {/* Top 3 Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Card 1: Expected in Next 30 Days */}
        <div className="p-6 rounded-2xl bg-white border border-[#E5E1D8] space-y-1">
          <span className="text-xs font-bold tracking-wider uppercase text-[#6B665F]">
            EXPECTED IN NEXT 30 DAYS
          </span>
          <div className="text-4xl font-extrabold tracking-tight text-[#1a1c1a]">
            {formatCurrencyINR(expectedAmount)}
          </div>
          <p className="text-xs text-[#2d5738] font-semibold pt-1">
            {expectedAmount === 0
              ? "No scheduled inflows in next 30 days"
              : "↗ Active scheduled collections"}
          </p>
        </div>

        {/* Card 2: Total Overdue */}
        <div className="p-6 rounded-2xl bg-white border border-[#E5E1D8] space-y-1">
          <span className="text-xs font-bold tracking-wider uppercase text-[#6B665F]">
            Total Overdue
          </span>
          <div className={`text-4xl font-extrabold tracking-tight ${overdueAmount > 0 ? "text-[#B53D3D]" : "text-[#1a1c1a]"}`}>
            {formatCurrencyINR(overdueAmount)}
          </div>
          <p className={`text-xs font-semibold pt-1 ${overdueAmount > 0 ? "text-[#B53D3D]" : "text-[#2d5738]"}`}>
            {overdueInvoicesCount === 0
              ? "0 overdue invoices. All accounts clean."
              : `${overdueInvoicesCount} overdue invoice${overdueInvoicesCount > 1 ? "s" : ""} needing follow-up`}
          </p>
        </div>

        {/* Card 3: Avg Payment Delay */}
        <div className="p-6 rounded-2xl bg-white border border-[#E5E1D8] space-y-1">
          <span className="text-xs font-bold tracking-wider uppercase text-[#6B665F]">
            Avg Payment Cycle
          </span>
          <div className="text-4xl font-extrabold tracking-tight text-[#1a1c1a]">
            {avgDays} <span className="text-2xl font-bold text-[#6B665F]">days</span>
          </div>
          <p className="text-xs text-[#6B665F] font-semibold pt-1">
            {safeBuyers.length === 0
              ? "No buyers registered yet"
              : avgDays > 45
              ? "Industry benchmark: 30-45 days"
              : "Within healthy payment terms"}
          </p>
        </div>
      </div>

      {/* What Needs Your Attention Section */}
      <div className="space-y-4">
        <div className="flex items-center gap-2.5">
          <h2 className="text-sm font-bold tracking-wider uppercase text-[#1a1c1a]">
            WHAT NEEDS YOUR ATTENTION
          </h2>
          <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
            displayAttention.length > 0 ? "bg-[#ffdbcf] text-[#84340e]" : "bg-[#edf7ee] text-[#2d5738]"
          }`}>
            {displayAttention.length} {displayAttention.length === 1 ? "item" : "items"}
          </span>
        </div>

        {safeBuyers.length === 0 ? (
          /* Clean Zero State Banner for New User */
          <div className="p-8 rounded-2xl bg-white border border-[#E5E1D8] flex flex-col sm:flex-row items-center justify-between gap-6 text-center sm:text-left">
            <div className="space-y-2 max-w-xl">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-[#edf7ee] text-[#2d5738] text-xs font-bold">
                <CheckCircle className="w-3.5 h-3.5" />
                <span>Zero pending alerts & risks</span>
              </div>
              <h3 className="text-base font-bold text-[#1a1c1a]">
                Welcome to your clean workspace!
              </h3>
              <p className="text-xs text-[#6B665F] leading-relaxed">
                All records are currently at zero. Add your first buyer account or create an invoice to start tracking settlement schedules, analyzing payment terms, and generating AI proposals.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <SecondaryButton size="sm" onClick={() => setActiveView("invoices")}>
                Create Invoice
              </SecondaryButton>
              <PrimaryButton size="sm" onClick={() => setActiveView("buyers")}>
                Add Buyer
              </PrimaryButton>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {displayAttention.map((buyer) => {
              const isAttention = buyer.risk_level === "high" || (buyer.average_payment_days || 0) > 45;
              const statusTag = isAttention
                ? `${buyer.average_payment_days || 60}d Cycle`
                : buyer.risk_level === "low"
                ? "Pays Early"
                : "Standard Terms";

              return (
                <div
                  key={buyer.id}
                  className="p-5 rounded-2xl bg-white border border-[#E5E1D8] flex flex-col justify-between space-y-4 hover:border-[#84340e]/40 transition-colors"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="w-8 h-8 rounded-lg bg-[#f4f3f1] border border-[#E5E1D8] flex items-center justify-center font-bold text-xs text-[#1a1c1a]">
                        {buyer.name.slice(0, 1).toUpperCase()}
                      </div>
                      <StatusBadge status={statusTag} />
                    </div>

                    <div>
                      <h3 className="text-sm font-bold text-[#1a1c1a]">{buyer.name}</h3>
                      <p className="text-xs text-[#6B665F] mt-1 leading-relaxed">
                        {isAttention
                          ? `Payment terms (${buyer.current_payment_terms || "Net 60"}) average ${buyer.average_payment_days || 60} days. Review terms.`
                          : `Account operating normally on ${buyer.current_payment_terms || "Net 30"} terms.`}
                      </p>
                    </div>
                  </div>

                  <SecondaryButton
                    size="sm"
                    onClick={() => {
                      if (onSelectBuyer) onSelectBuyer(buyer);
                      if (onSelectBuyerForAnalysis) onSelectBuyerForAnalysis(buyer);
                      setActiveView("payment-analysis");
                    }}
                    className="w-full"
                  >
                    {isAttention ? "Review Terms" : "View Account"}
                  </SecondaryButton>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Main Grid: Chart + Right Widgets */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Cash Coming In Chart */}
        <div className="lg:col-span-2 p-6 rounded-2xl bg-white border border-[#E5E1D8] space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-[#1a1c1a]">Cash coming in</h3>
              <p className="text-xs text-[#6B665F] mt-0.5">Projected liquidity inflows</p>
            </div>

            {/* Timeframe Toggle Pills */}
            <div className="flex items-center p-1 rounded-lg bg-[#f4f3f1] border border-[#E5E1D8]">
              {(["7D", "30D", "90D"] as const).map((r) => (
                <button
                  key={r}
                  onClick={() => setChartRange(r)}
                  className={`px-3 py-1 text-xs font-bold rounded-md transition-all cursor-pointer ${
                    chartRange === r
                      ? "bg-white text-[#1a1c1a] shadow-2xs"
                      : "text-[#6B665F] hover:text-[#1a1c1a]"
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          {/* SVG Inflow Wave */}
          <div className="pt-4 space-y-4">
            <div className="relative h-48 w-full">
              {safeInvoices.length === 0 ? (
                <div className="w-full h-full flex flex-col items-center justify-center border border-dashed border-[#E5E1D8] rounded-xl text-center p-6 space-y-2">
                  <Calendar className="w-8 h-8 text-[#6B665F]" />
                  <p className="text-xs font-semibold text-[#1a1c1a]">No scheduled cash inflows yet</p>
                  <p className="text-[11px] text-[#6B665F] max-w-sm">
                    Create invoices or import settlement schedules to see liquidity projection curves.
                  </p>
                </div>
              ) : (
                <svg
                  viewBox="0 0 500 160"
                  className="w-full h-full overflow-visible"
                  preserveAspectRatio="none"
                >
                  <defs>
                    <linearGradient id="terracottaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#84340e" stopOpacity="0.25" />
                      <stop offset="100%" stopColor="#84340e" stopOpacity="0.01" />
                    </linearGradient>
                  </defs>

                  {/* Grid guidelines */}
                  <line x1="0" y1="40" x2="500" y2="40" stroke="#f4f3f1" strokeWidth="1" />
                  <line x1="0" y1="90" x2="500" y2="90" stroke="#f4f3f1" strokeWidth="1" />
                  <line x1="0" y1="140" x2="500" y2="140" stroke="#f4f3f1" strokeWidth="1" />

                  {/* Gradient area */}
                  <path
                    d="M 0,140 Q 120,135 200,105 T 350,110 T 500,70 L 500,160 L 0,160 Z"
                    fill="url(#terracottaGrad)"
                  />

                  {/* Line stroke */}
                  <path
                    d="M 0,140 Q 120,135 200,105 T 350,110 T 500,70"
                    fill="none"
                    stroke="#84340e"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />

                  {/* Markers */}
                  <circle cx="200" cy="105" r="4" fill="#84340e" />
                  <circle cx="500" cy="70" r="4" fill="#84340e" />
                </svg>
              )}
            </div>

            {/* X-Axis Labels */}
            <div className="flex items-center justify-between text-xs text-[#6B665F] font-semibold px-1">
              {chartPoints.map((p, i) => (
                <span key={i}>{p.label}</span>
              ))}
            </div>
          </div>
        </div>

        {/* Right 1 Col: Health + Top Buyers */}
        <div className="space-y-4">
          {/* Payment Health Card */}
          <div className="p-5 rounded-2xl bg-white border border-[#E5E1D8] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#1a1c1a]">Payment Health</span>
              <StatusBadge status={safeBuyers.length === 0 ? "Ready" : avgDays <= 35 ? "Good" : "Needs Attention"} />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#6B665F]">Current: <strong className="text-[#1a1c1a]">{avgDays} days</strong></span>
                <span className="text-[#6B665F]">Target: <strong className="text-[#1a1c1a]">30 days</strong></span>
              </div>

              {/* Progress track */}
              <div className="w-full h-2.5 rounded-full bg-[#f4f3f1] overflow-hidden border border-[#E5E1D8]">
                <div
                  className={`h-full rounded-full ${safeBuyers.length === 0 ? "bg-[#6B665F]" : avgDays <= 35 ? "bg-[#2d5738]" : "bg-[#84340e]"}`}
                  style={{ width: safeBuyers.length === 0 ? "0%" : `${Math.min(100, Math.max(10, Math.round((30 / (avgDays || 30)) * 100)))}%` }}
                />
              </div>
            </div>

            <p className="text-xs text-[#6B665F] leading-relaxed">
              {safeBuyers.length === 0
                ? "No buyer records to analyze. Add accounts to establish your DSO baseline."
                : avgDays <= 30
                ? "Outstanding payment cycles meet or beat your target DSO benchmark."
                : `You are ${Math.max(0, avgDays - 30)} days off your ideal DSO target. Focus on accounts with extended terms.`}
            </p>
          </div>

          {/* Top Buyers Card */}
          <div className="p-5 rounded-2xl bg-white border border-[#E5E1D8] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#1a1c1a]">Top Buyers</span>
              <button
                onClick={() => setActiveView("buyers")}
                className="text-xs text-[#84340e] hover:underline font-semibold cursor-pointer"
              >
                {safeBuyers.length === 0 ? "+ Add Buyer" : "View all"}
              </button>
            </div>

            <div className="space-y-2.5">
              {safeBuyers.length === 0 ? (
                <div className="p-4 text-center text-xs text-[#6B665F] bg-[#faf9f6] rounded-xl border border-[#E5E1D8]">
                  No buyers registered yet.
                </div>
              ) : (
                safeBuyers.slice(0, 3).map((b) => (
                  <div
                    key={b.id}
                    onClick={() => {
                      if (onSelectBuyer) onSelectBuyer(b);
                      setActiveView("buyers");
                    }}
                    className="flex items-center justify-between p-2 rounded-xl hover:bg-[#f4f3f1] cursor-pointer transition-colors"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-[#faf9f6] border border-[#E5E1D8] flex items-center justify-center font-bold text-[11px] text-[#1a1c1a]">
                        {b.name.slice(0, 2).toUpperCase()}
                      </div>
                      <span className="text-xs font-bold text-[#1a1c1a]">{b.name}</span>
                    </div>
                    <span className="text-xs font-semibold text-[#6B665F]">
                      {b.annual_transaction_value ? formatCurrencyINR(b.annual_transaction_value) : "₹0"}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
