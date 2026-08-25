import React, { useState } from "react";
import { Invoice, Buyer } from "../types";
import { api } from "../api";

interface InvoicesViewProps {
  invoices: Invoice[];
  buyers: Buyer[];
  onMarkInvoicePaid: (invoiceId: string) => void;
  onStartNegotiation: (buyer: Buyer) => void;
  onOpenImportModal: () => void;
  onRefreshInvoices: () => void;
}

export const InvoicesView: React.FC<InvoicesViewProps> = ({
  invoices,
  buyers,
  onMarkInvoicePaid,
  onStartNegotiation,
  onOpenImportModal,
  onRefreshInvoices,
}) => {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showCreateModal, setShowCreateModal] = useState(false);

  // New Invoice Form
  const [selectedBuyerId, setSelectedBuyerId] = useState(buyers[0]?.id || "");
  const [invoiceNumber, setInvoiceNumber] = useState(`INV-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`);
  const [amount, setAmount] = useState(35000);
  const [issueDate, setIssueDate] = useState(new Date().toISOString().split("T")[0]);
  const [dueDate, setDueDate] = useState(new Date(Date.now() + 30 * 86400000).toISOString().split("T")[0]);
  const [paymentTerms, setPaymentTerms] = useState("Net 30");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const filteredInvoices = invoices.filter((i) => {
    const matchSearch =
      i.invoice_number.toLowerCase().includes(search.toLowerCase()) ||
      i.buyer_name.toLowerCase().includes(search.toLowerCase()) ||
      i.notes.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "All" || i.status.toLowerCase() === statusFilter.toLowerCase();
    return matchSearch && matchStatus;
  });

  const totalOutstanding = invoices
    .filter((i) => i.status !== "Paid" && i.status !== "Draft")
    .reduce((sum, i) => sum + i.amount, 0);

  const totalOverdue = invoices
    .filter((i) => i.status === "Overdue")
    .reduce((sum, i) => sum + i.amount, 0);

  const handleCreateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.createInvoice({
        buyer_id: selectedBuyerId,
        invoice_number: invoiceNumber,
        amount: Number(amount),
        issue_date: issueDate,
        due_date: dueDate,
        payment_terms: paymentTerms,
        notes,
      });
      setShowCreateModal(false);
      onRefreshInvoices();
    } catch (err) {
      console.error("Failed to create invoice:", err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#d8d0c8]/60 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold tracking-wider uppercase text-[#c2652a]">
              Receivables Hub
            </span>
            <span className="text-xs text-[#9a9088]">•</span>
            <span className="text-xs text-[#78706a]">{invoices.length} Total Invoices</span>
          </div>
          <h1 className="font-['EB_Garamond',serif] text-3xl sm:text-4xl font-bold text-[#3a302a] tracking-tight mt-0.5">
            Invoices & Receivables
          </h1>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={onOpenImportModal}
            className="px-3.5 py-2 rounded-xl border border-[#d8d0c8] bg-white hover:bg-[#f6f0e8] text-xs font-bold text-[#3a302a] transition-colors flex items-center gap-1.5 shadow-2xs"
          >
            <span className="material-symbols-outlined text-[16px]">upload_file</span>
            <span>Import CSV / ERP</span>
          </button>

          <button
            onClick={() => setShowCreateModal(true)}
            className="px-4 py-2 rounded-xl bg-[#c2652a] text-white text-xs font-bold shadow-sm shadow-[#c2652a]/20 hover:bg-[#a8521d] transition-all flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-[16px]">add</span>
            <span>Create Invoice</span>
          </button>
        </div>
      </div>

      {/* Overview Stat Badges */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-white border border-[#d8d0c8]/70 shadow-xs">
          <span className="text-[10px] uppercase font-bold text-[#78706a]">Total Active Receivables</span>
          <div className="font-['EB_Garamond',serif] text-2xl font-bold text-[#3a302a] mt-1">
            ${totalOutstanding.toLocaleString()}
          </div>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-[#d8d0c8]/70 shadow-xs">
          <span className="text-[10px] uppercase font-bold text-[#8c3c3c]">Total Overdue Balance</span>
          <div className="font-['EB_Garamond',serif] text-2xl font-bold text-[#8c3c3c] mt-1">
            ${totalOverdue.toLocaleString()}
          </div>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-[#d8d0c8]/70 shadow-xs">
          <span className="text-[10px] uppercase font-bold text-emerald-700">Settled This Quarter</span>
          <div className="font-['EB_Garamond',serif] text-2xl font-bold text-emerald-800 mt-1">
            ${invoices.filter((i) => i.status === "Paid").reduce((s, i) => s + i.amount, 0).toLocaleString()}
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl bg-white border border-[#d8d0c8]/70 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="relative w-full md:w-80">
          <input
            type="text"
            placeholder="Search invoice number, buyer, notes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-[#faf5ee] border border-[#d8d0c8] text-xs text-[#3a302a] focus:outline-none focus:ring-1 focus:ring-[#c2652a]"
          />
          <span className="material-symbols-outlined absolute left-2.5 top-2.5 text-[18px] text-[#78706a]">
            search
          </span>
        </div>

        {/* Status Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#faf5ee] rounded-xl border border-[#d8d0c8]/60 text-xs w-full md:w-auto">
          {["All", "Pending", "Due Soon", "Overdue", "Paid"].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1 rounded-lg font-semibold transition-colors ${
                statusFilter === st
                  ? "bg-[#c2652a] text-white shadow-2xs"
                  : "text-[#605850] hover:text-[#3a302a]"
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="p-6 rounded-3xl bg-white border border-[#d8d0c8]/70 shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#d8d0c8] text-[#78706a] uppercase text-[10px] tracking-wider">
                <th className="py-3 font-bold">Invoice #</th>
                <th className="py-3 font-bold">Buyer Account</th>
                <th className="py-3 font-bold">Amount</th>
                <th className="py-3 font-bold">Terms</th>
                <th className="py-3 font-bold">Issue Date</th>
                <th className="py-3 font-bold">Due Date</th>
                <th className="py-3 font-bold">Status</th>
                <th className="py-3 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ece6dc]">
              {filteredInvoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-[#faf5ee]/70 transition-colors">
                  <td className="py-3.5 font-mono font-semibold text-[#3a302a]">
                    {inv.invoice_number}
                  </td>
                  <td className="py-3.5 font-medium text-[#3a302a]">
                    <div>{inv.buyer_name}</div>
                    {inv.notes && <div className="text-[10px] text-[#78706a]">{inv.notes}</div>}
                  </td>
                  <td className="py-3.5 font-bold text-sm text-[#3a302a]">
                    ${inv.amount.toLocaleString()}
                  </td>
                  <td className="py-3.5 text-[#605850] font-medium">{inv.payment_terms}</td>
                  <td className="py-3.5 text-[#605850]">{inv.issue_date}</td>
                  <td className="py-3.5 text-[#605850]">{inv.due_date}</td>
                  <td className="py-3.5">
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
                  <td className="py-3.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      {inv.status !== "Paid" ? (
                        <>
                          <button
                            onClick={() => onMarkInvoicePaid(inv.id)}
                            className="px-2.5 py-1 rounded-lg bg-[#f2ece4] hover:bg-[#e6e0d6] text-[#3a302a] text-[11px] font-bold transition-colors"
                            title="Mark Paid"
                          >
                            Mark Paid
                          </button>
                          <button
                            onClick={() => {
                              const b = buyers.find((x) => x.id === inv.buyer_id) || buyers[0];
                              onStartNegotiation(b);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-[#fbe8d8] hover:bg-[#f0a878]/50 text-[#c2652a] text-[11px] font-bold transition-colors"
                            title="Negotiate Terms"
                          >
                            Negotiate
                          </button>
                        </>
                      ) : (
                        <span className="text-emerald-700 text-[11px] font-semibold flex items-center gap-1">
                          <span className="material-symbols-outlined text-[14px]">check</span>
                          Paid on {inv.paid_date}
                        </span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Invoice Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-[#d8d0c8] shadow-2xl max-w-md w-full p-6 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-[#d8d0c8]/60">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-[#fbe8d8] text-[#c2652a] flex items-center justify-center">
                  <span className="material-symbols-outlined text-[16px]">receipt</span>
                </div>
                <h3 className="font-['EB_Garamond',serif] text-xl font-bold text-[#3a302a]">
                  Issue New Invoice
                </h3>
              </div>
              <button onClick={() => setShowCreateModal(false)} className="text-[#78706a]">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <form onSubmit={handleCreateInvoice} className="space-y-3 text-xs">
              <div>
                <label className="text-[11px] font-bold text-[#78706a] uppercase block mb-1">
                  Buyer Account *
                </label>
                <select
                  value={selectedBuyerId}
                  onChange={(e) => {
                    setSelectedBuyerId(e.target.value);
                    const b = buyers.find((x) => x.id === e.target.value);
                    if (b) setPaymentTerms(b.current_payment_terms);
                  }}
                  className="w-full px-3 py-2 rounded-xl bg-[#faf5ee] border border-[#d8d0c8] text-xs font-semibold"
                >
                  {buyers.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name} ({b.current_payment_terms})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-[#78706a] uppercase block mb-1">
                    Invoice Number
                  </label>
                  <input
                    type="text"
                    required
                    value={invoiceNumber}
                    onChange={(e) => setInvoiceNumber(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#faf5ee] border border-[#d8d0c8] text-xs font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-[#78706a] uppercase block mb-1">
                    Amount ($)
                  </label>
                  <input
                    type="number"
                    required
                    value={amount}
                    onChange={(e) => setAmount(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-[#faf5ee] border border-[#d8d0c8] text-xs font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-[#78706a] uppercase block mb-1">
                    Issue Date
                  </label>
                  <input
                    type="date"
                    value={issueDate}
                    onChange={(e) => setIssueDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#faf5ee] border border-[#d8d0c8] text-xs"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-[#78706a] uppercase block mb-1">
                    Due Date
                  </label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#faf5ee] border border-[#d8d0c8] text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-[#78706a] uppercase block mb-1">
                  Payment Terms
                </label>
                <input
                  type="text"
                  value={paymentTerms}
                  onChange={(e) => setPaymentTerms(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#faf5ee] border border-[#d8d0c8] text-xs font-medium"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-[#78706a] uppercase block mb-1">
                  Line Items / Description
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Batch C titanium turbine housings"
                  className="w-full px-3 py-2 rounded-xl bg-[#faf5ee] border border-[#d8d0c8] text-xs"
                />
              </div>

              <div className="flex items-center gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 py-2.5 rounded-xl border border-[#d8d0c8] text-xs font-bold text-[#3a302a]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 py-2.5 rounded-xl bg-[#c2652a] hover:bg-[#a8521d] text-white text-xs font-bold shadow-sm"
                >
                  {saving ? "Saving..." : "Save Invoice"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
