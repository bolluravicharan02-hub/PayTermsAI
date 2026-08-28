import React, { useState, useRef, useEffect } from "react";
import {
  Search,
  Bell,
  Plus,
  Moon,
  Sun,
  Shield,
  Menu,
  X,
  Upload,
  Sparkles,
  ArrowRight
} from "lucide-react";
import { User, AIInsightItem, Buyer } from "../types";

interface HeaderProps {
  user?: User | null;
  currentUser?: User | null;
  activeView: string;
  setActiveView: (view: string) => void;
  insights?: AIInsightItem[];
  buyers?: Buyer[];
  theme?: "light" | "dark";
  onToggleTheme?: (theme?: "light" | "dark") => void;
  onOpenNewNegotiation?: () => void;
  onStartNegotiation?: (buyer?: Buyer) => void;
  onOpenImportModal?: () => void;
  onOpenImport?: () => void;
  onSelectBuyer?: (buyer: Buyer) => void;
  onViewLanding?: () => void;
  onOpenLogin?: () => void;
  onLogout?: () => void;
  onOpenNewInvoice?: () => void;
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
  onOpenLogin,
  onLogout,
  onOpenNewInvoice,
  geminiConnected = true,
}) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const notifRef = useRef<HTMLDivElement>(null);

  const activeUser = currentUser || user || null;
  const safeInsights = Array.isArray(insights) ? insights : [];
  const handleOpenNegotiation = onOpenNewNegotiation || onStartNegotiation || (() => setActiveView("negotiation"));
  const handleOpenImport = onOpenImportModal || onOpenImport || (() => {});
  const isDarkMode = theme === "dark";

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleToggleMode = () => {
    if (onToggleTheme) {
      onToggleTheme(isDarkMode ? "light" : "dark");
    }
  };

  const handleCreateAction = () => {
    if (onOpenNewInvoice) {
      onOpenNewInvoice();
    } else if (activeView === "invoices") {
      // Trigger new invoice
      const btn = document.getElementById("create-invoice-btn");
      if (btn) btn.click();
    } else {
      setActiveView("invoices");
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-[#faf9f6]/95 backdrop-blur-md border-b border-[#E5E1D8] px-4 md:px-8 py-3.5 flex items-center justify-between transition-colors">
      {/* Mobile Brand / View Title */}
      <div className="flex items-center gap-3 md:hidden">
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-1.5 rounded-lg border border-[#E5E1D8] bg-white text-[#1a1c1a] cursor-pointer"
          aria-label="Toggle navigation menu"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-[#84340e] text-white flex items-center justify-center">
            <Shield className="w-4 h-4" />
          </div>
          <span className="font-extrabold text-sm text-[#1a1c1a]">PayTerms AI</span>
        </div>
      </div>

      {/* Desktop Breadcrumb / Left Section */}
      <div className="hidden md:flex items-center gap-4">
        {/* Subtle AI Engine Live Indicator */}
        <div className="flex items-center gap-2 text-xs text-[#6B665F]">
          <span className="w-2 h-2 rounded-full bg-[#2d5738]" />
          <span className="font-semibold text-[#1a1c1a]">AI Engine Active</span>
          <span className="text-[#dcc1b7]">·</span>
          <span>SME Working Capital Copilot</span>
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-3">
        {/* Search Input / Quick Search */}
        <div className="relative hidden sm:block">
          <label htmlFor="global-search" className="sr-only">
            Search buyers or invoices
          </label>
          <div className="relative flex items-center">
            <Search className="w-4 h-4 text-[#6B665F] absolute left-3 pointer-events-none" />
            <input
              id="global-search"
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && searchQuery.trim()) {
                  setActiveView("buyers");
                }
              }}
              className="w-48 lg:w-64 pl-9 pr-3 py-1.5 rounded-lg bg-white border border-[#E5E1D8] text-xs text-[#1a1c1a] placeholder:text-[#6B665F] focus:outline-none focus:border-[#84340e] focus:ring-1 focus:ring-[#84340e] transition-all"
            />
          </div>
        </div>

        {/* Notifications Bell */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="w-9 h-9 rounded-lg border border-[#E5E1D8] bg-white flex items-center justify-center text-[#6B665F] hover:text-[#1a1c1a] hover:bg-[#f4f3f1] transition-colors relative cursor-pointer"
            aria-label="View notifications"
          >
            <Bell className="w-4 h-4" />
            {safeInsights.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#84340e] text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                {safeInsights.length}
              </span>
            )}
          </button>

          {/* Notifications Dropdown */}
          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-xl border border-[#E5E1D8] p-4 z-50 animate-in fade-in zoom-in-95 duration-150">
              <div className="flex items-center justify-between pb-3 border-b border-[#E5E1D8] mb-3">
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-sm text-[#1a1c1a]">Recommendations Feed</h3>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#ffdbcf] text-[#84340e]">
                    {safeInsights.length} items
                  </span>
                </div>
                <button
                  onClick={() => {
                    setShowNotifications(false);
                    setActiveView("ai-insights");
                  }}
                  className="text-xs text-[#84340e] hover:underline font-semibold cursor-pointer"
                >
                  View All
                </button>
              </div>

              <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                {safeInsights.length === 0 ? (
                  <div className="p-6 text-center text-xs text-[#6B665F]">
                    No new alerts or recommendations.
                  </div>
                ) : (
                  safeInsights.map((ins) => (
                    <button
                      key={ins.id}
                      type="button"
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
                      className="w-full text-left p-3 rounded-xl bg-[#faf9f6] hover:bg-[#f4f3f1] border border-[#E5E1D8] cursor-pointer transition-colors"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-xs text-[#1a1c1a]">{ins.title}</span>
                        <span
                          className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded ${
                            ins.severity === "high"
                              ? "bg-[#ffeceb] text-[#B53D3D]"
                              : "bg-[#fcf4e8] text-[#84340e]"
                          }`}
                        >
                          {ins.severity}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#6B665F] line-clamp-2 leading-relaxed">
                        {ins.explanation}
                      </p>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Primary CTA: "+ New Invoice" */}
        <button
          onClick={handleCreateAction}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#84340e] hover:bg-[#6e2b0c] text-white text-xs font-bold shadow-xs transition-all active:scale-[0.98] cursor-pointer"
          aria-label="Create new invoice"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New Invoice</span>
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 top-[57px] z-40 bg-white p-4 flex flex-col justify-between md:hidden animate-in fade-in duration-150">
          <nav className="space-y-1.5">
            {[
              { id: "dashboard", label: "Home" },
              { id: "buyers", label: "Buyers" },
              { id: "invoices", label: "Invoices" },
              { id: "negotiation", label: "Negotiate" },
              { id: "cash-flow", label: "Cash Flow" },
              { id: "ai-insights", label: "AI Recommendations" },
              { id: "trade-credit", label: "Trade Credit Matrix" },
              { id: "reports", label: "Reports & Aging" },
              { id: "settings", label: "Settings" },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveView(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full text-left px-4 py-3 rounded-xl text-sm font-semibold cursor-pointer ${
                  activeView === item.id
                    ? "bg-[#84340e] text-white"
                    : "text-[#1a1c1a] hover:bg-[#f4f3f1]"
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="pt-4 border-t border-[#E5E1D8] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <img
                src={
                  activeUser?.avatar_url ||
                  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80"
                }
                alt="Alex Rivera"
                className="w-8 h-8 rounded-full object-cover"
              />
              <div>
                <p className="text-xs font-bold text-[#1a1c1a]">{activeUser?.name || "Alex Rivera"}</p>
                <p className="text-[10px] text-[#6B665F]">{activeUser?.role || "Admin"}</p>
              </div>
            </div>
            {onLogout && (
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onLogout();
                }}
                className="text-xs text-[#B53D3D] font-bold px-3 py-1.5 rounded-lg border border-[#fecaca] cursor-pointer"
              >
                Log Out
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
