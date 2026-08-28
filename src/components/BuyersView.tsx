import React, { useState } from "react";
import { Search, Plus, ArrowRight, Sparkles, AlertCircle, Building2, CheckCircle } from "lucide-react";
import { Buyer } from "../types";
import { api } from "../api";
import { PrimaryButton, SecondaryButton, StatusBadge, Modal, FormField } from "./ui/DesignSystem";

interface BuyersViewProps {
  buyers: Buyer[];
  onSelectBuyer: (buyer: Buyer) => void;
  onAnalyzeBuyer: (buyer: Buyer) => void;
  onStartNegotiation: (buyer: Buyer) => void;
  onRefreshBuyers: () => void;
  onOpenConnectModal?: () => void;
}

export const BuyersView: React.FC<BuyersViewProps> = ({
  buyers = [],
  onSelectBuyer,
  onAnalyzeBuyer,
  onStartNegotiation,
  onRefreshBuyers,
  onOpenConnectModal,
}) => {
  const [search, setSearch] = useState("");
  const [filterTab, setFilterTab] = useState<"all" | "attention" | "healthy">("all");
  const [showAddModal, setShowAddModal] = useState(false);

  // New buyer form state
  const [newName, setNewName] = useState("");
  const [newTerms, setNewTerms] = useState("Net 60");
  const [newValue, setNewValue] = useState("840000");
  const [newAvgDays, setNewAvgDays] = useState("68");
  const [newRisk, setNewRisk] = useState<"low" | "medium" | "high">("high");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const safeBuyers = Array.isArray(buyers) ? buyers : [];

  const filtered = safeBuyers.filter((b) => {
    const matchSearch =
      b.name.toLowerCase().includes(search.toLowerCase()) ||
      (b.company_name && b.company_name.toLowerCase().includes(search.toLowerCase())) ||
      (b.current_payment_terms && b.current_payment_terms.toLowerCase().includes(search.toLowerCase()));

    if (filterTab === "attention") {
      return matchSearch && (b.risk_level === "high" || b.average_payment_days > 45);
    }
    if (filterTab === "healthy") {
      return matchSearch && (b.risk_level === "low" || b.average_payment_days <= 35);
    }
    return matchSearch;
  });

  const getInitials = (name: string) => {
    const parts = name.trim().split(" ");
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  const formatCurrencyINR = (amount: number) => {
    if (amount >= 100000) {
      return `₹${(amount / 100000).toFixed(1)}L`;
    }
    return `₹${amount.toLocaleString()}`;
  };

  const handleCreateBuyer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) {
      setFormError("Buyer name is required");
      return;
    }
    setSaving(true);
    setFormError("");
    try {
      await api.createBuyer({
        name: newName.trim(),
        company_name: newName.trim(),
        industry: "Manufacturing & Enterprise",
        annual_transaction_value: Number(newValue) || 500000,
        current_payment_terms: newTerms,
        average_payment_days: Number(newAvgDays) || 45,
        risk_level: newRisk,
        contact_name: "Procurement Lead",
        contact_email: "accounts@buyer.com",
      });
      setShowAddModal(false);
      setNewName("");
      onRefreshBuyers();
    } catch (err: any) {
      setFormError(err.message || "Failed to create buyer");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1a1c1a] tracking-tight">
            Your Buyers
          </h1>
          <p className="text-xs sm:text-sm text-[#6B665F] mt-1">
            See who pays on time — and who slows down your cash flow.
          </p>
        </div>

        <PrimaryButton
          onClick={() => setShowAddModal(true)}
          icon={Plus}
          className="self-start sm:self-auto"
        >
          Add Buyer
        </PrimaryButton>
      </div>

      {/* Search Bar & Filter Chips */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <label htmlFor="buyer-search" className="sr-only">
            Search buyers
          </label>
          <Search className="w-4 h-4 text-[#6B665F] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id="buyer-search"
            type="text"
            placeholder="Search buyers..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-white border border-[#E5E1D8] text-xs text-[#1a1c1a] placeholder:text-[#6B665F] focus:outline-none focus:border-[#84340e] focus:ring-1 focus:ring-[#84340e] transition-all"
          />
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 self-start sm:self-auto">
          {[
            { id: "all", label: "All" },
            { id: "attention", label: "Needs Attention" },
            { id: "healthy", label: "Healthy" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterTab(tab.id as any)}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                filterTab === tab.id
                  ? "bg-[#1a1c1a] text-white"
                  : "bg-white border border-[#E5E1D8] text-[#6B665F] hover:text-[#1a1c1a] hover:bg-[#f4f3f1]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Buyer Cards List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="p-12 text-center bg-white rounded-2xl border border-[#E5E1D8] space-y-3">
            <Building2 className="w-8 h-8 text-[#6B665F] mx-auto" />
            <h3 className="text-sm font-bold text-[#1a1c1a]">
              {safeBuyers.length === 0 ? "No buyers added yet" : "No buyers found"}
            </h3>
            <p className="text-xs text-[#6B665F]">
              {safeBuyers.length === 0
                ? "Click 'Add Buyer' above to create your first customer and start tracking terms."
                : "Try clearing your search query or filters."}
            </p>
            {safeBuyers.length === 0 && (
              <div className="pt-2">
                <PrimaryButton size="sm" onClick={() => setShowAddModal(true)} icon={Plus}>
                  Add First Buyer
                </PrimaryButton>
              </div>
            )}
          </div>
        ) : (
          filtered.map((buyer) => {
            const initials = getInitials(buyer.name);
            const isAttention = buyer.risk_level === "high" || buyer.average_payment_days > 45;
            const isHealthy = buyer.risk_level === "low" && buyer.average_payment_days <= 35;
            const statusLabel = isAttention ? "Needs Attention" : isHealthy ? "Healthy" : "Monitoring";
            const outstanding = formatCurrencyINR(buyer.annual_transaction_value || 0);

            return (
              <div
                key={buyer.id}
                className={`p-5 rounded-2xl bg-white border transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 hover:shadow-xs ${
                  isAttention
                    ? "border-l-4 border-l-[#84340e] border-[#E5E1D8]"
                    : "border-[#E5E1D8]"
                }`}
              >
                {/* Left: Monogram + Name + Terms & Badge */}
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-[#f4f3f1] border border-[#E5E1D8] flex items-center justify-center font-bold text-sm text-[#1a1c1a] shrink-0">
                    {initials}
                  </div>

                  <div className="space-y-1">
                    <h3 className="text-sm font-bold text-[#1a1c1a]">{buyer.name}</h3>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-[#6B665F]">
                        {buyer.current_payment_terms || "Net 60"} Terms
                      </span>
                      <span className="text-[#dcc1b7]">·</span>
                      <StatusBadge status={statusLabel} />
                    </div>
                  </div>
                </div>

                {/* Right: Metrics + Action */}
                <div className="flex items-center justify-between md:justify-end gap-6 sm:gap-10 pt-2 md:pt-0 border-t md:border-t-0 border-[#E5E1D8]">
                  {/* Outstanding */}
                  <div>
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-[#6B665F]">
                      OUTSTANDING
                    </span>
                    <span
                      className={`text-base font-extrabold ${
                        isAttention ? "text-[#84340e]" : "text-[#1a1c1a]"
                      }`}
                    >
                      {outstanding}
                    </span>
                  </div>

                  {/* Avg Pay Cycle */}
                  <div>
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-[#6B665F]">
                      AVG PAY CYCLE
                    </span>
                    <span className="text-base font-extrabold text-[#1a1c1a]">
                      {buyer.average_payment_days || 60}{" "}
                      <span className="text-xs font-semibold text-[#6B665F]">days</span>
                    </span>
                  </div>

                  {/* Action CTA */}
                  <PrimaryButton
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      onSelectBuyer(buyer);
                      if (onAnalyzeBuyer) onAnalyzeBuyer(buyer);
                    }}
                    icon={ArrowRight}
                    iconPosition="right"
                    className="whitespace-nowrap"
                  >
                    Review Terms
                  </PrimaryButton>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Bottom Integration Banner */}
      <div className="p-8 rounded-3xl bg-white border border-[#E5E1D8] text-center flex flex-col items-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-[#ffdbcf] text-[#84340e] flex items-center justify-center">
          <Sparkles className="w-6 h-6" />
        </div>

        <div className="space-y-1 max-w-lg">
          <h3 className="text-base font-bold text-[#1a1c1a]">Want deeper insights?</h3>
          <p className="text-xs text-[#6B665F] leading-relaxed">
            Connect your accounting software to automatically sync buyer behavior and cash flow predictions.
          </p>
        </div>

        <PrimaryButton
          onClick={() => {
            if (onOpenConnectModal) onOpenConnectModal();
            else alert("Accounting Integration Sync: Quickbooks, Tally, Zoho & Xero are connected in Live Mode.");
          }}
          className="px-5 py-2.5"
        >
          Connect Integration
        </PrimaryButton>
      </div>

      {/* Add Buyer Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Add New Buyer"
        description="Register a new enterprise customer to analyze payment terms and track receivables."
      >
        <form onSubmit={handleCreateBuyer} className="space-y-4 pt-2">
          {formError && (
            <div className="p-2.5 rounded-lg bg-[#ffeceb] text-[#B53D3D] text-xs font-semibold">
              {formError}
            </div>
          )}

          <FormField id="new-buyer-name" label="Company / Buyer Name">
            <input
              id="new-buyer-name"
              type="text"
              required
              placeholder="e.g. Acme Corporation"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-white border border-[#E5E1D8] text-xs text-[#1a1c1a] focus:outline-none focus:border-[#84340e]"
            />
          </FormField>

          <div className="grid grid-cols-2 gap-3">
            <FormField id="new-buyer-terms" label="Current Terms">
              <select
                id="new-buyer-terms"
                value={newTerms}
                onChange={(e) => setNewTerms(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-white border border-[#E5E1D8] text-xs text-[#1a1c1a] focus:outline-none focus:border-[#84340e]"
              >
                <option value="Net 30">Net 30</option>
                <option value="Net 45">Net 45</option>
                <option value="Net 60">Net 60</option>
                <option value="Net 90">Net 90</option>
                <option value="Due on Receipt">Due on Receipt</option>
              </select>
            </FormField>

            <FormField id="new-buyer-days" label="Avg Payment Days">
              <input
                id="new-buyer-days"
                type="number"
                min="1"
                max="180"
                value={newAvgDays}
                onChange={(e) => setNewAvgDays(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-white border border-[#E5E1D8] text-xs text-[#1a1c1a] focus:outline-none focus:border-[#84340e]"
              />
            </FormField>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <FormField id="new-buyer-exposure" label="Outstanding Amount (₹)">
              <input
                id="new-buyer-exposure"
                type="number"
                min="0"
                step="10000"
                value={newValue}
                onChange={(e) => setNewValue(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-white border border-[#E5E1D8] text-xs text-[#1a1c1a] focus:outline-none focus:border-[#84340e]"
              />
            </FormField>

            <FormField id="new-buyer-risk" label="Risk Classification">
              <select
                id="new-buyer-risk"
                value={newRisk}
                onChange={(e) => setNewRisk(e.target.value as any)}
                className="w-full px-3 py-2 rounded-lg bg-white border border-[#E5E1D8] text-xs text-[#1a1c1a] focus:outline-none focus:border-[#84340e]"
              >
                <option value="low">Low Risk</option>
                <option value="medium">Medium Risk</option>
                <option value="high">High Risk</option>
              </select>
            </FormField>
          </div>

          <div className="flex items-center justify-end gap-2 pt-4 border-t border-[#E5E1D8]">
            <SecondaryButton
              type="button"
              onClick={() => setShowAddModal(false)}
            >
              Cancel
            </SecondaryButton>
            <PrimaryButton
              type="submit"
              isLoading={saving}
            >
              Save Buyer
            </PrimaryButton>
          </div>
        </form>
      </Modal>
    </div>
  );
};
