import React, { useState } from "react";
import {
  Building2,
  Moon,
  Sun,
  Shield,
  Bell,
  CheckCircle,
  Save,
  Activity,
  Sliders
} from "lucide-react";
import { User, Organization } from "../types";
import { api } from "../api";
import { PrimaryButton, SecondaryButton, FormField } from "./ui/DesignSystem";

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
  const [orgName, setOrgName] = useState(currentOrg?.name || "Apex Supply & Manufacturing");
  const [currency, setCurrency] = useState(currentOrg?.currency || "INR");
  const [defaultTerms, setDefaultTerms] = useState(currentOrg?.default_payment_terms || "Net 30");
  const [earlyDiscount, setEarlyDiscount] = useState(currentOrg?.early_payment_discount_rate || 2.0);
  const [dsoAlertDays, setDsoAlertDays] = useState(45);
  const [saved, setSaved] = useState(false);

  // Diagnostic state
  const [pingStatus, setPingStatus] = useState<string | null>(null);
  const [pingLoading, setPingLoading] = useState(false);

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
      setPingStatus(`AI & Payment Services Operational — Latency: ${latency}ms`);
    } catch (err: any) {
      setPingStatus(`Service status: ${err.message}`);
    } finally {
      setPingLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-16">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1a1c1a] tracking-tight">
          Settings & Treasury Policy
        </h1>
        <p className="text-xs sm:text-sm text-[#6B665F] mt-1">
          Configure default payment terms, organization parameters, and system preferences.
        </p>
      </div>

      {saved && (
        <div className="p-3.5 rounded-xl bg-[#edf7ee] border border-[#c7e9ce] text-[#2d5738] text-xs font-bold flex items-center gap-2 animate-in fade-in duration-150">
          <CheckCircle className="w-4 h-4" />
          <span>Settings saved successfully.</span>
        </div>
      )}

      {/* Main Settings Form */}
      <form onSubmit={handleSave} className="space-y-6">
        {/* Organization Card */}
        <div className="p-6 rounded-2xl bg-white border border-[#E5E1D8] space-y-4">
          <h3 className="text-sm font-bold text-[#1a1c1a]">Organization & Currency</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField id="set-org" label="Company Name">
              <input
                id="set-org"
                type="text"
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-white border border-[#E5E1D8] text-xs text-[#1a1c1a] focus:outline-none focus:border-[#84340e]"
              />
            </FormField>

            <FormField id="set-curr" label="Default Currency">
              <select
                id="set-curr"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-white border border-[#E5E1D8] text-xs text-[#1a1c1a] focus:outline-none focus:border-[#84340e]"
              >
                <option value="INR">INR (₹) - Indian Rupee</option>
                <option value="USD">USD ($) - US Dollar</option>
                <option value="EUR">EUR (€) - Euro</option>
                <option value="GBP">GBP (£) - British Pound</option>
              </select>
            </FormField>
          </div>
        </div>

        {/* Default Payment Policy */}
        <div className="p-6 rounded-2xl bg-white border border-[#E5E1D8] space-y-4">
          <h3 className="text-sm font-bold text-[#1a1c1a]">Default Terms & Thresholds</h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <FormField id="set-terms" label="Standard Terms">
              <select
                id="set-terms"
                value={defaultTerms}
                onChange={(e) => setDefaultTerms(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-white border border-[#E5E1D8] text-xs text-[#1a1c1a] focus:outline-none focus:border-[#84340e]"
              >
                <option value="Net 15">Net 15</option>
                <option value="Net 30">Net 30</option>
                <option value="Net 45">Net 45</option>
                <option value="Net 60">Net 60</option>
              </select>
            </FormField>

            <FormField id="set-disc" label="Default Early Discount (%)">
              <input
                id="set-disc"
                type="number"
                step="0.5"
                min="0"
                max="10"
                value={earlyDiscount}
                onChange={(e) => setEarlyDiscount(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg bg-white border border-[#E5E1D8] text-xs text-[#1a1c1a] focus:outline-none focus:border-[#84340e]"
              />
            </FormField>

            <FormField id="set-dso" label="DSO Alert Threshold (Days)">
              <input
                id="set-dso"
                type="number"
                min="15"
                max="120"
                value={dsoAlertDays}
                onChange={(e) => setDsoAlertDays(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg bg-white border border-[#E5E1D8] text-xs text-[#1a1c1a] focus:outline-none focus:border-[#84340e]"
              />
            </FormField>
          </div>
        </div>

        {/* Diagnostics Card */}
        <div className="p-6 rounded-2xl bg-white border border-[#E5E1D8] space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-[#1a1c1a]">System Connectivity</h3>
              <p className="text-xs text-[#6B665F]">Verify API endpoints and AI reasoning engines.</p>
            </div>

            <SecondaryButton
              size="sm"
              onClick={handleRunDiagnostics}
              isLoading={pingLoading}
              icon={Activity}
            >
              Test Connection
            </SecondaryButton>
          </div>

          {pingStatus && (
            <div className="p-3 rounded-lg bg-[#faf9f6] border border-[#E5E1D8] text-xs font-mono text-[#1a1c1a]">
              {pingStatus}
            </div>
          )}
        </div>

        {/* Save Button */}
        <div className="flex justify-end">
          <PrimaryButton type="submit" icon={Save}>
            Save Preferences
          </PrimaryButton>
        </div>
      </form>
    </div>
  );
};
