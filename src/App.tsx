import React, { useState, useEffect } from "react";
import {
  DashboardData,
  Buyer,
  Invoice,
  Proposal,
  AIInsightItem,
  User,
  Organization,
  AnalysisOutput,
} from "./types";
import { api } from "./api";
import { Sidebar } from "./components/Sidebar";
import { Header } from "./components/Header";
import { DashboardView } from "./components/DashboardView";
import { PaymentAnalysisView } from "./components/PaymentAnalysisView";
import { NegotiationCopilotView } from "./components/NegotiationCopilotView";
import { ProposalBuilderView } from "./components/ProposalBuilderView";
import { BuyersView } from "./components/BuyersView";
import { InvoicesView } from "./components/InvoicesView";
import { CashFlowView } from "./components/CashFlowView";
import { AIInsightsView } from "./components/AIInsightsView";
import { ReportsView } from "./components/ReportsView";
import { SettingsView } from "./components/SettingsView";
import { LandingView } from "./components/LandingView";
import { ImportModal } from "./components/ImportModal";

export default function App() {
  const [activeView, setActiveView] = useState<string>("dashboard");
  const [showLanding, setShowLanding] = useState<boolean>(false);
  const [showImportModal, setShowImportModal] = useState<boolean>(false);
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    try {
      const saved = localStorage.getItem("payterms_theme");
      if (saved === "light" || saved === "dark") return saved;
    } catch {
      // fallback
    }
    return "light";
  });

  // Synchronize document theme class
  useEffect(() => {
    try {
      localStorage.setItem("payterms_theme", theme);
      if (theme === "dark") {
        document.documentElement.classList.add("dark");
        document.documentElement.setAttribute("data-theme", "dark");
      } else {
        document.documentElement.classList.remove("dark");
        document.documentElement.setAttribute("data-theme", "light");
      }
    } catch (e) {
      console.warn("Theme persistence notice:", e);
    }
  }, [theme]);

  const handleToggleTheme = (newTheme?: "light" | "dark") => {
    if (newTheme) {
      setTheme(newTheme);
    } else {
      setTheme((prev) => (prev === "light" ? "dark" : "light"));
    }
  };

  // App Data State
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [buyers, setBuyers] = useState<Buyer[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [insights, setInsights] = useState<AIInsightItem[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentOrg, setCurrentOrg] = useState<Organization | null>(null);
  const [selectedBuyer, setSelectedBuyer] = useState<Buyer | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Initial Load
  const fetchAllData = async () => {
    try {
      setLoading(true);
      const [dashRes, buyersRes, invRes, propRes, insRes, userRes] = await Promise.all([
        api.getDashboardData(),
        api.getBuyers(),
        api.getInvoices(),
        api.getProposals(),
        api.getInsights(),
        api.getCurrentUser(),
      ]);

      setDashboardData(dashRes);
      setBuyers(buyersRes);
      setInvoices(invRes);
      setProposals(propRes);
      setInsights(insRes);
      setCurrentUser(userRes.user);
      setCurrentOrg(userRes.organization);

      if (buyersRes.length > 0 && !selectedBuyer) {
        setSelectedBuyer(buyersRes[0]);
      }
    } catch (err) {
      console.error("Failed to load initial application state:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  // Handlers for cross-component interactions
  const handleSelectBuyerForAnalysis = (buyer: Buyer) => {
    setSelectedBuyer(buyer);
    setActiveView("analysis");
  };

  const handleStartNegotiation = (buyer: Buyer) => {
    setSelectedBuyer(buyer);
    setActiveView("negotiation");
  };

  const handleDraftProposal = (buyer: Buyer, analysis?: AnalysisOutput) => {
    setSelectedBuyer(buyer);
    setActiveView("proposals");
  };

  const handleMarkInvoicePaid = async (invoiceId: string) => {
    try {
      await api.markInvoicePaid(invoiceId);
      // Refresh state
      const [invRes, dashRes] = await Promise.all([api.getInvoices(), api.getDashboardData()]);
      setInvoices(invRes);
      setDashboardData(dashRes);
    } catch (err) {
      console.error("Failed to mark invoice as paid:", err);
    }
  };

  if (showLanding) {
    return <LandingView onEnterApp={() => setShowLanding(false)} />;
  }

  return (
    <div className="flex h-screen w-full bg-[#f6f0e8] text-[#3a302a] font-sans antialiased overflow-hidden selection:bg-[#fbe8d8] selection:text-[#c2652a]">
      {/* Left Fixed Navigation Sidebar */}
      <Sidebar
        activeView={activeView}
        setActiveView={setActiveView}
        insightsCount={insights.length}
        currentUser={currentUser}
        currentOrg={currentOrg}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {/* Top Header Bar */}
        <Header
          activeView={activeView}
          setActiveView={setActiveView}
          insights={insights}
          buyers={buyers}
          currentUser={currentUser}
          user={currentUser}
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onSelectBuyer={handleStartNegotiation}
          onOpenImport={() => setShowImportModal(true)}
          onOpenImportModal={() => setShowImportModal(true)}
          onStartNegotiation={() => {
            if (buyers.length > 0) handleStartNegotiation(selectedBuyer || buyers[0]);
          }}
          onViewLanding={() => setShowLanding(true)}
        />

        {/* Dynamic Viewport Container */}
        <main className="flex-1 overflow-y-auto px-4 sm:px-8 py-6">
          {loading && !dashboardData ? (
            <div className="flex flex-col items-center justify-center h-96 space-y-4">
              <div className="w-10 h-10 border-3 border-[#c2652a] border-t-transparent rounded-full animate-spin" />
              <p className="font-['EB_Garamond',serif] text-xl font-bold text-[#3a302a]">
                Initializing PayTerms AI Treasury Intelligence...
              </p>
            </div>
          ) : (
            <>
              {activeView === "dashboard" && (
                <DashboardView
                  metrics={dashboardData}
                  data={dashboardData}
                  buyers={buyers}
                  invoices={invoices}
                  insights={insights}
                  onSelectBuyerForAnalysis={handleSelectBuyerForAnalysis}
                  onAnalyzeBuyer={handleSelectBuyerForAnalysis}
                  onSelectBuyer={handleSelectBuyerForAnalysis}
                  onStartNegotiation={handleStartNegotiation}
                  onMarkInvoicePaid={handleMarkInvoicePaid}
                  setActiveView={setActiveView}
                />
              )}

              {(activeView === "analysis" || activeView === "payment-analysis") && (
                <PaymentAnalysisView
                  buyers={buyers}
                  selectedBuyer={selectedBuyer}
                  onSelectBuyer={setSelectedBuyer}
                  onDraftProposal={handleDraftProposal}
                  onStartNegotiation={handleStartNegotiation}
                />
              )}

              {activeView === "negotiation" && (
                <NegotiationCopilotView
                  buyers={buyers}
                  selectedBuyer={selectedBuyer}
                  onSelectBuyer={setSelectedBuyer}
                  onCreateProposal={handleDraftProposal}
                />
              )}

              {activeView === "proposals" && (
                <ProposalBuilderView
                  buyers={buyers}
                  selectedBuyer={selectedBuyer}
                  proposals={proposals}
                  onSelectBuyer={setSelectedBuyer}
                  onRefreshProposals={async () => {
                    const p = await api.getProposals();
                    setProposals(p);
                  }}
                />
              )}

              {activeView === "buyers" && (
                <BuyersView
                  buyers={buyers}
                  onSelectBuyer={setSelectedBuyer}
                  onAnalyzeBuyer={handleSelectBuyerForAnalysis}
                  onStartNegotiation={handleStartNegotiation}
                  onRefreshBuyers={async () => {
                    const b = await api.getBuyers();
                    setBuyers(b);
                  }}
                />
              )}

              {activeView === "invoices" && (
                <InvoicesView
                  invoices={invoices}
                  buyers={buyers}
                  onMarkInvoicePaid={handleMarkInvoicePaid}
                  onStartNegotiation={handleStartNegotiation}
                  onOpenImportModal={() => setShowImportModal(true)}
                  onRefreshInvoices={async () => {
                    const inv = await api.getInvoices();
                    setInvoices(inv);
                  }}
                />
              )}

              {(activeView === "cash-flow" || activeView === "cashflow") && (
                <CashFlowView
                  buyers={buyers}
                  onStartNegotiation={handleStartNegotiation}
                  setActiveView={setActiveView}
                />
              )}

              {(activeView === "insights" || activeView === "ai-insights") && (
                <AIInsightsView
                  insights={insights}
                  buyers={buyers}
                  onStartNegotiation={handleStartNegotiation}
                  setActiveView={setActiveView}
                  onRefreshInsights={async () => {
                    const ins = await api.getInsights();
                    setInsights(ins);
                  }}
                />
              )}

              {activeView === "reports" && (
                <ReportsView invoices={invoices} buyers={buyers} />
              )}

              {activeView === "settings" && (
                <SettingsView
                  currentUser={currentUser}
                  currentOrg={currentOrg}
                  theme={theme}
                  onThemeChange={handleToggleTheme}
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* CSV Import Modal */}
      <ImportModal
        isOpen={showImportModal}
        onClose={() => setShowImportModal(false)}
        buyers={buyers}
        onImportComplete={async () => {
          const [invRes, dashRes] = await Promise.all([api.getInvoices(), api.getDashboardData()]);
          setInvoices(invRes);
          setDashboardData(dashRes);
        }}
      />
    </div>
  );
}
