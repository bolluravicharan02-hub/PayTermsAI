import React from "react";
import { User, Organization } from "../types";

interface SidebarProps {
  activeView: string;
  setActiveView: (view: string) => void;
  user?: User | null;
  currentUser?: User | null;
  currentOrg?: Organization | null;
  insightsCount?: number;
  overdueCount?: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeView,
  setActiveView,
  user,
  currentUser,
  currentOrg,
  insightsCount = 4,
  overdueCount = 4,
}) => {
  const activeUser = currentUser || user || null;
  const isAnalysisActive = activeView === "payment-analysis" || activeView === "analysis";
  const isInsightsActive = activeView === "ai-insights" || activeView === "insights";

  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: "dashboard", badge: null },
    { id: "buyers", label: "Enterprise Buyers", icon: "corporate_fare", badge: "10" },
    { id: "invoices", label: "Invoices & Receivables", icon: "receipt_long", badge: overdueCount > 0 ? `${overdueCount} Late` : null, badgeColor: "bg-[#fce0e0] text-[#8c3c3c]" },
    { id: "payment-analysis", label: "Payment Analysis", icon: "analytics", badge: "AI" },
    { id: "negotiation", label: "Negotiation Copilot", icon: "handshake", badge: "Live" },
    { id: "proposals", label: "Proposals & Contracts", icon: "description", badge: null },
    { id: "cash-flow", label: "Cash Flow Command", icon: "monitoring", badge: null },
    { id: "ai-insights", label: "AI Insights Feed", icon: "lightbulb", badge: insightsCount > 0 ? `${insightsCount} New` : null, badgeColor: "bg-[#fbe8d8] text-[#c2652a]" },
    { id: "reports", label: "Aging & Reports", icon: "assessment", badge: null },
  ];

  return (
    <aside className="w-64 shrink-0 hidden md:flex flex-col justify-between bg-[#f2ece4] border-r border-[#d8d0c8]/70 min-h-[calc(100vh-61px)] p-4">
      <div className="space-y-6">
        {/* Navigation Group */}
        <div>
          <div className="px-3 mb-2 text-[11px] font-bold tracking-wider uppercase text-[#78706a]">
            Working Capital Hub
          </div>
          <nav className="space-y-1">
            {navItems.map((item) => {
              const isActive =
                activeView === item.id ||
                (item.id === "payment-analysis" && isAnalysisActive) ||
                (item.id === "ai-insights" && isInsightsActive);
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveView(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all group ${
                    isActive
                      ? "bg-[#c2652a] text-white shadow-sm shadow-[#c2652a]/25"
                      : "text-[#605850] hover:text-[#3a302a] hover:bg-[#e6e0d6]/70"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`material-symbols-outlined text-[19px] transition-transform group-hover:scale-110 ${
                        isActive ? "text-white" : "text-[#78706a] group-hover:text-[#3a302a]"
                      }`}
                    >
                      {item.icon}
                    </span>
                    <span className="truncate">{item.label}</span>
                  </div>

                  {item.badge && (
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        isActive
                          ? "bg-white/20 text-white"
                          : item.badgeColor || "bg-[#d8d0c8]/60 text-[#3a302a]"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Quick Simulator CTA Card */}
        <div className="p-3.5 rounded-2xl bg-gradient-to-br from-[#faf5ee] to-[#ece6dc] border border-[#d8d0c8]/80 shadow-2xs space-y-2">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-[#fbe8d8] text-[#c2652a] flex items-center justify-center">
              <span className="material-symbols-outlined text-[14px]">bolt</span>
            </div>
            <span className="text-xs font-bold text-[#3a302a]">Trapped Capital</span>
          </div>
          <p className="text-[11px] text-[#605850] leading-snug">
            You have <strong className="text-[#3a302a] font-bold">$1.24M</strong> locked in Net 60+ terms. Shifting 3 buyers to Net 15 recovers $340k in 30 days.
          </p>
          <button
            onClick={() => setActiveView("payment-analysis")}
            className="w-full py-1.5 px-3 rounded-lg bg-[#3a302a] text-white text-[11px] font-bold hover:bg-[#251f1b] transition-colors flex items-center justify-center gap-1.5"
          >
            <span>Run Term Analysis</span>
            <span className="material-symbols-outlined text-[13px]">arrow_forward</span>
          </button>
        </div>
      </div>

      {/* Footer Navigation */}
      <div className="pt-4 border-t border-[#d8d0c8]/60 space-y-1">
        <button
          onClick={() => setActiveView("settings")}
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
            activeView === "settings"
              ? "bg-[#c2652a] text-white"
              : "text-[#605850] hover:text-[#3a302a] hover:bg-[#e6e0d6]/70"
          }`}
        >
          <span className="material-symbols-outlined text-[19px]">settings</span>
          <span>Settings & Config</span>
        </button>

        <div className="p-2.5 rounded-xl bg-[#e6e0d6]/60 flex items-center gap-2.5 mt-2">
          <img
            src={user?.avatar_url || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80"}
            alt="User"
            className="w-7 h-7 rounded-lg object-cover"
          />
          <div className="overflow-hidden">
            <div className="text-[11px] font-bold text-[#3a302a] truncate">
              Apex Global Mfg
            </div>
            <div className="text-[10px] text-[#78706a] flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              <span>Enterprise Tier</span>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
};
