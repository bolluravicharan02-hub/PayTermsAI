import React, { useState } from "react";
import { AIInsightItem, Buyer } from "../types";
import { api } from "../api";

interface AIInsightsViewProps {
  insights: AIInsightItem[];
  buyers: Buyer[];
  onStartNegotiation: (buyer: Buyer) => void;
  setActiveView: (view: string) => void;
  onRefreshInsights: () => void;
}

export const AIInsightsView: React.FC<AIInsightsViewProps> = ({
  insights,
  buyers,
  onStartNegotiation,
  setActiveView,
  onRefreshInsights,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const categories = [
    { id: "all", label: "All Insights" },
    { id: "negotiation", label: "Negotiation Opps" },
    { id: "risk", label: "Counterparty Risk" },
    { id: "cashflow", label: "Cash Flow & Runway" },
    { id: "overdue", label: "Overdue Alerts" },
  ];

  const filtered = insights.filter(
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

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#d8d0c8]/60 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold tracking-wider uppercase text-[#c2652a]">
              Proactive Treasury Intelligence
            </span>
            <span className="text-xs text-[#9a9088]">•</span>
            <span className="text-xs text-[#78706a]">{insights.length} Signals Monitored</span>
          </div>
          <h1 className="font-['EB_Garamond',serif] text-3xl sm:text-4xl font-bold text-[#3a302a] tracking-tight mt-0.5">
            AI Insights & Recommendations
          </h1>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-white rounded-2xl border border-[#d8d0c8] shadow-2xs">
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => setSelectedCategory(c.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                selectedCategory === c.id
                  ? "bg-[#c2652a] text-white shadow-2xs"
                  : "text-[#605850] hover:text-[#3a302a]"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {/* Insights Cards List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((ins) => {
          const targetBuyer = buyers.find((b) => b.id === ins.buyer_id) || buyers[0];
          return (
            <div
              key={ins.id}
              className="p-6 rounded-3xl bg-white border border-[#d8d0c8]/80 shadow-xs hover:border-[#c2652a] transition-all flex flex-col justify-between space-y-4"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-[#fbe8d8] text-[#c2652a] flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-[18px]">
                        {ins.category === "negotiation"
                          ? "handshake"
                          : ins.category === "risk"
                          ? "shield"
                          : ins.category === "overdue"
                          ? "warning"
                          : "trending_up"}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-['EB_Garamond',serif] text-xl font-bold text-[#3a302a]">
                        {ins.title}
                      </h3>
                      <span className="text-[10px] uppercase font-bold text-[#78706a]">
                        {ins.category} Intelligence
                      </span>
                    </div>
                  </div>

                  <span
                    className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                      ins.severity === "high"
                        ? "bg-red-100 text-red-800"
                        : ins.severity === "medium"
                        ? "bg-amber-100 text-amber-800"
                        : "bg-blue-100 text-blue-800"
                    }`}
                  >
                    {ins.severity} priority
                  </span>
                </div>

                <p className="text-xs text-[#3a302a] leading-relaxed mt-3 font-medium">
                  {ins.explanation}
                </p>

                <div className="mt-3 p-3 rounded-2xl bg-[#faf5ee] border border-[#d8d0c8]/50 text-xs">
                  <span className="text-[10px] uppercase font-bold text-[#78706a] block">
                    Supporting Data Evidence
                  </span>
                  <span className="font-mono text-[#3a302a] font-semibold mt-0.5 block">
                    {ins.supporting_metrics}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-[#d8d0c8]/40">
                <button
                  onClick={() => handleDismiss(ins.id)}
                  className="text-xs text-[#78706a] hover:text-[#3a302a] font-medium"
                >
                  Dismiss Signal
                </button>

                <button
                  onClick={() => {
                    if (ins.action_type === "negotiate") {
                      onStartNegotiation(targetBuyer);
                    } else if (ins.action_type === "review_invoices") {
                      setActiveView("invoices");
                    } else if (ins.action_type === "draw_credit") {
                      setActiveView("cash-flow");
                    } else {
                      setActiveView("buyers");
                    }
                  }}
                  className="px-4 py-1.5 rounded-xl bg-[#c2652a] hover:bg-[#a8521d] text-white text-xs font-bold shadow-2xs transition-all flex items-center gap-1.5"
                >
                  <span>{ins.action_label}</span>
                  <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
