import {
  DashboardMetrics,
  Buyer,
  Invoice,
  Proposal,
  AIInsightItem,
  AnalysisOutput,
  NegotiationSession,
  NegotiationStrategy,
  CashFlowForecast,
  User,
  Organization,
} from "./types";

export const api = {
  // Auth & Current User
  async login(email?: string, password?: string): Promise<{ token: string; user: User; organization: Organization }> {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    return res.json();
  },

  async register(data: { name: string; email: string; companyName: string; industry: string }): Promise<{ token: string; user: User; organization: Organization }> {
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  async getCurrentUser(): Promise<{ user: User; organization: Organization }> {
    const res = await fetch("/api/auth/me");
    return res.json();
  },

  // Dashboard
  async getDashboardData(): Promise<DashboardMetrics> {
    const res = await fetch("/api/dashboard/metrics");
    return res.json();
  },

  async getDashboardMetrics(): Promise<DashboardMetrics> {
    const res = await fetch("/api/dashboard/metrics");
    return res.json();
  },

  // Buyers
  async getBuyers(params?: { search?: string; risk?: string; sort?: string }): Promise<Buyer[]> {
    const query = new URLSearchParams(params as any).toString();
    const res = await fetch(`/api/buyers?${query}`);
    const data = await res.json();
    return data.buyers || [];
  },

  async getBuyer(id: string): Promise<{ buyer: Buyer; invoices: Invoice[]; payments: any[]; negotiationSession?: NegotiationSession; proposals: Proposal[] }> {
    const res = await fetch(`/api/buyers/${id}`);
    return res.json();
  },

  async createBuyer(data: Partial<Buyer>): Promise<{ buyer: Buyer; success: boolean }> {
    const res = await fetch("/api/buyers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  async updateBuyer(id: string, data: Partial<Buyer>): Promise<{ buyer: Buyer; success: boolean }> {
    const res = await fetch(`/api/buyers/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  async deleteBuyer(id: string): Promise<{ success: boolean }> {
    const res = await fetch(`/api/buyers/${id}`, { method: "DELETE" });
    return res.json();
  },

  // Invoices
  async getInvoices(params?: { status?: string; buyer_id?: string; search?: string }): Promise<Invoice[]> {
    const query = new URLSearchParams(params as any).toString();
    const res = await fetch(`/api/invoices?${query}`);
    const data = await res.json();
    return data.invoices || [];
  },

  async createInvoice(data: Partial<Invoice>): Promise<{ invoice: Invoice; success: boolean }> {
    const res = await fetch("/api/invoices", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  async markInvoicePaid(id: string): Promise<{ invoice: Invoice; success: boolean }> {
    const res = await fetch(`/api/invoices/${id}/mark-paid`, { method: "PUT" });
    return res.json();
  },

  async importInvoicesCsv(rows: any[]): Promise<{ imported_count: number; invoices: Invoice[]; success: boolean }> {
    const res = await fetch("/api/invoices/import-csv", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rows }),
    });
    return res.json();
  },

  // AI Payment Term Analysis
  async runPaymentAnalysis(buyerId?: string): Promise<{ analysis: AnalysisOutput; buyer: Buyer; outstandingAmount: number }> {
    const res = await fetch("/api/analysis/run", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ buyerId }),
    });
    return res.json();
  },

  // Negotiation Copilot
  async getNegotiationSession(buyerId: string): Promise<{ session: NegotiationSession; buyer: Buyer; recentInvoices: Invoice[] }> {
    const res = await fetch(`/api/negotiation/session/${buyerId}`);
    return res.json();
  },

  async generateNegotiationStrategy(data: { buyerId: string; recommendedTerms?: string; objective?: string; constraints?: string }): Promise<{ strategy: NegotiationStrategy; buyer: Buyer }> {
    const res = await fetch("/api/negotiation/strategy", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  async generateNegotiationMessage(data: { buyerId: string; tone: string; proposedTerms?: string; customContext?: string }): Promise<{ message: { subject: string; to: string; body: string; tone: string; key_points_highlighted: string[] } }> {
    const res = await fetch("/api/negotiation/generate-message", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  async updateNegotiationSession(id: string, data: Partial<NegotiationSession>): Promise<{ session: NegotiationSession; success: boolean }> {
    const res = await fetch(`/api/negotiation/session/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  // Proposals
  async getProposals(): Promise<Proposal[]> {
    const res = await fetch("/api/proposals");
    const data = await res.json();
    return data.proposals || [];
  },

  async getProposal(id: string): Promise<{ proposal: Proposal; buyer: Buyer }> {
    const res = await fetch(`/api/proposals/${id}`);
    return res.json();
  },

  async createProposal(data: Partial<Proposal>): Promise<{ proposal: Proposal; success: boolean }> {
    const res = await fetch("/api/proposals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  async updateProposalStatus(id: string, status: string): Promise<{ proposal: Proposal; success: boolean }> {
    const res = await fetch(`/api/proposals/${id}/status`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    return res.json();
  },

  // Cash Flow
  async getCashFlowForecast(timeframe: "30D" | "90D" | "1Y" = "90D"): Promise<CashFlowForecast> {
    const res = await fetch(`/api/cashflow/forecast?timeframe=${timeframe}`);
    return res.json();
  },

  // Insights
  async getInsights(): Promise<AIInsightItem[]> {
    const res = await fetch("/api/insights");
    const data = await res.json();
    return data.insights || [];
  },

  async dismissInsight(id: string): Promise<{ success: boolean }> {
    const res = await fetch(`/api/insights/${id}`, { method: "DELETE" });
    return res.json();
  },

  // Reports
  async getAgingReport(): Promise<{ aging: any; total_outstanding: number }> {
    const res = await fetch("/api/reports/aging");
    return res.json();
  },

  // Health
  async getHealth(): Promise<{ status: string; gemini_configured: boolean; timestamp: string }> {
    const res = await fetch("/api/health");
    return res.json();
  },

  async checkHealth(): Promise<{ status: string; gemini_configured: boolean; timestamp: string }> {
    const res = await fetch("/api/health");
    return res.json();
  },
};
