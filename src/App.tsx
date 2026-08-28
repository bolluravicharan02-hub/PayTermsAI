import React, { useState, useEffect, useCallback } from "react";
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
import { ProposalBuilderView, ProposalComposerData } from "./components/ProposalBuilderView";
import { BuyersView } from "./components/BuyersView";
import { InvoicesView } from "./components/InvoicesView";
import { CashFlowView } from "./components/CashFlowView";
import { AIInsightsView } from "./components/AIInsightsView";
import { ReportsView } from "./components/ReportsView";
import { SettingsView } from "./components/SettingsView";
import { LandingView } from "./components/LandingView";
import { ImportModal } from "./components/ImportModal";
import { ContractAnalyzerView } from "./components/ContractAnalyzerView";
import { TradeCreditMatrixView } from "./components/TradeCreditMatrixView";
import { LoginView } from "./components/LoginView";
import { ClerkSyncBridge } from "./components/ClerkSyncBridge";
import { triggerClerkSignOut, isClerkConfigured } from "./lib/clerk";

export default function App() {
  const [activeView, setActiveView] = useState<string>("dashboard");
  const [showLanding, setShowLanding] = useState<boolean>(false);
  const [showImportModal, setShowImportModal] = useState<boolean>(false);
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);
  const [proposalInitialData, setProposalInitialData] = useState<ProposalComposerData | null>(null);
  const [matrixInitialParams, setMatrixInitialParams] = useState<{ amount: number; days: number }>({
    amount: 100000,
    days: 90,
  });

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
  const [authChecking, setAuthChecking] = useState<boolean>(true);

  // Addressable Hash Routing Parser
  const parseRouteFromHash = useCallback((buyersList: Buyer[]) => {
    const hash = window.location.hash.replace(/^#\/?/, "");
    if (!hash) {
      setActiveView("dashboard");
      return;
    }

    const parts = hash.split("/").filter(Boolean);
    if (parts.length === 0) {
      setActiveView("dashboard");
      return;
    }

    const routeView = parts[0];
    const targetBuyerId = parts[1];

    if (routeView) {
      setActiveView(routeView);
    }

    if (targetBuyerId && buyersList.length > 0) {
      const matched = buyersList.find((b) => b.id === targetBuyerId);
      if (matched) {
        setSelectedBuyer(matched);
      }
    }
  }, []);

  // Update hash when view or selectedBuyer changes
  const updateHash = useCallback((view: string, buyer?: Buyer | null) => {
    try {
      if (view === "login") {
        window.location.hash = "/login";
      } else if (view === "payment-analysis" || view === "analysis" || view === "negotiation") {
        const bId = buyer?.id || selectedBuyer?.id;
        const normView = view === "analysis" ? "payment-analysis" : view;
        window.location.hash = bId ? `/${normView}/${bId}` : `/${normView}`;
      } else if (view === "dashboard") {
        window.location.hash = "/dashboard";
      } else {
        window.location.hash = `/${view}`;
      }
    } catch {
      // ignore
    }
  }, [selectedBuyer?.id]);

  // Fetch Protected Data only for authenticated session
  const fetchProtectedData = async (_user?: User) => {
    try {
      setLoading(true);
      const [dashRes, buyersRes, invRes, propRes, insRes] = await Promise.all([
        api.getDashboardData(),
        api.getBuyers(),
        api.getInvoices(),
        api.getProposals(),
        api.getInsights(),
      ]);

      setDashboardData(dashRes);
      setBuyers(buyersRes);
      setInvoices(invRes);
      setProposals(propRes);
      setInsights(insRes);

      if (buyersRes.length > 0 && !selectedBuyer) {
        setSelectedBuyer(buyersRes[0]);
      }

      // Sync route from initial URL hash if present
      parseRouteFromHash(buyersRes);
    } catch (err) {
      console.error("Failed to load protected application state:", err);
    } finally {
      setLoading(false);
    }
  };

  // Initial Auth Check and Data Hydration
  const initializeAuthAndData = async () => {
    try {
      setAuthChecking(true);
      const userRes = await api.getCurrentUser();
      if (userRes && userRes.user) {
        setCurrentUser(userRes.user);
        setCurrentOrg(userRes.organization);
        await fetchProtectedData(userRes.user);
        const currentHash = window.location.hash.replace(/^#\/?/, "");
        if (currentHash === "login" || currentHash === "signup" || !currentHash) {
          window.location.hash = "/dashboard";
          setActiveView("dashboard");
        }
      } else {
        setCurrentUser(null);
        setCurrentOrg(null);
        const currentHash = window.location.hash.replace(/^#\/?/, "");
        if (currentHash !== "login" && currentHash !== "signup") {
          window.location.hash = "/login";
        }
      }
    } catch (err) {
      console.warn("Authentication session check:", err);
      setCurrentUser(null);
      const currentHash = window.location.hash.replace(/^#\/?/, "");
      if (currentHash !== "login" && currentHash !== "signup") {
        window.location.hash = "/login";
      }
    } finally {
      setAuthChecking(false);
      setLoading(false);
    }
  };

  useEffect(() => {
    initializeAuthAndData();
  }, []);

  // Listen to external hash changes (e.g. browser back/forward buttons)
  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.replace(/^#\/?/, "");
      if (!currentUser) {
        if (hash !== "login" && hash !== "signup") {
          window.location.hash = "/login";
        }
        return;
      }
      if (hash === "login" || hash === "signup") {
        window.location.hash = "/dashboard";
        setActiveView("dashboard");
        return;
      }
      parseRouteFromHash(buyers);
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, [buyers, currentUser, parseRouteFromHash]);

  // Handlers for cross-component interactions
  const handleSelectBuyerForAnalysis = (buyer: Buyer) => {
    setSelectedBuyer(buyer);
    setActiveView("payment-analysis");
    updateHash("payment-analysis", buyer);
  };

  const handleStartNegotiation = (buyer: Buyer) => {
    setSelectedBuyer(buyer);
    setActiveView("negotiation");
    updateHash("negotiation", buyer);
  };

  const handleNavigateToMatrix = (amount?: number, days?: number) => {
    if (amount || days) {
      setMatrixInitialParams({
        amount: amount || 100000,
        days: days || 90,
      });
    }
    setActiveView("trade-credit");
    updateHash("trade-credit");
  };

  const handleDraftProposal = (buyer: Buyer, proposalData?: ProposalComposerData) => {
    setSelectedBuyer(buyer);
    if (proposalData) {
      setProposalInitialData(proposalData);
    } else {
      setProposalInitialData({
        recipient: buyer.contact_email,
        recipientName: buyer.contact_name,
        targetTerms: buyer.current_payment_terms === "Net 60" ? "Net 15 (2/10 Net 30)" : "30% Advance + Net 30",
        subject: `Commercial Payment Terms Restructuring Proposal — ${buyer.name}`,
        activeTab: "composer",
      });
    }
    setActiveView("proposals");
    updateHash("proposals", buyer);
  };

  const handleViewChange = (view: string) => {
    setActiveView(view);
    updateHash(view, selectedBuyer);
  };

  const handleMarkInvoicePaid = async (invoiceId: string) => {
    try {
      await api.markInvoicePaid(invoiceId);
      const [invRes, dashRes] = await Promise.all([api.getInvoices(), api.getDashboardData()]);
      setInvoices(invRes);
      setDashboardData(dashRes);
    } catch (err) {
      console.error("Failed to mark invoice as paid:", err);
    }
  };

  const handleLoginSuccess = async (authDataOrUser: any, possibleOrg?: Organization) => {
    let user: User;
    let org: Organization;

    if (authDataOrUser?.user && authDataOrUser?.organization) {
      user = authDataOrUser.user;
      org = authDataOrUser.organization;
    } else {
      user = authDataOrUser as User;
      org = possibleOrg as Organization;
    }

    if (!user) return;

    setCurrentUser(user);
    setCurrentOrg(org);
    setShowAuthModal(false);
    setShowLanding(false);
    await fetchProtectedData(user);
    const hash = window.location.hash.replace(/^#\/?/, "");
    if (hash === "login" || hash === "signup" || !hash) {
      setActiveView("dashboard");
      window.location.hash = "/dashboard";
    }
  };

  const handleLogout = async () => {
    try {
      if (isClerkConfigured) {
        await triggerClerkSignOut();
      }
    } catch (e) {
      console.warn("Clerk signout notice:", e);
    }
    try {
      await api.logout();
    } catch (e) {
      console.warn("Logout error:", e);
    }
    // Clear only authentication/session-specific client state and temporary UI caches
    setCurrentUser(null);
    setCurrentOrg(null);
    setDashboardData(null);
    setBuyers([]);
    setInvoices([]);
    setProposals([]);
    setInsights([]);
    setSelectedBuyer(null);
    setProposalInitialData(null);
    setShowAuthModal(false);
    setShowLanding(false);
    setShowImportModal(false);
    setActiveView("login");
    window.location.hash = "/login";
  };

  // Auth Checking Loading State: Prevents UI flashing before session is resolved
  if (authChecking) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#f6f0e8] text-[#3a302a] space-y-4">
        <div className="w-10 h-10 border-3 border-[#c2652a] border-t-transparent rounded-full animate-spin" />
        <p className="font-['EB_Garamond',serif] text-xl font-bold text-[#3a302a]">
          Loading your workspace...
        </p>
        <p className="text-xs text-[#6B665F] font-medium">
          Verifying security credentials and resolving active organization
        </p>
      </div>
    );
  }

  // Unauthenticated Gate: Show Login / Sign Up Dedicated View (Protected Route Guard)
  if (!currentUser) {
    const isSignup = window.location.hash.replace(/^#\/?/, "") === "signup";
    return (
      <div className="min-h-screen bg-[#fbf9f5] dark:bg-[#191512]">
        <ClerkSyncBridge
          currentUser={currentUser}
          onClerkUserSynced={handleLoginSuccess}
          onClerkSignedOut={handleLogout}
        />
        <LoginView
          isModal={false}
          onSuccess={handleLoginSuccess}
          initialMode={isSignup ? "signup" : "login"}
        />
      </div>
    );
  }

  // Organization Loading State: Wait until organization data is loaded before rendering dashboard
  if (currentUser && loading && !dashboardData) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#f6f0e8] text-[#3a302a] space-y-4">
        <div className="w-10 h-10 border-3 border-[#c2652a] border-t-transparent rounded-full animate-spin" />
        <p className="font-['EB_Garamond',serif] text-xl font-bold text-[#3a302a]">
          Loading your workspace...
        </p>
        <p className="text-xs text-[#6B665F] font-medium">
          Fetching authoritative data for {currentOrg?.name || "Enterprise Workspace"}
        </p>
      </div>
    );
  }

  if (showLanding) {
    return (
      <>
        <ClerkSyncBridge
          currentUser={currentUser}
          onClerkUserSynced={handleLoginSuccess}
          onClerkSignedOut={handleLogout}
        />
        <LandingView
          onEnterApp={() => setShowLanding(false)}
          onOpenLogin={() => setShowAuthModal(true)}
        />
        {showAuthModal && (
          <LoginView
            isModal={true}
            onSuccess={handleLoginSuccess}
            onCancel={() => setShowAuthModal(false)}
          />
        )}
      </>
    );
  }

  return (
    <div className="flex min-h-screen h-screen w-full bg-[#f6f0e8] text-[#3a302a] font-sans antialiased overflow-hidden selection:bg-[#fbe8d8] selection:text-[#c2652a]">
      <ClerkSyncBridge
        currentUser={currentUser}
        onClerkUserSynced={handleLoginSuccess}
        onClerkSignedOut={handleLogout}
      />
      {/* Skip to Main Content Link for Accessibility (WCAG AA) */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2.5 focus:bg-[#c2652a] focus:text-white focus:font-bold focus:rounded-xl focus:shadow-xl focus:outline-none"
      >
        Skip to main content
      </a>

      {/* Left Fixed Navigation Sidebar */}
      <Sidebar
        activeView={activeView}
        setActiveView={handleViewChange}
        invoicesCount={invoices.length}
        buyersCount={buyers.length}
        insightsCount={insights.length}
        currentUser={currentUser}
        currentOrg={currentOrg}
        onLogout={handleLogout}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {/* Top Header Bar */}
        <Header
          activeView={activeView}
          setActiveView={handleViewChange}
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
          onOpenLogin={() => setShowAuthModal(true)}
          onLogout={handleLogout}
        />

        {/* Dynamic Viewport Container */}
        <main id="main-content" tabIndex={-1} className="flex-1 overflow-y-auto px-4 sm:px-8 py-6 focus:outline-none">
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
                  setActiveView={handleViewChange}
                />
              )}

              {(activeView === "analysis" || activeView === "payment-analysis") && (
                <PaymentAnalysisView
                  buyers={buyers}
                  selectedBuyer={selectedBuyer}
                  onSelectBuyer={(b) => {
                    setSelectedBuyer(b);
                    updateHash("payment-analysis", b);
                  }}
                  onDraftProposal={handleDraftProposal}
                  onStartNegotiation={handleStartNegotiation}
                />
              )}

              {(activeView === "contracts" || activeView === "contract-analyzer") && (
                <ContractAnalyzerView
                  onNavigateToNegotiation={(buyerId, terms) => {
                    const matched = buyers.find((b) => b.id === buyerId) || buyers[0];
                    if (matched) setSelectedBuyer(matched);
                    setActiveView("negotiation");
                    updateHash("negotiation", matched);
                  }}
                  onNavigateToMatrix={handleNavigateToMatrix}
                />
              )}

              {(activeView === "trade-credit" || activeView === "matrix") && (
                <TradeCreditMatrixView
                  initialAmount={matrixInitialParams.amount}
                  initialDays={matrixInitialParams.days}
                  onNavigateToNegotiation={(buyerId, terms) => {
                    const matched = buyers.find((b) => b.id === buyerId) || buyers[0];
                    if (matched) setSelectedBuyer(matched);
                    setActiveView("negotiation");
                    updateHash("negotiation", matched);
                  }}
                />
              )}

              {activeView === "negotiation" && (
                <NegotiationCopilotView
                  buyers={buyers}
                  selectedBuyer={selectedBuyer}
                  onSelectBuyer={(b) => {
                    setSelectedBuyer(b);
                    updateHash("negotiation", b);
                  }}
                  onCreateProposal={handleDraftProposal}
                  onNavigateToMatrix={handleNavigateToMatrix}
                />
              )}

              {activeView === "proposals" && (
                <ProposalBuilderView
                  buyers={buyers}
                  selectedBuyer={selectedBuyer}
                  proposals={proposals}
                  initialData={proposalInitialData}
                  onSelectBuyer={(b) => {
                    setSelectedBuyer(b);
                    updateHash("proposals", b);
                  }}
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
                    const [inv, dash] = await Promise.all([api.getInvoices(undefined, true), api.getDashboardData()]);
                    setInvoices(inv);
                    setDashboardData(dash);
                  }}
                />
              )}

              {(activeView === "cash-flow" || activeView === "cashflow") && (
                <CashFlowView
                  buyers={buyers}
                  onStartNegotiation={handleStartNegotiation}
                  setActiveView={handleViewChange}
                />
              )}

              {(activeView === "insights" || activeView === "ai-insights") && (
                <AIInsightsView
                  insights={insights}
                  buyers={buyers}
                  onStartNegotiation={handleStartNegotiation}
                  setActiveView={handleViewChange}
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

      {/* Enterprise Authentication & Persona Switcher Modal */}
      {showAuthModal && (
        <LoginView
          isModal={true}
          onSuccess={handleLoginSuccess}
          onCancel={currentUser ? () => setShowAuthModal(false) : undefined}
        />
      )}
    </div>
  );
}
