import React, { useState, useRef } from "react";
import { Upload, CheckCircle, AlertTriangle, FileText } from "lucide-react";
import { Buyer } from "../types";
import { api } from "../api";
import { Modal, PrimaryButton, SecondaryButton } from "./ui/DesignSystem";

interface ImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  buyers: Buyer[];
  onImportComplete: () => void;
}

export const ImportModal: React.FC<ImportModalProps> = ({
  isOpen,
  onClose,
  buyers = [],
  onImportComplete,
}) => {
  const [csvText, setCsvText] = useState(`InvoiceNumber,Buyer,Amount,Terms,DueDate,Notes
INV-2025-901,Acme Corp,480000,Net 60,2025-04-15,Q2 Industrial valves batch
INV-2025-902,TechNova,750000,Net 60,2025-04-20,Compute cluster deployment
INV-2025-903,Globex Corp,320000,Net 45,2025-04-28,Logistics freight handling`);

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successCount, setSuccessCount] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMessage(null);
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setCsvText(content || "");
    };
    reader.onerror = () => {
      setErrorMessage("Failed to read file. Please try pasting the CSV text.");
    };
    reader.readAsText(file);
  };

  const handleImport = async () => {
    setErrorMessage(null);

    if (!csvText || !csvText.trim()) {
      setErrorMessage("The CSV is empty. Please upload or paste a file containing invoice records.");
      return;
    }

    const lines = csvText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l.length > 0);

    if (lines.length === 0) {
      setErrorMessage("The CSV is empty. Please upload a file containing invoice records.");
      return;
    }

    // Validate header line
    const headerLine = lines[0].toLowerCase();
    const headers = lines[0].split(",").map((h) => h.trim().toLowerCase());

    const hasInvoiceNumber =
      headers.some((h) => h.includes("invoice") || h.includes("number") || h === "id") ||
      headerLine.includes("invoice");

    if (!hasInvoiceNumber) {
      setErrorMessage("Missing required column: invoice_number. Header must include invoice identifier.");
      return;
    }

    const dataRows = lines.slice(1);
    if (dataRows.length === 0) {
      setErrorMessage("No invoice records found in CSV. The file only contains headers.");
      return;
    }

    setLoading(true);
    try {
      let count = 0;

      for (const row of dataRows) {
        const parts = row.split(",").map((p) => p.trim());
        if (parts.length < 2 || !parts[0]) continue;

        const invNum = parts[0].replace(/^["']|["']$/g, "").trim();
        const buyerName = (parts[1] || "").replace(/^["']|["']$/g, "").trim();
        const rawAmt = (parts[2] || "").replace(/[^0-9.-]+/g, "");
        const amt = parseFloat(rawAmt) || 50000;
        const terms = (parts[3] || "Net 30").replace(/^["']|["']$/g, "").trim();
        const due =
          (parts[4] || "").replace(/^["']|["']$/g, "").trim() ||
          new Date(Date.now() + 30 * 86400000).toISOString().split("T")[0];
        const notes = (parts[5] || "").replace(/^["']|["']$/g, "").trim();

        if (!invNum) continue;

        let buyer = buyers.find((b) => b.name.toLowerCase().includes(buyerName.toLowerCase()));
        const buyerId = buyer ? buyer.id : buyers[0]?.id || "buyer_acme";

        await api.createInvoice({
          buyer_id: buyerId,
          invoice_number: invNum,
          amount: amt,
          issue_date: new Date().toISOString().split("T")[0],
          due_date: due,
          payment_terms: terms,
          notes,
        });
        count++;
      }

      if (count === 0) {
        setErrorMessage("No valid invoice records could be parsed. Please check formatting.");
        setLoading(false);
        return;
      }

      setSuccessCount(count);
      setTimeout(() => {
        setSuccessCount(null);
        onImportComplete();
        onClose();
      }, 1500);
    } catch (err) {
      console.error("Import failed:", err);
      setErrorMessage("An error occurred during invoice processing.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Import Invoices CSV"
      description="Upload or paste invoice records from QuickBooks, Xero, Tally, or ERP spreadsheets."
    >
      {successCount !== null ? (
        <div className="py-8 text-center space-y-2">
          <div className="w-12 h-12 rounded-full bg-[#edf7ee] text-[#2d5738] flex items-center justify-center mx-auto">
            <CheckCircle className="w-6 h-6" />
          </div>
          <h4 className="text-base font-bold text-[#1a1c1a]">
            Successfully imported {successCount} Invoices!
          </h4>
          <p className="text-xs text-[#6B665F]">Your receivables and metrics have been refreshed.</p>
        </div>
      ) : (
        <div className="space-y-4 pt-2">
          {errorMessage && (
            <div className="p-3 rounded-lg bg-[#ffeceb] border border-[#f5b8b6] text-[#B53D3D] text-xs font-semibold flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="csv-editor" className="text-xs font-bold text-[#1a1c1a]">
                CSV Records (Header + Rows)
              </label>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="text-xs font-bold text-[#84340e] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                Upload .CSV
              </button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,text/csv,text/plain"
              onChange={handleFileUpload}
              className="hidden"
            />

            <textarea
              id="csv-editor"
              rows={7}
              value={csvText}
              onChange={(e) => {
                setCsvText(e.target.value);
                if (errorMessage) setErrorMessage(null);
              }}
              className="w-full p-3 rounded-xl bg-[#faf9f6] border border-[#E5E1D8] text-xs font-mono text-[#1a1c1a] focus:outline-none focus:border-[#84340e]"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E5E1D8]">
            <SecondaryButton onClick={onClose}>
              Cancel
            </SecondaryButton>
            <PrimaryButton onClick={handleImport} isLoading={loading}>
              Import Invoices
            </PrimaryButton>
          </div>
        </div>
      )}
    </Modal>
  );
};
