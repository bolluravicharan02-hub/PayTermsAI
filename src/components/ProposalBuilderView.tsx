import React, { useState, useEffect } from "react";
import {
  FileText,
  Copy,
  Check,
  Send,
  Download,
  Building2,
  Calendar,
  Sparkles,
  CheckCircle,
  Save,
  ArrowRight,
  ArrowLeft,
  Filter,
  Eye,
  Mail,
  MessageCircle,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle
} from "lucide-react";
import { Buyer, Proposal } from "../types";
import { api } from "../api";
import { PrimaryButton, SecondaryButton, StatusBadge, FormField } from "./ui/DesignSystem";

export interface ProposalComposerData {
  recipient?: string;
  recipientName?: string;
  targetTerms?: string;
  subject?: string;
  body?: string;
  activeTab?: "composer" | "contract";
}

interface ProposalBuilderViewProps {
  buyers: Buyer[];
  selectedBuyer: Buyer | null;
  proposals: Proposal[];
  initialData?: ProposalComposerData | null;
  onSelectBuyer: (buyer: Buyer) => void;
  onRefreshProposals: () => void;
}

export const ProposalBuilderView: React.FC<ProposalBuilderViewProps> = ({
  buyers = [],
  selectedBuyer,
  proposals = [],
  initialData,
  onSelectBuyer,
  onRefreshProposals,
}) => {
  const [activeTab, setActiveTab] = useState<"wizard" | "registry">("wizard");
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(1);
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const safeBuyers = Array.isArray(buyers) ? buyers : [];
  const currentBuyer = selectedBuyer || safeBuyers[0] || null;

  const [title, setTitle] = useState(
    initialData?.subject || "Commercial Payment Terms Restructuring Agreement"
  );
  const [advancePercent, setAdvancePercent] = useState(30);
  const [netDays, setNetDays] = useState(30);
  const [discountPercent, setDiscountPercent] = useState(2.0);
  const [discountDays, setDiscountDays] = useState(10);
  const [notes, setNotes] = useState(
    "Terms restructured to support dedicated production capacity, mitigate input supply chain lead times, and optimize mutual working capital liquidity."
  );

  const [copied, setCopied] = useState(false);
  const [savedToast, setSavedToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("Proposal saved successfully.");
  const [isSaving, setIsSaving] = useState(false);
  const [selectedProposalDetail, setSelectedProposalDetail] = useState<Proposal | null>(null);

  useEffect(() => {
    if (initialData) {
      if (initialData.subject) setTitle(initialData.subject);
      if (initialData.body) setNotes(initialData.body);
    }
  }, [initialData]);

  if (safeBuyers.length === 0) {
    return (
      <div className="p-12 text-center bg-white rounded-2xl border border-[#E5E1D8] space-y-4 max-w-md mx-auto my-12">
        <FileText className="w-10 h-10 text-[#6B665F] mx-auto" />
        <div className="space-y-1">
          <h3 className="text-base font-bold text-[#1a1c1a]">No buyers registered yet</h3>
          <p className="text-xs text-[#6B665F]">
            Add a buyer account first to draft formal payment term amendments, milestone schedules, and proposals.
          </p>
        </div>
      </div>
    );
  }

  const getAgreementText = () => {
    return `COMMERCIAL PAYMENT TERMS AMENDMENT
Agreement Date: ${new Date().toLocaleDateString()}
Counterparty: ${currentBuyer?.name || "Client"}
Title: ${title}

1. PAYMENT STRUCTURE
• ${advancePercent}% Advance Payment upon Purchase Order confirmation.
• ${100 - advancePercent}% Balance payable Net ${netDays} Days from invoice date.

2. EARLY SETTLEMENT INCENTIVE
${discountPercent > 0 ? `• ${discountPercent}% discount applicable if settled within ${discountDays} days of invoice receipt.` : "• Standard settlement schedule."}

3. GOVERNING COMMERCIAL RATIONALE
${notes}

Signatures:
Supplier Authorized Signatory: ___________________
Buyer Procurement Officer:   ___________________`;
  };

  const handleCopyText = () => {
    navigator.clipboard.writeText(getAgreementText());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSaveProposal = async (status: "draft" | "sent" = "draft") => {
    if (!currentBuyer) return;
    setIsSaving(true);
    try {
      await api.createProposal({
        buyer_id: currentBuyer.id,
        buyer_name: currentBuyer.name,
        title,
        status,
        advance_percentage: advancePercent,
        proposed_terms: `${advancePercent}% Adv + Net ${netDays}`,
        current_terms: currentBuyer.current_payment_terms,
        due_days: netDays,
        discount_percentage: discountPercent,
        discount_days: discountDays,
        notes,
      });
      setToastMessage(status === "sent" ? "Proposal marked as Sent and recorded in registry." : "Proposal saved as Draft to registry.");
      setSavedToast(true);
      onRefreshProposals();
      setTimeout(() => setSavedToast(false), 3000);
      if (status === "sent") {
        setActiveTab("registry");
      }
    } catch (err) {
      console.error("Failed to save proposal:", err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleUpdateStatus = async (proposalId: string, newStatus: string) => {
    try {
      await api.updateProposalStatus(proposalId, newStatus);
      onRefreshProposals();
      if (selectedProposalDetail && selectedProposalDetail.id === proposalId) {
        setSelectedProposalDetail((prev) => (prev ? { ...prev, status: newStatus as any } : null));
      }
    } catch (err) {
      console.error("Failed to update status:", err);
    }
  };

  const filteredProposals = proposals.filter((p) => {
    if (statusFilter === "all") return true;
    return p.status.toLowerCase() === statusFilter.toLowerCase();
  });

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-16">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1a1c1a] tracking-tight">
            Commercial Proposal Builder
          </h1>
          <p className="text-xs sm:text-sm text-[#6B665F] mt-1">
            Create, manage, and dispatch formal payment term addendums, milestone schedules, and agreements.
          </p>
        </div>

        {/* View Switcher Tabs */}
        <div className="flex items-center p-1 rounded-xl bg-white border border-[#E5E1D8] shadow-2xs self-start sm:self-auto">
          <button
            onClick={() => setActiveTab("wizard")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === "wizard"
                ? "bg-[#1a1c1a] text-white shadow-xs"
                : "text-[#6B665F] hover:text-[#1a1c1a]"
            }`}
          >
            Proposal Wizard
          </button>
          <button
            onClick={() => setActiveTab("registry")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === "registry"
                ? "bg-[#1a1c1a] text-white shadow-xs"
                : "text-[#6B665F] hover:text-[#1a1c1a]"
            }`}
          >
            <span>Registry & History</span>
            <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-[#f0eee9] text-[#1a1c1a] font-bold">
              {proposals.length}
            </span>
          </button>
        </div>
      </div>

      {savedToast && (
        <div className="p-3.5 rounded-xl bg-[#edf7ee] border border-[#c7e9ce] text-[#2d5738] text-xs font-bold flex items-center gap-2 animate-in fade-in duration-150 shadow-xs">
          <CheckCircle className="w-4 h-4 text-[#2d5738]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* TAB 1: 3-STEP WIZARD */}
      {activeTab === "wizard" && (
        <div className="space-y-6">
          {/* Step Progress Tracker */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { num: 1, title: "1. Define Parameters", desc: "Advance %, Net Days & Rationale" },
              { num: 2, title: "2. Review Agreement", desc: "Preview Legal Addendum" },
              { num: 3, title: "3. Send & Finalize", desc: "Dispatch or Save to Registry" },
            ].map((step) => (
              <button
                key={step.num}
                onClick={() => setCurrentStep(step.num as any)}
                className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                  currentStep === step.num
                    ? "bg-white border-[#84340e] shadow-xs ring-1 ring-[#84340e]"
                    : currentStep > step.num
                    ? "bg-[#faf9f6] border-[#c7e9ce]"
                    : "bg-[#faf9f6] border-[#E5E1D8] opacity-70"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`text-xs font-bold ${currentStep === step.num ? "text-[#84340e]" : "text-[#1a1c1a]"}`}>
                    {step.title}
                  </span>
                  {currentStep > step.num && (
                    <CheckCircle className="w-3.5 h-3.5 text-[#2d5738]" />
                  )}
                </div>
                <p className="text-[11px] text-[#6B665F] mt-0.5">{step.desc}</p>
              </button>
            ))}
          </div>

          {/* Step Content */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Controls (5 Cols) */}
            <div className="lg:col-span-5 p-6 rounded-2xl bg-white border border-[#E5E1D8] space-y-4">
              {currentStep === 1 && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-[#E5E1D8] pb-3">
                    <h3 className="text-sm font-bold text-[#1a1c1a]">Agreement Parameters</h3>
                    <span className="text-xs text-[#84340e] font-semibold">Step 1 of 3</span>
                  </div>

                  <FormField id="prop-buyer" label="Target Buyer">
                    <select
                      id="prop-buyer"
                      value={currentBuyer?.id || ""}
                      onChange={(e) => {
                        const found = safeBuyers.find((b) => b.id === e.target.value);
                        if (found) onSelectBuyer(found);
                      }}
                      className="w-full px-3 py-2 rounded-lg bg-white border border-[#E5E1D8] text-xs text-[#1a1c1a] focus:outline-none focus:border-[#84340e]"
                    >
                      {safeBuyers.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name} ({b.current_payment_terms})
                        </option>
                      ))}
                    </select>
                  </FormField>

                  <FormField id="prop-title" label="Document Title">
                    <input
                      id="prop-title"
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-white border border-[#E5E1D8] text-xs text-[#1a1c1a] focus:outline-none focus:border-[#84340e]"
                    />
                  </FormField>

                  <div className="grid grid-cols-2 gap-3">
                    <FormField id="prop-adv" label="Advance Required (%)">
                      <input
                        id="prop-adv"
                        type="number"
                        min="0"
                        max="100"
                        value={advancePercent}
                        onChange={(e) => setAdvancePercent(Number(e.target.value))}
                        className="w-full px-3 py-2 rounded-lg bg-white border border-[#E5E1D8] text-xs text-[#1a1c1a] focus:outline-none focus:border-[#84340e]"
                      />
                    </FormField>

                    <FormField id="prop-net" label="Balance Net Days">
                      <input
                        id="prop-net"
                        type="number"
                        min="0"
                        max="120"
                        value={netDays}
                        onChange={(e) => setNetDays(Number(e.target.value))}
                        className="w-full px-3 py-2 rounded-lg bg-white border border-[#E5E1D8] text-xs text-[#1a1c1a] focus:outline-none focus:border-[#84340e]"
                      />
                    </FormField>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <FormField id="prop-disc-pct" label="Early Pay Discount (%)">
                      <input
                        id="prop-disc-pct"
                        type="number"
                        step="0.5"
                        min="0"
                        max="10"
                        value={discountPercent}
                        onChange={(e) => setDiscountPercent(Number(e.target.value))}
                        className="w-full px-3 py-2 rounded-lg bg-white border border-[#E5E1D8] text-xs text-[#1a1c1a] focus:outline-none focus:border-[#84340e]"
                      />
                    </FormField>

                    <FormField id="prop-disc-days" label="Discount Days">
                      <input
                        id="prop-disc-days"
                        type="number"
                        min="1"
                        max="30"
                        value={discountDays}
                        onChange={(e) => setDiscountDays(Number(e.target.value))}
                        className="w-full px-3 py-2 rounded-lg bg-white border border-[#E5E1D8] text-xs text-[#1a1c1a] focus:outline-none focus:border-[#84340e]"
                      />
                    </FormField>
                  </div>

                  <FormField id="prop-notes" label="Commercial Rationale">
                    <textarea
                      id="prop-notes"
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="w-full p-3 rounded-lg bg-white border border-[#E5E1D8] text-xs text-[#1a1c1a] focus:outline-none focus:border-[#84340e]"
                    />
                  </FormField>

                  <div className="pt-2 flex justify-end">
                    <PrimaryButton
                      onClick={() => setCurrentStep(2)}
                      icon={ArrowRight}
                      iconPosition="right"
                      size="sm"
                    >
                      Proceed to Review
                    </PrimaryButton>
                  </div>
                </div>
              )}

              {currentStep === 2 && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-[#E5E1D8] pb-3">
                    <h3 className="text-sm font-bold text-[#1a1c1a]">Document Review & Edits</h3>
                    <span className="text-xs text-[#84340e] font-semibold">Step 2 of 3</span>
                  </div>

                  <div className="p-3.5 rounded-xl bg-[#faf9f6] border border-[#E5E1D8] space-y-2 text-xs">
                    <span className="font-bold text-[#1a1c1a] block">Key Terms Summary</span>
                    <div className="flex justify-between text-[#6B665F]">
                      <span>Advance Rate:</span>
                      <strong className="text-[#1a1c1a]">{advancePercent}% upon PO</strong>
                    </div>
                    <div className="flex justify-between text-[#6B665F]">
                      <span>Balance Net Terms:</span>
                      <strong className="text-[#1a1c1a]">Net {netDays} Days</strong>
                    </div>
                    <div className="flex justify-between text-[#6B665F]">
                      <span>Early Discount:</span>
                      <strong className="text-[#1a1c1a]">{discountPercent}% in {discountDays}d</strong>
                    </div>
                  </div>

                  <FormField id="edit-rationale" label="Refine Commercial Clause Text">
                    <textarea
                      id="edit-rationale"
                      rows={4}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="w-full p-3 rounded-lg bg-white border border-[#E5E1D8] text-xs text-[#1a1c1a] focus:outline-none focus:border-[#84340e]"
                    />
                  </FormField>

                  <div className="pt-3 flex items-center justify-between border-t border-[#E5E1D8]">
                    <SecondaryButton
                      onClick={() => setCurrentStep(1)}
                      icon={ArrowLeft}
                      size="sm"
                    >
                      Back
                    </SecondaryButton>
                    <PrimaryButton
                      onClick={() => setCurrentStep(3)}
                      icon={ArrowRight}
                      iconPosition="right"
                      size="sm"
                    >
                      Finalize & Send
                    </PrimaryButton>
                  </div>
                </div>
              )}

              {currentStep === 3 && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-[#E5E1D8] pb-3">
                    <h3 className="text-sm font-bold text-[#1a1c1a]">Dispatch & Finalization</h3>
                    <span className="text-xs text-[#84340e] font-semibold">Step 3 of 3</span>
                  </div>

                  <p className="text-xs text-[#6B665F]">
                    Choose how you want to save or deliver this agreement to {currentBuyer?.name || "the buyer"}.
                  </p>

                  <div className="space-y-2.5 pt-1">
                    <button
                      onClick={() => handleSaveProposal("draft")}
                      disabled={isSaving}
                      className="w-full p-3 rounded-xl border border-[#E5E1D8] hover:border-[#84340e] bg-white flex items-center justify-between text-xs font-bold text-[#1a1c1a] cursor-pointer transition-all hover:shadow-xs"
                    >
                      <div className="flex items-center gap-2.5">
                        <Save className="w-4 h-4 text-[#84340e]" />
                        <span>Save as Draft in Registry</span>
                      </div>
                      <span className="text-[10px] text-[#6B665F] font-normal">Internal Record</span>
                    </button>

                    <button
                      onClick={() => handleSaveProposal("sent")}
                      disabled={isSaving}
                      className="w-full p-3 rounded-xl border border-[#84340e] bg-[#84340e] text-white flex items-center justify-between text-xs font-bold cursor-pointer transition-all hover:bg-[#6c2a0b] shadow-xs"
                    >
                      <div className="flex items-center gap-2.5">
                        <Send className="w-4 h-4 text-white" />
                        <span>Mark as Officially Sent</span>
                      </div>
                      <span className="text-[10px] text-[#ffdbcf] font-normal">Move to Sent</span>
                    </button>

                    {currentBuyer?.contact_email && (
                      <a
                        href={`mailto:${currentBuyer.contact_email}?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(getAgreementText())}`}
                        className="w-full p-3 rounded-xl border border-[#E5E1D8] hover:border-[#84340e] bg-white flex items-center justify-between text-xs font-bold text-[#1a1c1a] cursor-pointer transition-all"
                      >
                        <div className="flex items-center gap-2.5">
                          <Mail className="w-4 h-4 text-[#005468]" />
                          <span>Open in Email Client</span>
                        </div>
                        <span className="text-[10px] text-[#6B665F] font-normal">{currentBuyer.contact_email}</span>
                      </a>
                    )}

                    {currentBuyer?.contact_phone && (
                      <a
                        href={`https://wa.me/${currentBuyer.contact_phone.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(getAgreementText())}`}
                        target="_blank"
                        rel="noreferrer"
                        className="w-full p-3 rounded-xl border border-[#E5E1D8] hover:border-[#2d5738] bg-white flex items-center justify-between text-xs font-bold text-[#1a1c1a] cursor-pointer transition-all"
                      >
                        <div className="flex items-center gap-2.5">
                          <MessageCircle className="w-4 h-4 text-[#2d5738]" />
                          <span>Dispatch via WhatsApp</span>
                        </div>
                        <span className="text-[10px] text-[#6B665F] font-normal">{currentBuyer.contact_phone}</span>
                      </a>
                    )}
                  </div>

                  <div className="pt-3 flex items-center justify-between border-t border-[#E5E1D8]">
                    <SecondaryButton
                      onClick={() => setCurrentStep(2)}
                      icon={ArrowLeft}
                      size="sm"
                    >
                      Back
                    </SecondaryButton>
                  </div>
                </div>
              )}
            </div>

            {/* Right Column (7 Cols): Official Legal Addendum Preview */}
            <div className="lg:col-span-7 p-8 rounded-2xl bg-white border border-[#E5E1D8] shadow-xs space-y-6">
              <div className="border-b border-[#E5E1D8] pb-4 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold tracking-wider uppercase text-[#84340e]">
                    OFFICIAL DOCUMENT PREVIEW
                  </span>
                  <h2 className="text-lg font-bold text-[#1a1c1a]">{title}</h2>
                </div>
                <div className="flex items-center gap-2">
                  <SecondaryButton
                    size="sm"
                    onClick={handleCopyText}
                    icon={copied ? Check : Copy}
                  >
                    {copied ? "Copied" : "Copy"}
                  </SecondaryButton>
                </div>
              </div>

              <div className="space-y-4 text-xs text-[#1a1c1a] leading-relaxed">
                <p>
                  This commercial amendment establishes updated settlement terms between{" "}
                  <strong>[Your Enterprise Name]</strong> (Supplier) and{" "}
                  <strong>{currentBuyer?.name || "Client"}</strong> (Buyer).
                </p>

                {/* Milestones Box */}
                <div className="p-4 rounded-xl bg-[#faf9f6] border border-[#E5E1D8] space-y-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#6B665F]">
                    1. STRUCTURED DISPATCH SCHEDULE
                  </span>
                  <ul className="space-y-1.5 list-disc list-inside">
                    <li>
                      <strong>{advancePercent}% Advance:</strong> Transferred upon Purchase Order confirmation.
                    </li>
                    <li>
                      <strong>{100 - advancePercent}% Balance:</strong> Settled within Net {netDays} Days from bill of lading delivery.
                    </li>
                  </ul>
                </div>

                {/* Early Settlement Incentive */}
                {discountPercent > 0 && (
                  <div className="p-4 rounded-xl bg-[#faf9f6] border border-[#E5E1D8] space-y-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#6B665F]">
                      2. EARLY PAYMENT PROBATION DISCOUNT
                    </span>
                    <p>
                      Buyer is entitled to a <strong>{discountPercent}% cash discount</strong> if total invoice settlement is received within <strong>{discountDays} calendar days</strong> of invoice dispatch.
                    </p>
                  </div>
                )}

                {/* Commercial Rationale */}
                <div className="p-4 rounded-xl bg-[#faf9f6] border border-[#E5E1D8] space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#6B665F]">
                    3. COMMERCIAL OPERATING RATIONALE
                  </span>
                  <p>{notes}</p>
                </div>

                <div className="pt-4 border-t border-[#E5E1D8] grid grid-cols-2 gap-6 text-[11px] text-[#6B665F]">
                  <div className="border-t border-dashed border-[#6B665F] pt-2">
                    Authorized Supplier Representative
                  </div>
                  <div className="border-t border-dashed border-[#6B665F] pt-2">
                    Authorized Buyer Procurement Lead
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PROPOSAL REGISTRY & HISTORY */}
      {activeTab === "registry" && (
        <div className="space-y-6">
          {/* Status Filter Toolbar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-white border border-[#E5E1D8]">
            <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
              {["all", "draft", "sent", "accepted", "rejected"].map((st) => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition-all cursor-pointer ${
                    statusFilter === st
                      ? "bg-[#84340e] text-white shadow-2xs"
                      : "text-[#6B665F] hover:text-[#1a1c1a] bg-[#faf9f6]"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            <PrimaryButton
              size="sm"
              onClick={() => {
                setCurrentStep(1);
                setActiveTab("wizard");
              }}
              icon={Sparkles}
            >
              Draft New Proposal
            </PrimaryButton>
          </div>

          {filteredProposals.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-2xl border border-[#E5E1D8] space-y-3">
              <FileText className="w-8 h-8 text-[#6B665F] mx-auto" />
              <h3 className="text-sm font-bold text-[#1a1c1a]">No proposals found</h3>
              <p className="text-xs text-[#6B665F]">
                No agreements matching the &quot;{statusFilter}&quot; status filter. Create one using the Proposal Wizard.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredProposals.map((prop) => {
                const isAccepted = prop.status.toLowerCase() === "accepted";
                const isSent = prop.status.toLowerCase() === "sent";
                const isDraft = prop.status.toLowerCase() === "draft";
                const isRejected = prop.status.toLowerCase() === "rejected";

                return (
                  <div
                    key={prop.id}
                    className="p-5 rounded-2xl bg-white border border-[#E5E1D8] hover:border-[#84340e] transition-all space-y-4 shadow-2xs flex flex-col justify-between"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold capitalize ${
                          isAccepted
                            ? "bg-[#edf7ee] text-[#2d5738] border border-[#c7e9ce]"
                            : isSent
                            ? "bg-[#e8f1f5] text-[#005468] border border-[#b8d5e5]"
                            : isRejected
                            ? "bg-[#ffeceb] text-[#B53D3D] border border-[#f5b8b6]"
                            : "bg-[#f4f3f1] text-[#6B665F] border border-[#E5E1D8]"
                        }`}>
                          {prop.status}
                        </span>
                        <span className="text-[11px] text-[#6B665F]">
                          {new Date(prop.created_at || Date.now()).toLocaleDateString()}
                        </span>
                      </div>

                      <h4 className="text-sm font-bold text-[#1a1c1a] line-clamp-1">{prop.title}</h4>
                      <p className="text-xs text-[#6B665F]">
                        Buyer: <strong className="text-[#1a1c1a]">{prop.buyer_name || "Enterprise Client"}</strong>
                      </p>

                      <div className="p-3 rounded-xl bg-[#faf9f6] border border-[#E5E1D8] space-y-1 text-xs">
                        <div className="flex justify-between">
                          <span className="text-[#6B665F]">Proposed Terms:</span>
                          <span className="font-bold text-[#84340e]">{prop.proposed_terms}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[#6B665F]">Current Terms:</span>
                          <span className="text-[#1a1c1a]">{prop.current_terms}</span>
                        </div>
                      </div>
                    </div>

                    {/* Quick Status Changers */}
                    <div className="pt-2 border-t border-[#E5E1D8] flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] text-[#6B665F]">Status:</span>
                        <select
                          value={prop.status}
                          onChange={(e) => handleUpdateStatus(prop.id, e.target.value)}
                          className="px-2 py-1 rounded bg-[#faf9f6] border border-[#E5E1D8] text-[11px] font-bold text-[#1a1c1a] focus:outline-none cursor-pointer"
                        >
                          <option value="draft">Draft</option>
                          <option value="sent">Sent</option>
                          <option value="accepted">Accepted</option>
                          <option value="rejected">Rejected</option>
                        </select>
                      </div>

                      <button
                        onClick={() => setSelectedProposalDetail(prop)}
                        className="px-2.5 py-1 text-xs font-bold text-[#84340e] hover:bg-[#faf9f6] rounded-lg cursor-pointer flex items-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* View Modal Detail */}
      {selectedProposalDetail && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#E5E1D8] max-w-xl w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E5E1D8] pb-3">
              <div>
                <span className="text-[10px] font-bold tracking-wider uppercase text-[#84340e]">
                  PROPOSAL DETAILS
                </span>
                <h3 className="text-base font-bold text-[#1a1c1a]">{selectedProposalDetail.title}</h3>
              </div>
              <button
                onClick={() => setSelectedProposalDetail(null)}
                className="p-1 rounded-lg text-[#6B665F] hover:bg-[#faf9f6] cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs text-[#1a1c1a]">
              <div className="grid grid-cols-2 gap-3 p-3.5 rounded-xl bg-[#faf9f6] border border-[#E5E1D8]">
                <div>
                  <span className="text-[#6B665F] block">Counterparty Buyer</span>
                  <strong className="text-[#1a1c1a]">{selectedProposalDetail.buyer_name}</strong>
                </div>
                <div>
                  <span className="text-[#6B665F] block">Status</span>
                  <strong className="capitalize text-[#84340e]">{selectedProposalDetail.status}</strong>
                </div>
                <div>
                  <span className="text-[#6B665F] block">Current Terms</span>
                  <strong className="text-[#1a1c1a]">{selectedProposalDetail.current_terms}</strong>
                </div>
                <div>
                  <span className="text-[#6B665F] block">Proposed Terms</span>
                  <strong className="text-[#2d5738]">{selectedProposalDetail.proposed_terms}</strong>
                </div>
              </div>

              {selectedProposalDetail.notes && (
                <div className="p-3.5 rounded-xl bg-[#faf9f6] border border-[#E5E1D8] space-y-1">
                  <span className="text-[10px] font-bold uppercase text-[#6B665F]">Commercial Clause / Notes</span>
                  <p className="leading-relaxed">{selectedProposalDetail.notes}</p>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E5E1D8]">
              <SecondaryButton size="sm" onClick={() => setSelectedProposalDetail(null)}>
                Close
              </SecondaryButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
