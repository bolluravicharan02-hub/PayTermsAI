import React, { useState } from "react";
import {
  Sparkles,
  ArrowRight,
  TrendingUp,
  ShieldAlert,
  Clock,
  CheckCircle,
  X
} from "lucide-react";
import { AIInsightItem, Buyer } from "../types";
import { api } from "../api";
import { PrimaryButton, SecondaryButton, StatusBadge } from "./ui/DesignSystem";

interface AIInsightsViewProps {
  insights: AIInsightItem[];
  buyers: Buyer[];
  onStartNegotiation: (buyer: Buyer) => void;
  setActiveView: (view: string) => void;
  onRefreshInsights: () => void;
}

export const AIInsightsView: React.FC<AIInsightsViewProps> = ({
  insights = [],
  buyers = [],
  onStartNegotiation,
  setActiveView,
  onRefreshInsights,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const safeInsights = Array.isArray(insights) ? insights : [];
  const safeBuyers = Array.isArray(buyers) ? buyers : [];

  const categories = [
    { id: "all", label: "All Insights" },
    { id: "negotiation", label: "Negotiation Opps" },
    { id: "risk", label: "Counterparty Risk" },
    { id: "cashflow", label: "Cash Flow & Runway" },
  ];

  const filtered = safeInsights.filter(
    (ins) => selectedCategory === "all" || ins.category === selectedCategory
  );

  const handleDismiss = async (id: string) => {
    try {
      await api.dismissInsight(id);
      onRefreshInsights();
    } catch (err) {
      console.error("Failed to dismiss insight:", err);
    }
  };

  const handleAction = (ins: AIInsightItem) => {
    const targetBuyer =
      safeBuyers.find((b) => b.id === ins.buyer_id) ||
      safeBuyers.find((b) => ins.title.toLowerCase().includes(b.name.toLowerCase())) ||
      safeBuyers[0];

    if (ins.action_type === "negotiate" && targetBuyer) {
      onStartNegotiation(targetBuyer);
      setActiveView("negotiation");
    } else if (ins.action_type === "propose_discount") {
      setActiveView("trade-credit");
    } else if (ins.action_type === "review_invoices") {
      setActiveView("invoices");
    } else {
      setActiveView("payment-analysis");
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1a1c1a] tracking-tight">
            AI Recommendations & Insights
          </h1>
          <p className="text-xs sm:text-sm text-[#6B665F] mt-1">
            Proactive working capital signals, overdue alerts, and negotiation opportunities.
          </p>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 self-start sm:self-auto overflow-x-auto pb-1 sm:pb-0">
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => setSelectedCategory(c.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                selectedCategory === c.id
                  ? "bg-[#1a1c1a] text-white"
                  : "bg-white border border-[#E5E1D8] text-[#6B665F] hover:text-[#1a1c1a] hover:bg-[#f4f3f1]"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {/* Grid of Recommendation Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.length === 0 ? (
          <div className="md:col-span-2 p-12 text-center bg-white rounded-2xl border border-[#E5E1D8] space-y-3">
            <Sparkles className="w-8 h-8 text-[#6B665F] mx-auto" />
            <h3 className="text-sm font-bold text-[#1a1c1a]">All caught up!</h3>
            <p className="text-xs text-[#6B665F]">No active alerts for this category.</p>
          </div>
        ) : (
          filtered.map((ins) => (
            <div
              key={ins.id}
              className="p-6 rounded-2xl bg-white border border-[#E5E1D8] flex flex-col justify-between space-y-4 hover:border-[#84340e]/40 transition-colors"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#84340e]">
                      {ins.category} Intelligence
                    </span>
                    <h3 className="text-base font-bold text-[#1a1c1a]">{ins.title}</h3>
                  </div>

                  <StatusBadge
                    status={
                      ins.severity === "high"
                        ? "High Exposure"
                        : ins.severity === "medium"
                        ? "Needs Attention"
                        : "Healthy"
                    }
                  />
                </div>

                <p className="text-xs text-[#1a1c1a] leading-relaxed font-medium">
                  {ins.explanation}
                </p>

                {ins.supporting_metrics && (
                  <div className="p-2.5 rounded-lg bg-[#faf9f6] border border-[#E5E1D8] text-[11px] font-mono text-[#6B665F]">
                    {ins.supporting_metrics}
                  </div>
                )}
              </div>

              {/* Bottom Actions */}
              <div className="flex items-center justify-between pt-3 border-t border-[#E5E1D8]">
                <button
                  onClick={() => handleDismiss(ins.id)}
                  className="text-xs text-[#6B665F] hover:text-[#1a1c1a] font-medium cursor-pointer"
                >
                  Dismiss
                </button>

                <PrimaryButton
                  size="sm"
                  onClick={() => handleAction(ins)}
                  icon={ArrowRight}
                  iconPosition="right"
                >
                  {ins.action_label || "Take Action"}
                </PrimaryButton>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
