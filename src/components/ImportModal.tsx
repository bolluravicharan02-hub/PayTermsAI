import React, { useState } from "react";
import { Buyer } from "../types";
import { api } from "../api";

interface ImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  buyers: Buyer[];
  onImportComplete: () => void;
}

export const ImportModal: React.FC<ImportModalProps> = ({
  isOpen,
  onClose,
  buyers,
  onImportComplete,
}) => {
  const [csvText, setCsvText] = useState(`InvoiceNumber,Buyer,Amount,Terms,DueDate,Notes
INV-2025-901,Acme Corp,48000,Net 60,2025-04-15,Q2 Industrial valves batch
INV-2025-902,TechNova Labs,75000,Net 60,2025-04-20,High performance compute cluster
INV-2025-903,Globex International,32000,Net 45,2025-04-28,Logistics freight handling`);

  const [loading, setLoading] = useState(false);
  const [successCount, setSuccessCount] = useState<number | null>(null);

  if (!isOpen) return null;

  const handleImport = async () => {
    setLoading(true);
    try {
      const lines = csvText.trim().split("\n");
      const rows = lines.slice(1);
      let count = 0;

      for (const row of rows) {
        const parts = row.split(",");
        if (parts.length >= 3) {
          const invNum = parts[0].trim();
          const buyerName = parts[1].trim();
          const amt = parseFloat(parts[2].trim()) || 10000;
          const terms = parts[3]?.trim() || "Net 30";
          const due = parts[4]?.trim() || new Date(Date.now() + 30 * 86400000).toISOString().split("T")[0];
          const notes = parts[5]?.trim() || "";

          // find matching buyer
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
      }

      setSuccessCount(count);
      setTimeout(() => {
        setSuccessCount(null);
        onImportComplete();
        onClose();
      }, 1500);
    } catch (err) {
      console.error("Import failed:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl border border-[#d8d0c8] shadow-2xl max-w-lg w-full p-6 space-y-4 animate-in fade-in zoom-in-95">
        <div className="flex items-center justify-between pb-3 border-b border-[#d8d0c8]/60">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-[#fbe8d8] text-[#c2652a] flex items-center justify-center">
              <span className="material-symbols-outlined text-[16px]">upload_file</span>
            </div>
            <h3 className="font-['EB_Garamond',serif] text-xl font-bold text-[#3a302a]">
              Import Accounts Receivable CSV
            </h3>
          </div>
          <button onClick={onClose} className="text-[#78706a] hover:text-[#3a302a]">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {successCount !== null ? (
          <div className="py-8 text-center space-y-2">
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
              <span className="material-symbols-outlined text-[28px]">check</span>
            </div>
            <p className="font-['EB_Garamond',serif] text-xl font-bold text-[#3a302a]">
              Successfully imported {successCount} Invoices!
            </p>
          </div>
        ) : (
          <>
            <p className="text-xs text-[#605850]">
              Paste CSV rows or export from QuickBooks, Xero, NetSuite, or SAP. We'll automatically map the buyer accounts and calculate risk indices.
            </p>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-[#78706a] uppercase block">
                CSV Data Preview (Header + Rows)
              </label>
              <textarea
                rows={6}
                value={csvText}
                onChange={(e) => setCsvText(e.target.value)}
                className="w-full p-3 rounded-2xl bg-[#faf5ee] border border-[#d8d0c8] text-xs font-mono text-[#3a302a] focus:outline-none focus:ring-1 focus:ring-[#c2652a]"
              />
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2.5 rounded-xl border border-[#d8d0c8] text-xs font-bold text-[#3a302a] hover:bg-[#faf5ee]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleImport}
                disabled={loading}
                className="flex-1 py-2.5 rounded-xl bg-[#c2652a] hover:bg-[#a8521d] text-white text-xs font-bold shadow-sm transition-all"
              >
                {loading ? "Importing..." : "Process Import"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
