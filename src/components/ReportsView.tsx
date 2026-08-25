import React, { useState } from "react";
import { Invoice, Buyer } from "../types";

interface ReportsViewProps {
  invoices: Invoice[];
  buyers: Buyer[];
}

export const ReportsView: React.FC<ReportsViewProps> = ({ invoices, buyers }) => {
  const [reportType, setReportType] = useState<"aging" | "concentration" | "terms">("aging");

  // Calculations for Aging
  const activeInvoices = invoices.filter((i) => i.status !== "Paid" && i.status !== "Draft");
  const aging = {
    current: activeInvoices.filter((i) => i.status !== "Overdue").reduce((s, i) => s + i.amount, 0),
    days_1_30: activeInvoices.filter((i) => i.status === "Overdue" && i.overdue_days <= 30).reduce((s, i) => s + i.amount, 0),
    days_31_60: activeInvoices.filter((i) => i.status === "Overdue" && i.overdue_days > 30 && i.overdue_days <= 60).reduce((s, i) => s + i.amount, 0),
    days_61_90: activeInvoices.filter((i) => i.status === "Overdue" && i.overdue_days > 60 && i.overdue_days <= 90).reduce((s, i) => s + i.amount, 0),
    days_over_90: activeInvoices.filter((i) => i.status === "Overdue" && i.overdue_days > 90).reduce((s, i) => s + i.amount, 0),
  };

  const totalReceivables = Object.values(aging).reduce((a, b) => a + b, 0);

  // Concentration calculations
  const totalVolume = buyers.reduce((sum, b) => sum + b.annual_transaction_value, 0);
  const topBuyers = [...buyers]
    .sort((a, b) => b.annual_transaction_value - a.annual_transaction_value)
    .slice(0, 5);

  const handleExportCSV = () => {
    const csvContent =
      "data:text/csv;charset=utf-8," +
      "InvoiceNumber,Buyer,Amount,Terms,DueDate,Status,OverdueDays\n" +
      invoices
        .map(
          (i) =>
            `${i.invoice_number},"${i.buyer_name}",${i.amount},${i.payment_terms},${i.due_date},${i.status},${i.overdue_days}`
        )
        .join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `PayTerms_Receivables_Report_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#d8d0c8]/60 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold tracking-wider uppercase text-[#c2652a]">
              Financial Compliance & Audit
            </span>
            <span className="text-xs text-[#9a9088]">•</span>
            <span className="text-xs text-[#78706a]">Executive Working Capital Audit</span>
          </div>
          <h1 className="font-['EB_Garamond',serif] text-3xl sm:text-4xl font-bold text-[#3a302a] tracking-tight mt-0.5">
            Reports & Receivables Aging
          </h1>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleExportCSV}
            className="px-3.5 py-2 rounded-xl border border-[#d8d0c8] bg-white hover:bg-[#f6f0e8] text-xs font-bold text-[#3a302a] transition-colors flex items-center gap-1.5 shadow-2xs"
          >
            <span className="material-symbols-outlined text-[16px]">file_download</span>
            <span>Export CSV</span>
          </button>
          <button
            onClick={() => window.print()}
            className="px-3.5 py-2 rounded-xl bg-[#c2652a] text-white text-xs font-bold shadow-sm hover:bg-[#a8521d] transition-all flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-[16px]">print</span>
            <span>Print Report</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 p-1 bg-white rounded-2xl border border-[#d8d0c8] shadow-2xs w-fit text-xs">
        {[
          { id: "aging", label: "Receivables Aging Schedule" },
          { id: "concentration", label: "Buyer Concentration Risk" },
          { id: "terms", label: "Terms Optimization History" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setReportType(tab.id as any)}
            className={`px-4 py-2 rounded-xl font-bold transition-all ${
              reportType === tab.id
                ? "bg-[#c2652a] text-white shadow-2xs"
                : "text-[#605850] hover:text-[#3a302a]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab 1: Aging Schedule */}
      {reportType === "aging" && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div className="p-4 rounded-2xl bg-white border border-[#d8d0c8]/70 shadow-xs">
              <span className="text-[10px] uppercase font-bold text-emerald-800">Current (Not Due)</span>
              <div className="font-['EB_Garamond',serif] text-xl font-bold text-[#3a302a] mt-1">
                ${aging.current.toLocaleString()}
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-[#d8d0c8]/70 shadow-xs">
              <span className="text-[10px] uppercase font-bold text-amber-800">1 - 30 Days Overdue</span>
              <div className="font-['EB_Garamond',serif] text-xl font-bold text-amber-900 mt-1">
                ${aging.days_1_30.toLocaleString()}
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-[#d8d0c8]/70 shadow-xs">
              <span className="text-[10px] uppercase font-bold text-red-700">31 - 60 Days Overdue</span>
              <div className="font-['EB_Garamond',serif] text-xl font-bold text-red-800 mt-1">
                ${aging.days_31_60.toLocaleString()}
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-[#d8d0c8]/70 shadow-xs">
              <span className="text-[10px] uppercase font-bold text-red-800">61 - 90 Days Overdue</span>
              <div className="font-['EB_Garamond',serif] text-xl font-bold text-red-900 mt-1">
                ${aging.days_61_90.toLocaleString()}
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-[#d8d0c8]/70 shadow-xs col-span-2 sm:col-span-1">
              <span className="text-[10px] uppercase font-bold text-red-950">90+ Days (Severe)</span>
              <div className="font-['EB_Garamond',serif] text-xl font-bold text-red-950 mt-1">
                ${aging.days_over_90.toLocaleString()}
              </div>
            </div>
          </div>

          {/* Aging Bar Visualization */}
          <div className="p-6 rounded-3xl bg-white border border-[#d8d0c8]/70 shadow-xs space-y-4">
            <h3 className="font-['EB_Garamond',serif] text-xl font-bold text-[#3a302a]">
              Aging Distribution Visualizer
            </h3>
            <div className="h-6 w-full rounded-xl overflow-hidden flex shadow-inner">
              <div
                style={{ width: `${(aging.current / (totalReceivables || 1)) * 100}%` }}
                className="bg-emerald-600"
                title={`Current: $${aging.current.toLocaleString()}`}
              />
              <div
                style={{ width: `${(aging.days_1_30 / (totalReceivables || 1)) * 100}%` }}
                className="bg-amber-500"
                title={`1-30d: $${aging.days_1_30.toLocaleString()}`}
              />
              <div
                style={{ width: `${(aging.days_31_60 / (totalReceivables || 1)) * 100}%` }}
                className="bg-red-500"
                title={`31-60d: $${aging.days_31_60.toLocaleString()}`}
              />
              <div
                style={{ width: `${(aging.days_61_90 / (totalReceivables || 1)) * 100}%` }}
                className="bg-red-800"
                title={`61-90d: $${aging.days_61_90.toLocaleString()}`}
              />
            </div>
            <div className="flex flex-wrap items-center justify-between text-[11px] text-[#78706a]">
              <span>Total Active Exposure: ${totalReceivables.toLocaleString()}</span>
              <span>DSO Benchmark: 42 Days</span>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Concentration Risk */}
      {reportType === "concentration" && (
        <div className="p-6 rounded-3xl bg-white border border-[#d8d0c8]/70 shadow-xs space-y-4">
          <h3 className="font-['EB_Garamond',serif] text-2xl font-bold text-[#3a302a]">
            Top 5 Buyer Concentration Schedule
          </h3>
          <p className="text-xs text-[#605850]">
            Accounts representing significant portions of total annual commercial volume.
          </p>

          <div className="space-y-3 pt-2">
            {topBuyers.map((b) => {
              const share = ((b.annual_transaction_value / (totalVolume || 1)) * 100).toFixed(1);
              return (
                <div key={b.id} className="space-y-1">
                  <div className="flex justify-between text-xs font-bold text-[#3a302a]">
                    <span>{b.name} ({b.industry})</span>
                    <span>${b.annual_transaction_value.toLocaleString()} ({share}%)</span>
                  </div>
                  <div className="h-3 w-full bg-[#faf5ee] rounded-full overflow-hidden border border-[#d8d0c8]/50">
                    <div
                      style={{ width: `${share}%` }}
                      className="h-full bg-gradient-to-r from-[#c2652a] to-[#e08850] rounded-full"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab 3: Terms Improvement History */}
      {reportType === "terms" && (
        <div className="p-6 rounded-3xl bg-white border border-[#d8d0c8]/70 shadow-xs space-y-4">
          <h3 className="font-['EB_Garamond',serif] text-2xl font-bold text-[#3a302a]">
            Completed Contract Renegotiations
          </h3>
          <p className="text-xs text-[#605850]">
            Log of enterprise agreements successfully shifted to optimized terms.
          </p>

          <div className="divide-y divide-[#ece6dc] text-xs">
            <div className="py-3 flex items-center justify-between">
              <div>
                <strong className="text-[#3a302a]">Acme Corp Procurement</strong>
                <div className="text-[#78706a] text-[11px]">Shifted from Net 60 to Net 15 (2/10 Net 30)</div>
              </div>
              <span className="text-emerald-700 font-bold">+18d Working Capital Gain</span>
            </div>
            <div className="py-3 flex items-center justify-between">
              <div>
                <strong className="text-[#3a302a]">Lumina Health Systems</strong>
                <div className="text-[#78706a] text-[11px]">Enforced 30% Advance on all purchase orders &gt; $50k</div>
              </div>
              <span className="text-emerald-700 font-bold">+$145k Pre-funding Unlocked</span>
            </div>
            <div className="py-3 flex items-center justify-between">
              <div>
                <strong className="text-[#3a302a]">Horizon Defense Systems</strong>
                <div className="text-[#78706a] text-[11px]">Milestone billing structure established for 2025 renewals</div>
              </div>
              <span className="text-emerald-700 font-bold">Zero Late Payments Recorded</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
