import React, { useState } from "react";
import { User, Organization } from "../types";
import { api } from "../api";

interface SettingsViewProps {
  currentUser: User | null;
  currentOrg: Organization | null;
  theme?: "light" | "dark";
  onThemeChange?: (theme: "light" | "dark") => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  currentUser,
  currentOrg,
  theme = "light",
  onThemeChange,
}) => {
  const [orgName, setOrgName] = useState(currentOrg?.name || "Apex Global Manufacturing & Supply");
  const [currency, setCurrency] = useState(currentOrg?.currency || "USD");
  const [defaultTerms, setDefaultTerms] = useState(currentOrg?.default_payment_terms || "Net 30");
  const [earlyDiscount, setEarlyDiscount] = useState(currentOrg?.early_payment_discount_rate || 2.0);
  const [aiAggressiveness, setAiAggressiveness] = useState(65); // 0 = gentle, 100 = assertive
  const [saved, setSaved] = useState(false);

  // Diagnostic state
  const [pingStatus, setPingStatus] = useState<string | null>(null);
  const [pingLoading, setPingLoading] = useState(false);

  const isDarkMode = theme === "dark";

  const handleSelectTheme = (newTheme: "light" | "dark") => {
    if (onThemeChange) {
      onThemeChange(newTheme);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleRunDiagnostics = async () => {
    setPingLoading(true);
    try {
      const start = Date.now();
      const res = await api.getHealth();
      const latency = Date.now() - start;
      setPingStatus(`Operational (200 OK) — Latency: ${latency}ms | Server timestamp: ${res.timestamp}`);
    } catch (err: any) {
      setPingStatus(`Connection Error: ${err.message}`);
    } finally {
      setPingLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-16">
      {/* Header */}
      <div className="border-b border-[#d8d0c8]/60 pb-4">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-bold tracking-wider uppercase text-[#c2652a]">
            System & Enterprise Preferences
          </span>
          <span className="text-xs text-[#9a9088]">•</span>
          <span className="text-xs text-[#78706a]">Role: {currentUser?.role || "Treasury Admin"}</span>
        </div>
        <h1 className="font-['EB_Garamond',serif] text-3xl sm:text-4xl font-bold text-[#3a302a] tracking-tight mt-0.5">
          Settings & Treasury Policy
        </h1>
      </div>

      {saved && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
          <span className="material-symbols-outlined text-emerald-600 text-[18px]">check_circle</span>
          <span>Organization settings and theme preferences saved successfully!</span>
        </div>
      )}

      {/* Theme & Display Appearance (User-Controlled Theme Toggle) */}
      <div className="p-6 rounded-3xl bg-white border border-[#d8d0c8]/70 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#d8d0c8]/50">
          <div>
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[#c2652a] text-[20px]">
                {isDarkMode ? "dark_mode" : "light_mode"}
              </span>
              <h2 className="font-['EB_Garamond',serif] text-xl font-bold text-[#3a302a]">
                Theme & Interface Appearance
              </h2>
            </div>
            <p className="text-xs text-[#605850] mt-0.5">
              Customize the visual palette for your treasury operations workspace.
            </p>
          </div>

          {/* Quick Toggle Switch */}
          <div className="flex items-center gap-3 self-start sm:self-auto bg-[#faf5ee] border border-[#d8d0c8]/60 px-3.5 py-1.5 rounded-2xl">
            <span className={`text-xs font-bold flex items-center gap-1 ${!isDarkMode ? "text-[#c2652a]" : "text-[#78706a]"}`}>
              <span className="material-symbols-outlined text-[16px]">light_mode</span>
              <span>Light</span>
            </span>

            <button
              type="button"
              role="switch"
              aria-checked={isDarkMode}
              onClick={() => handleSelectTheme(isDarkMode ? "light" : "dark")}
              className={`relative inline-flex h-6 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-hidden ${
                isDarkMode ? "bg-[#c2652a]" : "bg-[#d8d0c8]"
              }`}
            >
              <span className="sr-only">Toggle dark mode theme</span>
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out flex items-center justify-center ${
                  isDarkMode ? "translate-x-6" : "translate-x-0"
                }`}
              >
                <span className={`material-symbols-outlined text-[12px] ${isDarkMode ? "text-[#c2652a]" : "text-[#78706a]"}`}>
                  {isDarkMode ? "dark_mode" : "light_mode"}
                </span>
              </span>
            </button>

            <span className={`text-xs font-bold flex items-center gap-1 ${isDarkMode ? "text-[#c2652a]" : "text-[#78706a]"}`}>
              <span className="material-symbols-outlined text-[16px]">dark_mode</span>
              <span>Dark</span>
            </span>
          </div>
        </div>

        {/* Visual Theme Archetype Selector Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Option 1: Default Executive Light */}
          <div
            onClick={() => handleSelectTheme("light")}
            className={`cursor-pointer rounded-2xl p-4 border-2 transition-all relative flex flex-col justify-between ${
              !isDarkMode
                ? "border-[#c2652a] bg-[#faf5ee] shadow-sm shadow-[#c2652a]/15"
                : "border-[#d8d0c8]/60 bg-white hover:border-[#c2652a]/50"
            }`}
          >
            <div className="space-y-3">
              {/* Theme Mockup Visual Header */}
              <div className="h-20 rounded-xl bg-[#f6f0e8] border border-[#d8d0c8]/80 p-2.5 flex flex-col justify-between overflow-hidden shadow-inner">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-[#c2652a]" />
                    <div className="w-16 h-2 rounded-sm bg-[#3a302a]/70" />
                  </div>
                  <div className="w-8 h-2 rounded-sm bg-[#c2652a]/40" />
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  <div className="h-7 rounded bg-white border border-[#d8d0c8]/60 p-1 flex flex-col justify-center">
                    <div className="w-6 h-1 rounded bg-[#78706a]/50 mb-0.5" />
                    <div className="w-8 h-1.5 rounded bg-[#3a302a]" />
                  </div>
                  <div className="h-7 rounded bg-white border border-[#d8d0c8]/60 p-1 flex flex-col justify-center">
                    <div className="w-6 h-1 rounded bg-[#78706a]/50 mb-0.5" />
                    <div className="w-8 h-1.5 rounded bg-[#c2652a]" />
                  </div>
                  <div className="h-7 rounded bg-white border border-[#d8d0c8]/60 p-1 flex flex-col justify-center">
                    <div className="w-6 h-1 rounded bg-[#78706a]/50 mb-0.5" />
                    <div className="w-7 h-1.5 rounded bg-emerald-700" />
                  </div>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[18px] text-[#c2652a]">wb_sunny</span>
                    <span className="font-bold text-sm text-[#3a302a]">Default Executive Light</span>
                  </div>
                  {!isDarkMode && (
                    <span className="px-2 py-0.5 rounded-full bg-[#c2652a] text-white text-[10px] font-bold">
                      Active
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#605850] mt-1 leading-relaxed">
                  Warm linen and cream parchment palette with terracotta copper highlights, designed for optimal readability in well-lit treasury environments.
                </p>
              </div>
            </div>

            <div className="mt-3 pt-3 border-t border-[#d8d0c8]/50 flex items-center justify-between text-xs">
              <span className="text-[11px] text-[#78706a]">Light linen background (#faf5ee)</span>
              <span className={`font-bold ${!isDarkMode ? "text-[#c2652a]" : "text-[#78706a]"}`}>
                {!isDarkMode ? "Currently Enabled" : "Click to Apply"}
              </span>
            </div>
          </div>

          {/* Option 2: Executive Obsidian Dark */}
          <div
            onClick={() => handleSelectTheme("dark")}
            className={`cursor-pointer rounded-2xl p-4 border-2 transition-all relative flex flex-col justify-between ${
              isDarkMode
                ? "border-[#c2652a] bg-[#faf5ee] shadow-sm shadow-[#c2652a]/15"
                : "border-[#d8d0c8]/60 bg-white hover:border-[#c2652a]/50"
            }`}
          >
            <div className="space-y-3">
              {/* Theme Mockup Visual Header (Dark representation) */}
              <div className="h-20 rounded-xl bg-[#141210] border border-[#363029] p-2.5 flex flex-col justify-between overflow-hidden shadow-inner">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-[#e68340]" />
                    <div className="w-16 h-2 rounded-sm bg-[#f5eee6]/80" />
                  </div>
                  <div className="w-8 h-2 rounded-sm bg-[#e68340]/50" />
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  <div className="h-7 rounded bg-[#201c18] border border-[#363029] p-1 flex flex-col justify-center">
                    <div className="w-6 h-1 rounded bg-[#9c9187]/60 mb-0.5" />
                    <div className="w-8 h-1.5 rounded bg-[#f5eee6]" />
                  </div>
                  <div className="h-7 rounded bg-[#201c18] border border-[#363029] p-1 flex flex-col justify-center">
                    <div className="w-6 h-1 rounded bg-[#9c9187]/60 mb-0.5" />
                    <div className="w-8 h-1.5 rounded bg-[#e68340]" />
                  </div>
                  <div className="h-7 rounded bg-[#201c18] border border-[#363029] p-1 flex flex-col justify-center">
                    <div className="w-6 h-1 rounded bg-[#9c9187]/60 mb-0.5" />
                    <div className="w-7 h-1.5 rounded bg-emerald-400" />
                  </div>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[18px] text-[#c2652a]">bedtime</span>
                    <span className="font-bold text-sm text-[#3a302a]">Executive Obsidian Dark</span>
                  </div>
                  {isDarkMode && (
                    <span className="px-2 py-0.5 rounded-full bg-[#c2652a] text-white text-[10px] font-bold">
                      Active
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#605850] mt-1 leading-relaxed">
                  Deep slate charcoal canvas with warm neutral undertones and high-contrast amber accents, mitigating eye strain in low-light trading hours.
                </p>
              </div>
            </div>

            <div className="mt-3 pt-3 border-t border-[#d8d0c8]/50 flex items-center justify-between text-xs">
              <span className="text-[11px] text-[#78706a]">Obsidian charcoal background (#141210)</span>
              <span className={`font-bold ${isDarkMode ? "text-[#c2652a]" : "text-[#78706a]"}`}>
                {isDarkMode ? "Currently Enabled" : "Click to Apply"}
              </span>
            </div>
          </div>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Organization Information */}
        <div className="p-6 rounded-3xl bg-white border border-[#d8d0c8]/70 shadow-xs space-y-4">
          <h2 className="font-['EB_Garamond',serif] text-xl font-bold text-[#3a302a] pb-2 border-b border-[#d8d0c8]/50">
            Enterprise Profile
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="text-[11px] font-bold text-[#78706a] uppercase block mb-1">
                Legal Entity Name
              </label>
              <input
                type="text"
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#faf5ee] border border-[#d8d0c8] font-semibold text-[#3a302a]"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold text-[#78706a] uppercase block mb-1">
                Reporting Currency
              </label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#faf5ee] border border-[#d8d0c8] font-semibold text-[#3a302a]"
              >
                <option value="USD">USD ($) - United States Dollar</option>
                <option value="EUR">EUR (€) - Euro</option>
                <option value="GBP">GBP (£) - British Pound</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="text-[11px] font-bold text-[#78706a] uppercase block mb-1">
                Default Standard Terms
              </label>
              <select
                value={defaultTerms}
                onChange={(e) => setDefaultTerms(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#faf5ee] border border-[#d8d0c8] font-semibold text-[#3a302a]"
              >
                <option value="Net 15">Net 15</option>
                <option value="Net 30">Net 30</option>
                <option value="30% Adv + Net 30">30% Advance + Net 30</option>
              </select>
            </div>
            <div>
              <label className="text-[11px] font-bold text-[#78706a] uppercase block mb-1">
                Default Early Settlement Discount (%)
              </label>
              <input
                type="number"
                step="0.5"
                value={earlyDiscount}
                onChange={(e) => setEarlyDiscount(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-[#faf5ee] border border-[#d8d0c8] font-semibold text-[#3a302a]"
              />
            </div>
          </div>
        </div>

        {/* AI Strategy Engine Configuration */}
        <div className="p-6 rounded-3xl bg-white border border-[#d8d0c8]/70 shadow-xs space-y-4">
          <h2 className="font-['EB_Garamond',serif] text-xl font-bold text-[#3a302a] pb-2 border-b border-[#d8d0c8]/50">
            Gemini AI Strategy Calibration
          </h2>

          <div className="space-y-3 text-xs">
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-[11px] font-bold text-[#78706a] uppercase">
                  Negotiation Assertiveness
                </label>
                <span className="font-bold text-[#c2652a]">
                  {aiAggressiveness < 40
                    ? "Collaborative & Gentle"
                    : aiAggressiveness < 75
                    ? "Balanced Commercial Assertive"
                    : "High-Leverage Hardline"}
                </span>
              </div>
              <input
                type="range"
                min="10"
                max="100"
                value={aiAggressiveness}
                onChange={(e) => setAiAggressiveness(Number(e.target.value))}
                className="w-full accent-[#c2652a] cursor-pointer"
              />
              <p className="text-[11px] text-[#605850] mt-1">
                Calibrates how strongly the AI draft email leverages buyer late-payment records and fiscal quarter deadlines.
              </p>
            </div>

            <div className="p-3 rounded-2xl bg-[#faf5ee] border border-[#d8d0c8]/50 flex items-center justify-between">
              <div>
                <span className="font-bold text-[#3a302a] block">AI Model Engine</span>
                <span className="text-[11px] text-[#78706a]">
                  Gemini 3.7 Flash with Server-Side Failover & Deterministic Fallback
                </span>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                Connected
              </span>
            </div>
          </div>
        </div>

        {/* System Diagnostics */}
        <div className="p-6 rounded-3xl bg-white border border-[#d8d0c8]/70 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-[#d8d0c8]/50">
            <h2 className="font-['EB_Garamond',serif] text-xl font-bold text-[#3a302a]">
              Backend Infrastructure Health
            </h2>
            <button
              type="button"
              onClick={handleRunDiagnostics}
              disabled={pingLoading}
              className="px-3 py-1.5 rounded-xl border border-[#d8d0c8] bg-white hover:bg-[#f6f0e8] text-xs font-bold text-[#3a302a] flex items-center gap-1.5 transition-colors"
            >
              <span className={`material-symbols-outlined text-[16px] ${pingLoading ? "animate-spin text-[#c2652a]" : ""}`}>
                network_check
              </span>
              <span>Test API Link</span>
            </button>
          </div>

          {pingStatus && (
            <div className="p-3 rounded-2xl bg-[#faf5ee] border border-[#d8d0c8]/60 font-mono text-xs text-[#3a302a]">
              {pingStatus}
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-[#faf5ee]">
              <span className="text-[10px] text-[#78706a] block">Server Mode</span>
              <span className="font-bold text-[#3a302a]">Full-Stack Express</span>
            </div>
            <div className="p-3 rounded-xl bg-[#faf5ee]">
              <span className="text-[10px] text-[#78706a] block">API Port</span>
              <span className="font-bold text-[#3a302a]">3000 (Internal Ingress)</span>
            </div>
            <div className="p-3 rounded-xl bg-[#faf5ee]">
              <span className="text-[10px] text-[#78706a] block">Database State</span>
              <span className="font-bold text-emerald-700">Seeded (In-Memory + Synced)</span>
            </div>
            <div className="p-3 rounded-xl bg-[#faf5ee]">
              <span className="text-[10px] text-[#78706a] block">Active Theme</span>
              <span className="font-bold text-[#c2652a] capitalize">{theme} Mode</span>
            </div>
          </div>
        </div>

        {/* Submit */}
        <div className="flex justify-end gap-3 pt-2">
          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-[#c2652a] hover:bg-[#a8521d] text-white text-xs font-bold shadow-md shadow-[#c2652a]/20 transition-all"
          >
            Save Preferences
          </button>
        </div>
      </form>
    </div>
  );
};
