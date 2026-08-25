import React, { useState } from "react";
import { User, AIInsightItem, Buyer } from "../types";

interface HeaderProps {
  user?: User | null;
  currentUser?: User | null;
  activeView: string;
  setActiveView?: (view: string) => void;
  insights?: AIInsightItem[];
  buyers?: Buyer[];
  theme?: "light" | "dark";
  onToggleTheme?: (theme: "light" | "dark") => void;
  onOpenNewNegotiation?: () => void;
  onStartNegotiation?: () => void;
  onOpenImportModal?: () => void;
  onOpenImport?: () => void;
  onSelectBuyer?: (buyer: Buyer) => void;
  onViewLanding?: () => void;
  geminiConnected?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  user,
  currentUser,
  activeView,
  setActiveView = (_view: string) => {},
  insights = [],
  buyers = [],
  theme = "light",
  onToggleTheme,
  onOpenNewNegotiation,
  onStartNegotiation,
  onOpenImportModal,
  onOpenImport,
  onSelectBuyer,
  onViewLanding,
  geminiConnected = true,
}) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const activeUser = currentUser || user || null;
  const safeInsights = Array.isArray(insights) ? insights : [];
  const handleOpenNegotiation = onOpenNewNegotiation || onStartNegotiation || (() => setActiveView("negotiation"));
  const handleOpenImport = onOpenImportModal || onOpenImport || (() => {});
  const isDarkMode = theme === "dark";

  const handleToggleMode = () => {
    if (onToggleTheme) {
      onToggleTheme(isDarkMode ? "light" : "dark");
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-[#faf5ee]/90 backdrop-blur-md border-b border-[#d8d0c8]/60 px-4 lg:px-8 py-3.5 flex items-center justify-between transition-all">
      {/* Left: Brand + Active View Breadcrumb */}
      <div className="flex items-center gap-3 lg:gap-6">
        <div 
          onClick={() => setActiveView("dashboard")}
          className="flex items-center gap-2.5 cursor-pointer group"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#c2652a] to-[#a8521d] flex items-center justify-center text-white shadow-sm shadow-[#c2652a]/20 group-hover:scale-105 transition-transform">
            <span className="material-symbols-outlined text-[20px]">account_balance_wallet</span>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-['EB_Garamond',serif] font-bold text-xl tracking-tight text-[#3a302a]">
                PayTerms
              </span>
              <span className="text-[10px] uppercase font-bold tracking-widest px-1.5 py-0.5 rounded bg-[#fbe8d8] text-[#c2652a]">
                AI
              </span>
            </div>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-2 text-sm text-[#605850]">
          <span className="text-[#9a9088]">/</span>
          <span className="font-medium capitalize text-[#3a302a]">
            {activeView.replace("-", " ")}
          </span>
        </div>
      </div>

      {/* Center: Live AI Engine Status Pill */}
      <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#f2ece4] border border-[#d8d0c8]/60 text-xs text-[#605850]">
        <span className={`w-2 h-2 rounded-full ${geminiConnected ? "bg-emerald-500 animate-pulse" : "bg-[#c2652a]"}`} />
        <span className="font-medium">
          {geminiConnected ? "Gemini 3.7 Flash Active" : "Deterministic Engine Ready"}
        </span>
        <span className="text-[#9a9088]">|</span>
        <span className="text-[#78706a]">Working Capital Optimization</span>
      </div>

      {/* Right: Actions, Notifications & Profile */}
      <div className="flex items-center gap-2.5 sm:gap-3.5">
        {onViewLanding && (
          <button
            onClick={onViewLanding}
            className="hidden xl:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#d8d0c8] bg-white text-xs font-semibold text-[#605850] hover:text-[#3a302a] hover:bg-[#f6f0e8] transition-colors"
          >
            <span className="material-symbols-outlined text-[15px]">public</span>
            <span>Product Overview</span>
          </button>
        )}

        <button
          onClick={handleOpenImport}
          className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#d8d0c8] bg-white text-xs font-semibold text-[#3a302a] hover:bg-[#f6f0e8] transition-colors shadow-xs"
        >
          <span className="material-symbols-outlined text-[16px]">upload_file</span>
          <span>Import Data</span>
        </button>

        <button
          onClick={handleOpenNegotiation}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#c2652a] text-white text-xs font-semibold hover:bg-[#a8521d] shadow-sm shadow-[#c2652a]/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
        >
          <span className="material-symbols-outlined text-[16px]">auto_awesome</span>
          <span>New Negotiation</span>
        </button>

        {/* Quick Theme Toggle Button */}
        <button
          onClick={handleToggleMode}
          className="w-9 h-9 rounded-lg border border-[#d8d0c8]/70 bg-white flex items-center justify-center text-[#605850] hover:text-[#c2652a] hover:bg-[#f6f0e8] transition-colors relative"
          title={isDarkMode ? "Switch to Default Light Theme" : "Switch to Obsidian Dark Theme"}
          aria-label="Toggle Theme"
        >
          <span className="material-symbols-outlined text-[19px] transition-transform duration-200 hover:rotate-12">
            {isDarkMode ? "dark_mode" : "light_mode"}
          </span>
        </button>

        {/* Notifications Bell */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="w-9 h-9 rounded-lg border border-[#d8d0c8]/70 bg-white flex items-center justify-center text-[#605850] hover:text-[#3a302a] hover:bg-[#f6f0e8] transition-colors relative"
            aria-label="Notifications"
          >
            <span className="material-symbols-outlined text-[19px]">notifications</span>
            {safeInsights.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#c2652a] text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                {safeInsights.length}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-xl border border-[#d8d0c8] p-4 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
              <div className="flex items-center justify-between pb-3 border-b border-[#d8d0c8]/50 mb-3">
                <div className="flex items-center gap-2">
                  <span className="font-['EB_Garamond',serif] font-bold text-lg text-[#3a302a]">
                    AI Intelligence Feed
                  </span>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#fbe8d8] text-[#c2652a]">
                    {safeInsights.length} alerts
                  </span>
                </div>
                <button
                  onClick={() => {
                    setShowNotifications(false);
                    setActiveView("ai-insights");
                  }}
                  className="text-xs text-[#c2652a] hover:underline font-medium"
                >
                  View All
                </button>
              </div>

              <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                {safeInsights.map((ins) => (
                  <div
                    key={ins.id}
                    onClick={() => {
                      setShowNotifications(false);
                      if (ins.action_type === "negotiate") {
                        const b = buyers.find((x) => x.id === ins.buyer_id);
                        if (b && onSelectBuyer) onSelectBuyer(b);
                        setActiveView("negotiation");
                      } else if (ins.action_type === "review_invoices") {
                        setActiveView("invoices");
                      } else {
                        setActiveView("ai-insights");
                      }
                    }}
                    className="p-3 rounded-xl bg-[#faf5ee] hover:bg-[#f2ece4] border border-[#d8d0c8]/50 cursor-pointer transition-colors"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold text-xs text-[#3a302a]">{ins.title}</span>
                      <span className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded ${
                        ins.severity === "high" ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-800"
                      }`}>
                        {ins.severity}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#605850] line-clamp-2 leading-relaxed">
                      {ins.explanation}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* User Profile */}
        <div className="relative">
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center gap-2 p-1 rounded-lg hover:bg-[#f2ece4] transition-colors"
          >
            <img
              src={activeUser?.avatar_url || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80"}
              alt={activeUser?.name || "Alex Sterling"}
              className="w-8 h-8 rounded-lg object-cover border border-[#d8d0c8]"
            />
            <div className="hidden md:block text-left">
              <div className="text-xs font-bold text-[#3a302a] leading-tight">
                {activeUser?.name || "Alex Sterling"}
              </div>
              <div className="text-[10px] text-[#78706a]">
                {activeUser?.title || "CFO & VP Finance"}
              </div>
            </div>
          </button>

          {showUserMenu && (
            <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-[#d8d0c8] py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
              <div className="px-4 py-2 border-b border-[#d8d0c8]/50">
                <p className="text-xs font-bold text-[#3a302a]">{activeUser?.name || "Alex Sterling"}</p>
                <p className="text-[11px] text-[#78706a] truncate">{activeUser?.email || "alex@apexindustrial.com"}</p>
              </div>
              <button
                onClick={() => {
                  setShowUserMenu(false);
                  setActiveView("settings");
                }}
                className="w-full px-4 py-2 text-left text-xs font-medium text-[#3a302a] hover:bg-[#faf5ee] flex items-center gap-2"
              >
                <span className="material-symbols-outlined text-[16px]">settings</span>
                <span>Account & Organization</span>
              </button>
              <button
                onClick={() => {
                  handleToggleMode();
                }}
                className="w-full px-4 py-2 text-left text-xs font-medium text-[#3a302a] hover:bg-[#faf5ee] flex items-center justify-between"
              >
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[16px] text-[#c2652a]">
                    {isDarkMode ? "dark_mode" : "light_mode"}
                  </span>
                  <span>Theme: {isDarkMode ? "Obsidian Dark" : "Executive Light"}</span>
                </div>
                <span className="text-[10px] font-bold text-[#78706a] uppercase px-1.5 py-0.5 rounded bg-[#faf5ee] border border-[#d8d0c8]/60">
                  Toggle
                </span>
              </button>
              <button
                onClick={() => {
                  setShowUserMenu(false);
                  setActiveView("reports");
                }}
                className="w-full px-4 py-2 text-left text-xs font-medium text-[#3a302a] hover:bg-[#faf5ee] flex items-center gap-2"
              >
                <span className="material-symbols-outlined text-[16px]">assessment</span>
                <span>Receivables Reports</span>
              </button>
              <div className="border-t border-[#d8d0c8]/50 my-1"></div>
              <button
                onClick={() => {
                  setShowUserMenu(false);
                  if (onViewLanding) onViewLanding();
                }}
                className="w-full px-4 py-2 text-left text-xs font-semibold text-[#c2652a] hover:bg-[#fbe8d8]/50 flex items-center gap-2"
              >
                <span className="material-symbols-outlined text-[16px]">logout</span>
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
