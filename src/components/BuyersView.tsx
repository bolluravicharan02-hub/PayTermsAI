import React, { useState } from "react";
import { Buyer } from "../types";
import { api } from "../api";

interface BuyersViewProps {
  buyers: Buyer[];
  onSelectBuyer: (buyer: Buyer) => void;
  onAnalyzeBuyer: (buyer: Buyer) => void;
  onStartNegotiation: (buyer: Buyer) => void;
  onRefreshBuyers: () => void;
}

export const BuyersView: React.FC<BuyersViewProps> = ({
  buyers,
  onSelectBuyer,
  onAnalyzeBuyer,
  onStartNegotiation,
  onRefreshBuyers,
}) => {
  const [search, setSearch] = useState("");
  const [riskFilter, setRiskFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"value" | "delay" | "risk">("value");
  const [selectedBuyerDetail, setSelectedBuyerDetail] = useState<Buyer | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);

  // New buyer form state
  const [newName, setNewName] = useState("");
  const [newIndustry, setNewIndustry] = useState("Technology & Cloud");
  const [newValue, setNewValue] = useState(250000);
  const [newTerms, setNewTerms] = useState("Net 60");
  const [newAvgDays, setNewAvgDays] = useState(45);
  const [newContact, setNewContact] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [saving, setSaving] = useState(false);

  const filtered = buyers
    .filter((b) => {
      const matchSearch =
        b.name.toLowerCase().includes(search.toLowerCase()) ||
        b.industry.toLowerCase().includes(search.toLowerCase()) ||
        b.contact_name.toLowerCase().includes(search.toLowerCase());
      const matchRisk = riskFilter === "all" || b.risk_level === riskFilter;
      return matchSearch && matchRisk;
    })
    .sort((a, b) => {
      if (sortBy === "value") return b.annual_transaction_value - a.annual_transaction_value;
      if (sortBy === "delay") return b.average_payment_days - a.average_payment_days;
      return a.risk_score - b.risk_score;
    });

  const handleCreateBuyer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setSaving(true);
    try {
      await api.createBuyer({
        name: newName,
        company_name: newName,
        industry: newIndustry,
        annual_transaction_value: newValue,
        current_payment_terms: newTerms,
        average_payment_days: newAvgDays,
        contact_name: newContact || "Procurement Manager",
        contact_email: newEmail || "ap@buyer.com",
      });
      setShowAddModal(false);
      setNewName("");
      onRefreshBuyers();
    } catch (err) {
      console.error("Failed to create buyer:", err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#d8d0c8]/60 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold tracking-wider uppercase text-[#c2652a]">
              Counterparty Registry
            </span>
            <span className="text-xs text-[#9a9088]">•</span>
            <span className="text-xs text-[#78706a]">{buyers.length} Enterprise Buyers Active</span>
          </div>
          <h1 className="font-['EB_Garamond',serif] text-3xl sm:text-4xl font-bold text-[#3a302a] tracking-tight mt-0.5">
            Enterprise Buyers
          </h1>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#c2652a] text-white text-xs font-bold shadow-sm shadow-[#c2652a]/20 hover:bg-[#a8521d] transition-all self-start sm:self-auto"
        >
          <span className="material-symbols-outlined text-[16px]">add_business</span>
          <span>Add New Buyer</span>
        </button>
      </div>

      {/* Filters & Search Bar */}
      <div className="p-4 rounded-2xl bg-white border border-[#d8d0c8]/70 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="relative w-full md:w-80">
          <input
            type="text"
            placeholder="Search by buyer, industry, or contact..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-[#faf5ee] border border-[#d8d0c8] text-xs text-[#3a302a] focus:outline-none focus:ring-1 focus:ring-[#c2652a]"
          />
          <span className="material-symbols-outlined absolute left-2.5 top-2.5 text-[18px] text-[#78706a]">
            search
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto justify-between md:justify-end">
          {/* Risk Tabs */}
          <div className="flex items-center gap-1 p-1 bg-[#faf5ee] rounded-xl border border-[#d8d0c8]/60 text-xs">
            {[
              { id: "all", label: "All" },
              { id: "low", label: "Low Risk" },
              { id: "medium", label: "Medium" },
              { id: "high", label: "High Risk" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setRiskFilter(tab.id)}
                className={`px-3 py-1 rounded-lg font-semibold transition-colors ${
                  riskFilter === tab.id
                    ? "bg-[#c2652a] text-white shadow-2xs"
                    : "text-[#605850] hover:text-[#3a302a]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Sort selector */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="bg-[#faf5ee] border border-[#d8d0c8] rounded-xl px-3 py-1.5 text-xs font-semibold text-[#3a302a] focus:outline-none"
          >
            <option value="value">Sort: Annual Volume</option>
            <option value="delay">Sort: Payment Delay</option>
            <option value="risk">Sort: Risk Rating</option>
          </select>
        </div>
      </div>

      {/* Buyer Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((buyer) => (
          <div
            key={buyer.id}
            className="p-5 rounded-3xl bg-white border border-[#d8d0c8]/80 shadow-xs hover:border-[#c2652a] transition-all flex flex-col justify-between space-y-4 group"
          >
            <div>
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-['EB_Garamond',serif] text-xl font-bold text-[#3a302a] group-hover:text-[#c2652a] transition-colors">
                    {buyer.name}
                  </h3>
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
                  {buyer.risk_level}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 mt-4 p-3 rounded-2xl bg-[#faf5ee] border border-[#d8d0c8]/50 text-xs">
                <div>
                  <span className="text-[10px] text-[#78706a] block">Current Terms</span>
                  <span className="font-bold text-[#3a302a]">{buyer.current_payment_terms}</span>
                </div>
                <div>
                  <span className="text-[10px] text-[#78706a] block">Avg Days</span>
                  <span className={`font-bold ${buyer.average_payment_days > 55 ? "text-red-700" : "text-[#3a302a]"}`}>
                    {buyer.average_payment_days} Days
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-[#78706a] block">Annual Value</span>
                  <span className="font-bold text-[#3a302a]">
                    ${buyer.annual_transaction_value.toLocaleString()}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-[#78706a] block">Late Rate</span>
                  <span className="font-bold text-[#c2652a]">{buyer.late_payment_rate}%</span>
                </div>
              </div>

              <div className="mt-3 flex items-center gap-1.5 text-xs text-[#605850]">
                <span className="material-symbols-outlined text-[14px] text-[#78706a]">contact_mail</span>
                <span className="truncate">{buyer.contact_name} ({buyer.contact_email})</span>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-3 border-t border-[#d8d0c8]/40">
              <button
                onClick={() => onAnalyzeBuyer(buyer)}
                className="flex-1 py-1.5 px-2 rounded-xl border border-[#d8d0c8] bg-white hover:bg-[#f6f0e8] text-xs font-bold text-[#3a302a] transition-colors"
              >
                Analyze Terms
              </button>
              <button
                onClick={() => onStartNegotiation(buyer)}
                className="flex-1 py-1.5 px-2 rounded-xl bg-[#c2652a] hover:bg-[#a8521d] text-white text-xs font-bold transition-all shadow-2xs"
              >
                Negotiate
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add Buyer Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-[#d8d0c8] shadow-2xl max-w-md w-full p-6 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-[#d8d0c8]/60">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-[#fbe8d8] text-[#c2652a] flex items-center justify-center">
                  <span className="material-symbols-outlined text-[16px]">domain_add</span>
                </div>
                <h3 className="font-['EB_Garamond',serif] text-xl font-bold text-[#3a302a]">
                  Register Enterprise Buyer
                </h3>
              </div>
              <button onClick={() => setShowAddModal(false)} className="text-[#78706a]">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <form onSubmit={handleCreateBuyer} className="space-y-3 text-xs">
              <div>
                <label className="text-[11px] font-bold text-[#78706a] uppercase block mb-1">
                  Buyer / Company Name *
                </label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Lockheed Aviation Supply"
                  className="w-full px-3 py-2 rounded-xl bg-[#faf5ee] border border-[#d8d0c8] text-xs font-medium"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-[#78706a] uppercase block mb-1">
                  Industry Sector
                </label>
                <input
                  type="text"
                  value={newIndustry}
                  onChange={(e) => setNewIndustry(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#faf5ee] border border-[#d8d0c8] text-xs font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-[#78706a] uppercase block mb-1">
                    Annual Volume ($)
                  </label>
                  <input
                    type="number"
                    value={newValue}
                    onChange={(e) => setNewValue(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-[#faf5ee] border border-[#d8d0c8] text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-[#78706a] uppercase block mb-1">
                    Current Terms
                  </label>
                  <select
                    value={newTerms}
                    onChange={(e) => setNewTerms(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#faf5ee] border border-[#d8d0c8] text-xs font-medium"
                  >
                    <option value="Net 30">Net 30</option>
                    <option value="Net 45">Net 45</option>
                    <option value="Net 60">Net 60</option>
                    <option value="Net 90">Net 90</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-[#78706a] uppercase block mb-1">
                    Contact Name
                  </label>
                  <input
                    type="text"
                    value={newContact}
                    onChange={(e) => setNewContact(e.target.value)}
                    placeholder="Jane Doe"
                    className="w-full px-3 py-2 rounded-xl bg-[#faf5ee] border border-[#d8d0c8] text-xs"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-[#78706a] uppercase block mb-1">
                    Contact Email
                  </label>
                  <input
                    type="email"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    placeholder="ap@buyer.com"
                    className="w-full px-3 py-2 rounded-xl bg-[#faf5ee] border border-[#d8d0c8] text-xs"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-2.5 rounded-xl border border-[#d8d0c8] text-xs font-bold text-[#3a302a]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 py-2.5 rounded-xl bg-[#c2652a] hover:bg-[#a8521d] text-white text-xs font-bold shadow-sm"
                >
                  {saving ? "Saving..." : "Save Buyer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
