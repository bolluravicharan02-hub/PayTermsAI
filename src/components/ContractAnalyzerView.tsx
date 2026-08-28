import React, { useState } from "react";
import {
  FileText,
  ShieldAlert,
  Sparkles,
  CheckCircle,
  Copy,
  ArrowRight,
  Upload,
  AlertTriangle,
  FileCheck,
  Scale,
  Zap,
  Check
} from "lucide-react";
import { ContractAnalysisResult } from "../types";
import { safeFetchJson } from "../api";
import { PrimaryButton, SecondaryButton, MetricCard, StatusBadge } from "./ui/DesignSystem";

interface ContractAnalyzerViewProps {
  onNavigateToNegotiation?: (buyerId?: string, proposedTerms?: string) => void;
  onNavigateToMatrix?: (amount?: number, currentDays?: number) => void;
}

export const ContractAnalyzerView: React.FC<ContractAnalyzerViewProps> = ({
  onNavigateToNegotiation,
  onNavigateToMatrix,
}) => {
  const [inputText, setInputText] = useState("");
  const [selectedSample, setSelectedSample] = useState<string>("msa_extended");
  const [loading, setLoading] = useState(false);
  const [copiedJson, setCopiedJson] = useState(false);
  const [result, setResult] = useState<ContractAnalysisResult | null>(null);

  const handleRunAnalysis = async (sampleOverride?: string) => {
    setLoading(true);
    try {
      const sampleToUse = sampleOverride || selectedSample;
      const data = await safeFetchJson<{ analysis: ContractAnalysisResult }>(
        "/api/contracts/analyze",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            text: inputText.trim() || undefined,
            sampleType: sampleToUse,
          }),
        }
      );
      if (data && data.analysis) {
        setResult(data.analysis);
      }
    } catch (err) {
      console.error("Contract analysis error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyJson = () => {
    if (!result) return;
    navigator.clipboard.writeText(JSON.stringify(result, null, 2));
    setCopiedJson(true);
    setTimeout(() => setCopiedJson(false), 2000);
  };

  const loadSample = (type: "msa_extended" | "section43b_india" | "standard_po") => {
    setSelectedSample(type);
    if (type === "msa_extended") {
      setInputText(`MASTER SERVICES AGREEMENT (MSA)
BETWEEN: Apex Supply & Manufacturing ("Supplier")
AND: Acme Corp ("Buyer")
PO No: PO-2025-8842 | Value: INR 4,800,000
1. Inspection: Buyer shall have 45 business days upon physical delivery to conduct inspection prior to logging invoice.
2. Payment Terms: Stated terms are Net 90 Days following complete acceptance.
3. Pay-When-Paid Clause: Supplier agrees payment is contingent upon Buyer receiving client reimbursement.
4. Penalties: Supplier incurs 1.5% penalty per week of delay.`);
    } else if (type === "section43b_india") {
      setInputText(`SUPPLY PURCHASE CONTRACT (INDIA OPERATIONS)
Buyer: TechNova Labs | Supplier: Apex Industrial Solutions (UDYAM-MH-01-0048291)
Amount: INR 4,500,000 | Stated Payment Terms: Net 90 Days
Statutory Notice: Supplier is registered under MSMED Act. Applicable section 43B(h) of the Income Tax Act requires payment within 45 days.`);
    } else {
      setInputText(`PURCHASE ORDER PO-2025-7719
Client: Globex Corp | Vendor: Apex Manufacturing
Amount: INR 3,200,000 | Terms: Net 60 Days
Special Conditions: 2% cash discount requested for Net 30 payment.`);
    }
  };

  return (
    <div id="contract-analyzer-view" className="max-w-7xl mx-auto space-y-8 pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1a1c1a] tracking-tight">
            Contract & Terms Risk Scanner
          </h1>
          <p className="text-xs sm:text-sm text-[#6B665F] mt-1">
            Detect hidden payment clauses, extended credit terms, and MSME regulatory flags in buyer contracts.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <PrimaryButton
            size="sm"
            onClick={() => handleRunAnalysis()}
            isLoading={loading}
            icon={Sparkles}
          >
            Run AI Analysis
          </PrimaryButton>
        </div>
      </div>

      {/* Input Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (5 Cols): Text Input & Sample Presets */}
        <div className="lg:col-span-5 p-6 rounded-2xl bg-white border border-[#E5E1D8] space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#1a1c1a]">Contract Text or Purchase Order</h3>
            <span className="text-xs text-[#6B665F]">Paste clauses</span>
          </div>

          {/* Quick Presets */}
          <div className="space-y-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#6B665F]">
              Preset Samples
            </span>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => loadSample("msa_extended")}
                className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-[#faf9f6] border border-[#E5E1D8] text-[#1a1c1a] hover:bg-[#f4f3f1] cursor-pointer"
              >
                Extended Net 90 MSA
              </button>
              <button
                type="button"
                onClick={() => loadSample("section43b_india")}
                className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-[#faf9f6] border border-[#E5E1D8] text-[#1a1c1a] hover:bg-[#f4f3f1] cursor-pointer"
              >
                MSME Section 43B(h)
              </button>
              <button
                type="button"
                onClick={() => loadSample("standard_po")}
                className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-[#faf9f6] border border-[#E5E1D8] text-[#1a1c1a] hover:bg-[#f4f3f1] cursor-pointer"
              >
                Standard Net 60 PO
              </button>
            </div>
          </div>

          <textarea
            rows={10}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Paste contract clauses, purchase order text, or MSA payment terms here..."
            className="w-full p-3 rounded-xl bg-[#faf9f6] border border-[#E5E1D8] text-xs font-mono text-[#1a1c1a] focus:outline-none focus:border-[#84340e]"
          />

          <PrimaryButton
            className="w-full"
            onClick={() => handleRunAnalysis()}
            isLoading={loading}
            icon={Sparkles}
          >
            Scan & Parse Terms
          </PrimaryButton>
        </div>

        {/* Right Column (7 Cols): Results Preview */}
        <div className="lg:col-span-7 p-6 rounded-2xl bg-white border border-[#E5E1D8] space-y-6">
          {!result && !loading && (
            <div className="py-16 text-center space-y-3">
              <FileText className="w-10 h-10 text-[#6B665F] mx-auto" />
              <h4 className="text-base font-bold text-[#1a1c1a]">Ready to analyze agreement</h4>
              <p className="text-xs text-[#6B665F] max-w-sm mx-auto">
                Paste contract text on the left or select a sample preset to scan for trapped working capital clauses.
              </p>
            </div>
          )}

          {loading && (
            <div className="py-16 text-center space-y-3">
              <div className="w-8 h-8 border-2 border-[#84340e] border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-xs font-bold text-[#1a1c1a]">
                AI analyzing payment terms and compliance clauses...
              </p>
            </div>
          )}

          {result && !loading && (
            <div className="space-y-6 animate-in fade-in duration-150">
              <div className="flex items-start justify-between border-b border-[#E5E1D8] pb-4">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#84340e]">
                    ANALYSIS REPORT
                  </span>
                  <h3 className="text-lg font-extrabold text-[#1a1c1a]">
                    {result.buyer_name || "Contract Terms Extraction"}
                  </h3>
                </div>

                <div className="flex items-center gap-2">
                  <SecondaryButton
                    size="sm"
                    onClick={handleCopyJson}
                    icon={copiedJson ? Check : Copy}
                  >
                    {copiedJson ? "Copied" : "Copy JSON"}
                  </SecondaryButton>
                </div>
              </div>

              {/* Key Extracted Metrics */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <MetricCard
                  label="Stated Payment Terms"
                  value={result.extracted_payment_terms || result.stated_payment_terms || "Net 90"}
                />
                <MetricCard
                  label="Effective Days (Hidden)"
                  value={`${result.effective_payment_days || 105} Days`}
                  variant="danger"
                />
                <MetricCard
                  label="Risk Assessment"
                  value={result.risk_level === "high" ? "High Risk" : "Moderate"}
                  variant={result.risk_level === "high" ? "danger" : "default"}
                />
                <MetricCard
                  label="MSME 43B(h) Flag"
                  value={result.section_43b_h_applicable || result.msme_applicable ? "Applicable (45d)" : "Standard"}
                />
              </div>

              {/* Risk Clauses Flagged */}
              {result.hidden_clauses && result.hidden_clauses.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase text-[#6B665F] tracking-wider">
                    Flagged Working Capital Clauses
                  </h4>
                  <div className="space-y-2">
                    {result.hidden_clauses.map((clause, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 rounded-xl bg-[#ffeceb] border border-[#f5b8b6] text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between font-bold text-[#B53D3D]">
                          <span>{clause.clause_type}</span>
                          <span className="text-[10px] uppercase font-mono">{clause.severity}</span>
                        </div>
                        <p className="text-[#1a1c1a] font-medium">{clause.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Recommended Negotiation Action */}
              {result.recommended_negotiation_strategy && (
                <div className="p-4 rounded-xl bg-[#faf9f6] border border-[#E5E1D8] space-y-2">
                  <h4 className="text-xs font-bold uppercase text-[#84340e] tracking-wider">
                    Recommended Negotiation Angle
                  </h4>
                  <p className="text-xs text-[#1a1c1a] leading-relaxed font-medium">
                    {result.recommended_negotiation_strategy}
                  </p>

                  <div className="pt-2 flex items-center justify-end">
                    <PrimaryButton
                      size="sm"
                      onClick={() => {
                        if (onNavigateToNegotiation) {
                          onNavigateToNegotiation(undefined, result.extracted_payment_terms);
                        }
                      }}
                      icon={ArrowRight}
                      iconPosition="right"
                    >
                      Draft Counter-Proposal
                    </PrimaryButton>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
