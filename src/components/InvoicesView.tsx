import React, { useState } from "react";
import {
  Search,
  Plus,
  Upload,
  CheckCircle,
  FileText,
  Clock,
  AlertCircle,
  Download,
  Check
} from "lucide-react";
import { Invoice, Buyer } from "../types";
import { api } from "../api";
import {
  PrimaryButton,
  SecondaryButton,
  StatusBadge,
  Modal,
  FormField,
  MetricCard
} from "./ui/DesignSystem";

interface InvoicesViewProps {
  invoices: Invoice[];
  buyers: Buyer[];
  onMarkInvoicePaid: (invoiceId: string) => void;
  onStartNegotiation?: (buyer: Buyer) => void;
  onOpenImportModal: () => void;
  onRefreshInvoices: () => void;
}

export const InvoicesView: React.FC<InvoicesViewProps> = ({
  invoices = [],
  buyers = [],
  onMarkInvoicePaid,
  onOpenImportModal,
  onRefreshInvoices,
}) => {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [processingPaidId, setProcessingPaidId] = useState<string | null>(null);
  const [paidToast, setPaidToast] = useState<string | null>(null);

  // New Invoice Form
  const [selectedBuyerId, setSelectedBuyerId] = useState(buyers[0]?.id || "");
  const [invoiceNumber, setInvoiceNumber] = useState(
    `INV-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`
  );
  const [amount, setAmount] = useState(350000);
  const [issueDate, setIssueDate] = useState(new Date().toISOString().split("T")[0]);
  const [dueDate, setDueDate] = useState(
    new Date(Date.now() + 30 * 86400000).toISOString().split("T")[0]
  );
  const [paymentTerms, setPaymentTerms] = useState("Net 30");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const safeInvoices = Array.isArray(invoices) ? invoices : [];
  const safeBuyers = Array.isArray(buyers) ? buyers : [];

  const filteredInvoices = safeInvoices.filter((i) => {
    const matchSearch =
      i.invoice_number.toLowerCase().includes(search.toLowerCase()) ||
      (i.buyer_name && i.buyer_name.toLowerCase().includes(search.toLowerCase()));
    const matchStatus =
      statusFilter === "All" || i.status.toLowerCase() === statusFilter.toLowerCase();
    return matchSearch && matchStatus;
  });

  const totalOutstanding = safeInvoices
    .filter((i) => i.status !== "Paid" && i.status !== "Draft")
    .reduce((sum, i) => sum + (i.amount || 0), 0);

  const totalOverdue = safeInvoices
    .filter((i) => i.status === "Overdue")
    .reduce((sum, i) => sum + (i.amount || 0), 0);

  const formatCurrencyINR = (val: number) => {
    if (!val || val === 0) return "₹0";
    if (val >= 100000) return `₹${(val / 100000).toFixed(1)}L`;
    return `₹${val.toLocaleString()}`;
  };

  const handleMarkPaid = async (inv: Invoice) => {
    setProcessingPaidId(inv.id);
    try {
      await onMarkInvoicePaid(inv.id);
      setPaidToast(`✓ Invoice ${inv.invoice_number} marked as Paid.`);
      setTimeout(() => setPaidToast(null), 3500);
    } finally {
      setProcessingPaidId(null);
    }
  };

  const handleCreateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBuyerId) {
      setFormError("Please select a buyer");
      return;
    }
    setSaving(true);
    setFormError("");
    try {
      await api.createInvoice({
        buyer_id: selectedBuyerId,
        invoice_number: invoiceNumber,
        amount: Number(amount),
        issue_date: issueDate,
        due_date: dueDate,
        payment_terms: paymentTerms,
      });
      setShowCreateModal(false);
      onRefreshInvoices();
    } catch (err: any) {
      setFormError(err.message || "Failed to create invoice");
    } finally {
      setSaving(false);
    }
  };

  const handleExportCSV = () => {
    const headers = "Invoice Number,Buyer Name,Amount,Issue Date,Due Date,Status,Payment Terms\n";
    const rows = safeInvoices
      .map(
        (i) =>
          `"${i.invoice_number}","${i.buyer_name}",${i.amount},"${i.issue_date}","${i.due_date}","${i.status}","${i.payment_terms}"`
      )
      .join("\n");
    const blob = new Blob([headers + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `invoices_export_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-16">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1a1c1a] tracking-tight">
            Invoices
          </h1>
          <p className="text-xs sm:text-sm text-[#6B665F] mt-1">
            Manage incoming settlements, track overdue payments, and log collections.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <SecondaryButton
            size="sm"
            onClick={onOpenImportModal}
            icon={Upload}
          >
            Import CSV
          </SecondaryButton>

          <PrimaryButton
            size="sm"
            onClick={() => setShowCreateModal(true)}
            icon={Plus}
          >
            Create Invoice
          </PrimaryButton>
        </div>
      </div>

      {paidToast && (
        <div className="p-3.5 rounded-xl bg-[#edf7ee] border border-[#c7e9ce] text-[#2d5738] text-xs font-bold flex items-center gap-2 animate-in fade-in duration-150">
          <CheckCircle className="w-4 h-4" />
          <span>{paidToast}</span>
        </div>
      )}

      {/* Top 3 Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-6 rounded-2xl bg-white border border-[#E5E1D8] space-y-1">
          <span className="text-xs font-bold tracking-wider uppercase text-[#6B665F]">
            Total Outstanding
          </span>
          <div className="text-3xl sm:text-4xl font-extrabold text-[#1a1c1a]">
            {formatCurrencyINR(totalOutstanding)}
          </div>
          <p className="text-xs text-[#6B665F] pt-1">Across active client accounts</p>
        </div>

        <div className="p-6 rounded-2xl bg-white border border-[#E5E1D8] space-y-1">
          <span className="text-xs font-bold tracking-wider uppercase text-[#6B665F]">
            Total Overdue
          </span>
          <div className="text-3xl sm:text-4xl font-extrabold text-[#B53D3D]">
            {formatCurrencyINR(totalOverdue)}
          </div>
          <p className="text-xs text-[#B53D3D] font-semibold pt-1">
            Requires immediate follow-up
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-white border border-[#E5E1D8] space-y-1">
          <span className="text-xs font-bold tracking-wider uppercase text-[#6B665F]">
            Total Invoices
          </span>
          <div className="text-3xl sm:text-4xl font-extrabold text-[#1a1c1a]">
            {safeInvoices.length}
          </div>
          <p className="text-xs text-[#2d5738] font-semibold pt-1">
            {safeInvoices.filter((i) => i.status === "Paid").length} settled successfully
          </p>
        </div>
      </div>

      {/* Search & Filter Tabs */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <label htmlFor="invoice-search" className="sr-only">
            Search invoices
          </label>
          <Search className="w-4 h-4 text-[#6B665F] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id="invoice-search"
            type="text"
            placeholder="Search by invoice number or buyer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-white border border-[#E5E1D8] text-xs text-[#1a1c1a] placeholder:text-[#6B665F] focus:outline-none focus:border-[#84340e]"
          />
        </div>

        {/* Filter Pills + Export */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div className="flex items-center gap-1">
            {["All", "Pending", "Overdue", "Paid"].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  statusFilter.toLowerCase() === st.toLowerCase()
                    ? "bg-[#1a1c1a] text-white"
                    : "bg-white border border-[#E5E1D8] text-[#6B665F] hover:text-[#1a1c1a] hover:bg-[#f4f3f1]"
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <button
            onClick={handleExportCSV}
            title="Export CSV"
            className="p-2 rounded-xl bg-white border border-[#E5E1D8] text-[#6B665F] hover:text-[#1a1c1a] hover:bg-[#f4f3f1] transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Invoice Rows List */}
      <div className="space-y-3">
        {filteredInvoices.length === 0 ? (
          <div className="p-12 text-center bg-white rounded-2xl border border-[#E5E1D8] space-y-3">
            <FileText className="w-8 h-8 text-[#6B665F] mx-auto" />
            <h3 className="text-sm font-bold text-[#1a1c1a]">
              {safeInvoices.length === 0 ? "No invoices created yet" : "No invoices match your criteria"}
            </h3>
            <p className="text-xs text-[#6B665F]">
              {safeInvoices.length === 0
                ? "Generate a new invoice or upload a CSV file to begin tracking your receivables."
                : "Try clearing your search or status filter."}
            </p>
            {safeInvoices.length === 0 && (
              <div className="flex items-center justify-center gap-3 pt-2">
                <SecondaryButton size="sm" onClick={onOpenImportModal} icon={Upload}>
                  Upload CSV
                </SecondaryButton>
                <PrimaryButton size="sm" onClick={() => setShowCreateModal(true)} icon={Plus}>
                  Create Invoice
                </PrimaryButton>
              </div>
            )}
          </div>
        ) : (
          filteredInvoices.map((inv) => {
            const isOverdue = inv.status === "Overdue";
            const isPaid = inv.status === "Paid";

            return (
              <div
                key={inv.id}
                className="p-5 rounded-2xl bg-white border border-[#E5E1D8] flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-[#84340e]/40 transition-colors"
              >
                {/* Left: Monogram & Details */}
                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-[#f4f3f1] border border-[#E5E1D8] flex items-center justify-center font-bold text-xs text-[#1a1c1a] shrink-0">
                    {inv.buyer_name ? inv.buyer_name.slice(0, 2).toUpperCase() : "IN"}
                  </div>

                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-[#1a1c1a]">{inv.invoice_number}</span>
                      <StatusBadge status={inv.status} />
                    </div>
                    <p className="text-xs text-[#6B665F] font-medium">{inv.buyer_name}</p>
                  </div>
                </div>

                {/* Middle / Right: Dates, Amount, Action */}
                <div className="flex items-center justify-between md:justify-end gap-6 sm:gap-8 pt-2 md:pt-0 border-t md:border-t-0 border-[#E5E1D8]">
                  {/* Due date */}
                  <div className="text-left md:text-right">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-[#6B665F]">
                      DUE DATE
                    </span>
                    <span className={`text-xs font-semibold ${isOverdue ? "text-[#B53D3D]" : "text-[#1a1c1a]"}`}>
                      {inv.due_date}
                    </span>
                  </div>

                  {/* Amount */}
                  <div className="text-left md:text-right">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-[#6B665F]">
                      AMOUNT
                    </span>
                    <span className="text-base font-extrabold text-[#1a1c1a]">
                      ₹{inv.amount.toLocaleString()}
                    </span>
                  </div>

                  {/* Mark Paid Button */}
                  {!isPaid ? (
                    <SecondaryButton
                      size="sm"
                      onClick={() => handleMarkPaid(inv)}
                      isLoading={processingPaidId === inv.id}
                      icon={Check}
                      className="whitespace-nowrap"
                    >
                      Mark Paid
                    </SecondaryButton>
                  ) : (
                    <div className="flex items-center gap-1 text-xs text-[#2d5738] font-bold px-3 py-1.5 rounded-lg bg-[#edf7ee]">
                      <CheckCircle className="w-3.5 h-3.5" />
                      <span>Settled</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Create Invoice Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Create New Invoice"
        description="Issue an invoice to track receivables and calculate DSO."
      >
        <form onSubmit={handleCreateInvoice} className="space-y-4 pt-2">
          {formError && (
            <div className="p-2.5 rounded-lg bg-[#ffeceb] text-[#B53D3D] text-xs font-semibold">
              {formError}
            </div>
          )}

          <FormField id="inv-buyer" label="Customer / Buyer">
            <select
              id="inv-buyer"
              value={selectedBuyerId}
              onChange={(e) => setSelectedBuyerId(e.target.value)}
              required
              className="w-full px-3 py-2 rounded-lg bg-white border border-[#E5E1D8] text-xs text-[#1a1c1a] focus:outline-none focus:border-[#84340e]"
            >
              {safeBuyers.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name} ({b.current_payment_terms})
                </option>
              ))}
            </select>
          </FormField>

          <div className="grid grid-cols-2 gap-3">
            <FormField id="inv-num" label="Invoice Number">
              <input
                id="inv-num"
                type="text"
                required
                value={invoiceNumber}
                onChange={(e) => setInvoiceNumber(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-white border border-[#E5E1D8] text-xs text-[#1a1c1a] focus:outline-none focus:border-[#84340e]"
              />
            </FormField>

            <FormField id="inv-amt" label="Amount (₹)">
              <input
                id="inv-amt"
                type="number"
                required
                min="100"
                step="1000"
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg bg-white border border-[#E5E1D8] text-xs text-[#1a1c1a] focus:outline-none focus:border-[#84340e]"
              />
            </FormField>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <FormField id="inv-issued" label="Issue Date">
              <input
                id="inv-issued"
                type="date"
                required
                value={issueDate}
                onChange={(e) => setIssueDate(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-white border border-[#E5E1D8] text-xs text-[#1a1c1a] focus:outline-none focus:border-[#84340e]"
              />
            </FormField>

            <FormField id="inv-due" label="Due Date">
              <input
                id="inv-due"
                type="date"
                required
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-white border border-[#E5E1D8] text-xs text-[#1a1c1a] focus:outline-none focus:border-[#84340e]"
              />
            </FormField>
          </div>

          <div className="flex items-center justify-end gap-2 pt-4 border-t border-[#E5E1D8]">
            <SecondaryButton
              type="button"
              onClick={() => setShowCreateModal(false)}
            >
              Cancel
            </SecondaryButton>
            <PrimaryButton
              type="submit"
              isLoading={saving}
            >
              Create Invoice
            </PrimaryButton>
          </div>
        </form>
      </Modal>
    </div>
  );
};
