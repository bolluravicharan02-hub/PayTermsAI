import React, { useState, useRef, useEffect } from "react";
import {
  Home,
  Users,
  FileText,
  Handshake,
  TrendingUp,
  MoreHorizontal,
  Lightbulb,
  Scale,
  BarChart3,
  FileSearch,
  CheckSquare,
  Settings as SettingsIcon,
  LogOut,
  Moon,
  Sun,
  Shield,
  ChevronDown,
} from "lucide-react";
import { User, Organization } from "../types";
import { isClerkConfigured, UserButton } from "../lib/clerk";

interface SidebarProps {
  activeView: string;
  setActiveView: (view: string) => void;
  user?: User | null;
  currentUser?: User | null;
  currentOrg?: Organization | null;
  invoicesCount?: number;
  buyersCount?: number;
  insightsCount?: number;
  overdueCount?: number;
  onLogout?: () => void;
  isDark?: boolean;
  toggleDark?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeView,
  setActiveView,
  user,
  currentUser,
  currentOrg,
  invoicesCount = 0,
  buyersCount = 0,
  insightsCount = 0,
  overdueCount = 0,
  onLogout,
  isDark,
  toggleDark,
}) => {
  const activeUser = currentUser || user || null;
  const [moreOpen, setMoreOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  // Close menus on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(event.target as Node)) {
        setMoreOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const primaryNavItems = [
    { id: "dashboard", label: "Home", icon: Home, badge: null },
    {
      id: "buyers",
      label: "Buyers",
      icon: Users,
      badge: buyersCount !== undefined ? String(buyersCount) : "0",
    },
    {
      id: "invoices",
      label: "Invoices",
      icon: FileText,
      badge: invoicesCount !== undefined ? String(invoicesCount) : "0",
      badgeColor: "bg-[#f4f3f1] text-[#6B665F]",
    },
    { id: "negotiation", label: "Negotiate", icon: Handshake, badge: null },
    { id: "cash-flow", label: "Cash Flow", icon: TrendingUp, badge: null },
  ];

  const secondaryNavItems = [
    { id: "ai-insights", label: "AI Insights", icon: Lightbulb, badge: insightsCount > 0 ? `${insightsCount}` : null },
    { id: "trade-credit", label: "Trade Credit", icon: Scale, badge: null },
    { id: "reports", label: "Reports & Aging", icon: BarChart3, badge: null },
    { id: "contracts", label: "Contract OCR", icon: FileSearch, badge: null },
    { id: "proposals", label: "Proposals", icon: CheckSquare, badge: null },
    { id: "settings", label: "Settings", icon: SettingsIcon, badge: null },
  ];

  const isMoreActive = secondaryNavItems.some((item) => activeView === item.id);

  return (
    <aside className="w-64 shrink-0 hidden md:flex flex-col justify-between bg-[#faf9f6] border-r border-[#E5E1D8] h-full p-4 select-none relative z-30">
      <div className="space-y-6">
        {/* Brand Logo */}
        <div
          onClick={() => setActiveView("dashboard")}
          className="flex items-center gap-2.5 px-2 py-1.5 cursor-pointer group"
        >
          <div className="w-8 h-8 rounded-lg bg-[#84340e] text-white flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform">
            <Shield className="w-5 h-5 fill-white/20" />
          </div>
          <div>
            <h1 className="text-base font-extrabold tracking-tight text-[#1a1c1a] flex items-center gap-1">
              PayTerms <span className="text-[#84340e]">AI</span>
            </h1>
          </div>
        </div>

        {/* Primary Navigation */}
        <nav className="space-y-1" aria-label="Main Navigation">
          {primaryNavItems.map((item) => {
            const isActive = activeView === item.id || (item.id === "buyers" && activeView === "payment-analysis");
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setActiveView(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                  isActive
                    ? "bg-[#e9e8e5] text-[#1a1c1a] font-bold"
                    : "text-[#6B665F] hover:text-[#1a1c1a] hover:bg-[#f4f3f1]"
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={`w-4 h-4 transition-colors ${
                      isActive ? "text-[#1a1c1a]" : "text-[#6B665F]"
                    }`}
                  />
                  <span>{item.label}</span>
                </div>

                {item.badge && (
                  <span
                    className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                      item.badgeColor || "bg-[#E5E1D8] text-[#1a1c1a]"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}

          {/* "More" expandable / dropdown item */}
          <div className="relative" ref={moreRef}>
            <button
              onClick={() => setMoreOpen(!moreOpen)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                isMoreActive || moreOpen
                  ? "bg-[#e9e8e5] text-[#1a1c1a]"
                  : "text-[#6B665F] hover:text-[#1a1c1a] hover:bg-[#f4f3f1]"
              }`}
            >
              <div className="flex items-center gap-3">
                <MoreHorizontal className="w-4 h-4 text-[#6B665F]" />
                <span>More</span>
              </div>
              <ChevronDown
                className={`w-3.5 h-3.5 text-[#6B665F] transition-transform ${
                  moreOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {/* Dropdown Menu */}
            {moreOpen && (
              <div className="mt-1 py-1.5 px-1 bg-white rounded-xl border border-[#E5E1D8] shadow-md space-y-0.5 animate-in fade-in zoom-in-95 duration-100">
                {secondaryNavItems.map((item) => {
                  const isActive = activeView === item.id;
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveView(item.id);
                        setMoreOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        isActive
                          ? "bg-[#84340e] text-white"
                          : "text-[#6B665F] hover:text-[#1a1c1a] hover:bg-[#f4f3f1]"
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <Icon className="w-3.5 h-3.5" />
                        <span>{item.label}</span>
                      </div>
                      {item.badge && (
                        <span
                          className={`text-[10px] font-bold px-1.5 py-0.2 rounded-full ${
                            isActive ? "bg-white/20 text-white" : "bg-[#ffdbcf] text-[#84340e]"
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </nav>
      </div>

      {/* User Profile & Account Footer */}
      <div className="relative pt-3 border-t border-[#E5E1D8]" ref={userMenuRef}>
        <div
          onClick={() => setUserMenuOpen(!userMenuOpen)}
          className="p-2 rounded-xl bg-white border border-[#E5E1D8] flex items-center justify-between gap-2.5 cursor-pointer hover:border-[#84340e]/40 transition-colors"
        >
          <div className="flex items-center gap-2.5 overflow-hidden">
            {isClerkConfigured ? (
              <div className="shrink-0">
                <UserButton
                  afterSignOutUrl="/"
                  appearance={{
                    elements: {
                      userButtonAvatarBox: "w-8 h-8 rounded-full border border-[#E5E1D8]",
                    },
                  }}
                />
              </div>
            ) : (
              <img
                src={
                  activeUser?.avatar_url ||
                  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80"
                }
                alt={activeUser?.name || "User Avatar"}
                className="w-8 h-8 rounded-full object-cover shrink-0 border border-[#E5E1D8]"
              />
            )}
            <div className="overflow-hidden">
              <div className="text-xs font-bold text-[#1a1c1a] truncate">
                {activeUser?.name || "Alex Rivera"}
              </div>
              <div className="text-[11px] text-[#6B665F] capitalize truncate">
                {activeUser?.role || "Admin"}
              </div>
            </div>
          </div>
          <ChevronDown className="w-3.5 h-3.5 text-[#6B665F] shrink-0" />
        </div>

        {/* User Popover */}
        {userMenuOpen && (
          <div className="absolute bottom-16 left-0 right-0 p-1.5 bg-white rounded-xl border border-[#E5E1D8] shadow-lg space-y-1 animate-in fade-in duration-100 z-50">
            <button
              onClick={() => {
                setActiveView("settings");
                setUserMenuOpen(false);
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-[#1a1c1a] hover:bg-[#f4f3f1] rounded-lg cursor-pointer"
            >
              <SettingsIcon className="w-3.5 h-3.5 text-[#6B665F]" />
              <span>Workspace Settings</span>
            </button>
            {toggleDark && (
              <button
                onClick={toggleDark}
                className="w-full flex items-center justify-between px-3 py-2 text-xs font-medium text-[#1a1c1a] hover:bg-[#f4f3f1] rounded-lg cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  {isDark ? (
                    <Sun className="w-3.5 h-3.5 text-amber-500" />
                  ) : (
                    <Moon className="w-3.5 h-3.5 text-[#6B665F]" />
                  )}
                  <span>Theme ({isDark ? "Dark" : "Light"})</span>
                </div>
              </button>
            )}
            {onLogout && (
              <button
                onClick={() => {
                  setUserMenuOpen(false);
                  onLogout();
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-[#B53D3D] hover:bg-[#ffeceb] rounded-lg cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Log out</span>
              </button>
            )}
          </div>
        )}
      </div>
    </aside>
  );
};
