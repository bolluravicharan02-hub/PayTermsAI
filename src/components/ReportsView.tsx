import React, { useState } from "react";
import {
  Download,
  Printer,
  Calendar,
  AlertTriangle,
  Users,
  CheckCircle,
  FileText
} from "lucide-react";
import { Invoice, Buyer } from "../types";
import { PrimaryButton, SecondaryButton, MetricCard, StatusBadge } from "./ui/DesignSystem";

interface ReportsViewProps {
  invoices: Invoice[];
  buyers: Buyer[];
}

export const ReportsView: React.FC<ReportsViewProps> = ({ invoices = [], buyers = [] }) => {
  const [reportType, setReportType] = useState<"aging" | "concentration" | "terms">("aging");

  const safeInvoices = Array.isArray(invoices) ? invoices : [];
  const safeBuyers = Array.isArray(buyers) ? buyers : [];

  // Calculations for Aging
  const activeInvoices = safeInvoices.filter((i) => i.status !== "Paid" && i.status !== "Draft");
  const aging = {
    current: activeInvoices
      .filter((i) => i.status !== "Overdue")
      .reduce((s, i) => s + (i.amount || 0), 0),
    days_1_30: activeInvoices
      .filter((i) => i.status === "Overdue" && (i.overdue_days || 0) <= 30)
      .reduce((s, i) => s + (i.amount || 0), 0),
    days_31_60: activeInvoices
      .filter((i) => i.status === "Overdue" && (i.overdue_days || 0) > 30 && (i.overdue_days || 0) <= 60)
      .reduce((s, i) => s + (i.amount || 0), 0),
    days_61_90: activeInvoices
      .filter((i) => i.status === "Overdue" && (i.overdue_days || 0) > 60 && (i.overdue_days || 0) <= 90)
      .reduce((s, i) => s + (i.amount || 0), 0),
    days_over_90: activeInvoices
      .filter((i) => i.status === "Overdue" && (i.overdue_days || 0) > 90)
      .reduce((s, i) => s + (i.amount || 0), 0),
  };

  const totalReceivables = Object.values(aging).reduce((a, b) => a + b, 0);

  const formatCurrencyINR = (amount: number) => {
    if (!amount || amount === 0) return "₹0";
    if (amount >= 100000) {
      return `₹${(amount / 100000).toFixed(1)}L`;
    }
    return `₹${amount.toLocaleString("en-IN")}`;
  };

  const handleExportCSV = () => {
    const csvContent =
      "data:text/csv;charset=utf-8," +
      "InvoiceNumber,Buyer,Amount,Terms,DueDate,Status,OverdueDays\n" +
      safeInvoices
        .map(
          (i) =>
            `${i.invoice_number},"${i.buyer_name}",${i.amount},${i.payment_terms},${i.due_date},${i.status},${i.overdue_days || 0}`
        )
        .join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Receivables_Report_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1a1c1a] tracking-tight">
            Financial Reports & Aging
          </h1>
          <p className="text-xs sm:text-sm text-[#6B665F] mt-1">
            Accounts receivable aging schedules, buyer concentration metrics, and audit exports.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <SecondaryButton size="sm" onClick={handleExportCSV} icon={Download}>
            Export CSV
          </SecondaryButton>
          <PrimaryButton size="sm" onClick={() => window.print()} icon={Printer}>
            Print Report
          </PrimaryButton>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1.5 border-b border-[#E5E1D8] pb-2 overflow-x-auto">
        {[
          { id: "aging", label: "Receivables Aging Schedule" },
          { id: "concentration", label: "Buyer Concentration Risk" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setReportType(tab.id as any)}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              reportType === tab.id
                ? "bg-[#1a1c1a] text-white"
                : "text-[#6B665F] hover:text-[#1a1c1a] hover:bg-[#faf9f6]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {reportType === "aging" ? (
        <div className="space-y-6">
          {/* 5 Aging Metric Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div className="p-4 rounded-xl bg-white border border-[#E5E1D8] space-y-1">
              <span className="text-[10px] font-bold uppercase text-[#6B665F]">Current (Not Due)</span>
              <div className="text-lg font-extrabold text-[#1a1c1a]">
                {formatCurrencyINR(aging.current)}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-white border border-[#E5E1D8] space-y-1">
              <span className="text-[10px] font-bold uppercase text-[#6B665F]">1 - 30 Days</span>
              <div className="text-lg font-extrabold text-[#1a1c1a]">
                {formatCurrencyINR(aging.days_1_30)}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-white border border-[#E5E1D8] space-y-1">
              <span className="text-[10px] font-bold uppercase text-[#6B665F]">31 - 60 Days</span>
              <div className="text-lg font-extrabold text-[#84340e]">
                {formatCurrencyINR(aging.days_31_60)}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-white border border-[#E5E1D8] space-y-1">
              <span className="text-[10px] font-bold uppercase text-[#6B665F]">61 - 90 Days</span>
              <div className="text-lg font-extrabold text-[#B53D3D]">
                {formatCurrencyINR(aging.days_61_90)}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-white border border-[#E5E1D8] space-y-1">
              <span className="text-[10px] font-bold uppercase text-[#6B665F]">90+ Days (Critical)</span>
              <div className="text-lg font-extrabold text-[#B53D3D]">
                {formatCurrencyINR(aging.days_over_90)}
              </div>
            </div>
          </div>

          {/* Aging Invoices Table */}
          <div className="bg-white rounded-2xl border border-[#E5E1D8] overflow-hidden">
            <div className="p-4 border-b border-[#E5E1D8] flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#1a1c1a]">Outstanding Invoices by Age</h3>
              <span className="text-xs text-[#6B665F]">
                Total Active: {formatCurrencyINR(totalReceivables)}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-[#faf9f6] text-[#6B665F] border-b border-[#E5E1D8] font-bold">
                    <th className="py-3 px-4">Invoice #</th>
                    <th className="py-3 px-4">Buyer</th>
                    <th className="py-3 px-4 text-right">Amount</th>
                    <th className="py-3 px-4">Terms</th>
                    <th className="py-3 px-4">Due Date</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Overdue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E1D8]">
                  {activeInvoices.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-[#6B665F]">
                        No outstanding invoices.
                      </td>
                    </tr>
                  ) : (
                    activeInvoices.map((inv) => (
                      <tr key={inv.id} className="hover:bg-[#faf9f6]/60">
                        <td className="py-3.5 px-4 font-mono font-bold text-[#1a1c1a]">
                          {inv.invoice_number}
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-[#1a1c1a]">
                          {inv.buyer_name}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono font-bold text-[#1a1c1a]">
                          ₹{(inv.amount || 0).toLocaleString("en-IN")}
                        </td>
                        <td className="py-3.5 px-4 text-[#6B665F]">{inv.payment_terms}</td>
                        <td className="py-3.5 px-4 font-mono text-[#6B665F]">{inv.due_date}</td>
                        <td className="py-3.5 px-4">
                          <StatusBadge status={inv.status} />
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono font-bold">
                          {inv.overdue_days && inv.overdue_days > 0 ? (
                            <span className="text-[#B53D3D]">+{inv.overdue_days}d</span>
                          ) : (
                            <span className="text-[#6B665F]">On Schedule</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        /* Buyer Concentration View */
        <div className="bg-white rounded-2xl border border-[#E5E1D8] overflow-hidden">
          <div className="p-4 border-b border-[#E5E1D8]">
            <h3 className="text-sm font-bold text-[#1a1c1a]">Counterparty Revenue Distribution</h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-[#faf9f6] text-[#6B665F] border-b border-[#E5E1D8] font-bold">
                  <th className="py-3 px-4">Buyer Account</th>
                  <th className="py-3 px-4">Terms</th>
                  <th className="py-3 px-4 text-right">Annual Value</th>
                  <th className="py-3 px-4 text-right">Avg Payment Days</th>
                  <th className="py-3 px-4">Risk Level</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E1D8]">
                {safeBuyers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-[#6B665F]">
                      No buyer accounts registered yet.
                    </td>
                  </tr>
                ) : (
                  safeBuyers.map((b) => (
                    <tr key={b.id} className="hover:bg-[#faf9f6]/60">
                      <td className="py-3.5 px-4 font-bold text-[#1a1c1a]">{b.name}</td>
                      <td className="py-3.5 px-4 text-[#6B665F]">{b.current_payment_terms}</td>
                      <td className="py-3.5 px-4 text-right font-mono font-bold text-[#1a1c1a]">
                        ₹{((b.annual_transaction_value || 0) / 100000).toFixed(1)}L
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-[#6B665F]">
                        {b.average_payment_days || 0} days
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusBadge status={b.risk_level || "low"} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
