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
  AuthPersona,
  AuthResponse,
} from "./types";

// In-flight request deduplication map and response cache with TTL
const inFlightRequests = new Map<string, Promise<any>>();
const clientCache = new Map<string, { timestamp: number; data: any; ttl: number }>();

function getScopedKey(key: string): string {
  const token = typeof window !== "undefined" ? localStorage.getItem("payterms_auth_token") || "anon" : "anon";
  let orgId = "anon_org";
  try {
    const userStr = typeof window !== "undefined" ? localStorage.getItem("payterms_user") : null;
    if (userStr) {
      const u = JSON.parse(userStr);
      if (u && u.organization_id) orgId = u.organization_id;
    }
  } catch {
    // ignore
  }
  return `${orgId}:${token}:${key}`;
}

function getCachedData<T>(key: string): T | null {
  const scopedKey = getScopedKey(key);
  const cached = clientCache.get(scopedKey);
  if (cached && Date.now() - cached.timestamp < cached.ttl) {
    return cached.data as T;
  }
  if (cached) {
    clientCache.delete(scopedKey);
  }
  return null;
}

function setCachedData(key: string, data: any, ttlMs: number = 1000 * 60 * 5) {
  const scopedKey = getScopedKey(key);
  clientCache.set(scopedKey, { timestamp: Date.now(), data, ttl: ttlMs });
}

/**
 * Safe fetch helper that automatically injects Bearer auth tokens,
 * validates JSON responses, and avoids SyntaxError on HTML fallbacks.
 */
export async function safeFetchJson<T>(url: string, options?: RequestInit, fallback?: T): Promise<T> {
  try {
    const token = typeof window !== "undefined" ? localStorage.getItem("payterms_auth_token") : "";
    const reqHeaders = new Headers(options?.headers || {});
    
    if (token && !reqHeaders.has("Authorization")) {
      reqHeaders.set("Authorization", `Bearer ${token}`);
    }

    if (options?.body && !reqHeaders.has("Content-Type") && typeof options.body === "string") {
      reqHeaders.set("Content-Type", "application/json");
    }

    const res = await fetch(url, {
      ...options,
      headers: reqHeaders,
    });

    const contentType = res.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) {
      const text = await res.text();
      console.warn(`[API] Received non-JSON response from ${url} (status ${res.status}):`, text.slice(0, 100));
      if (fallback !== undefined) return fallback;
      throw new Error(`Expected JSON response from ${url} but received ${contentType || "HTML"}`);
    }
    const data = await res.json();
    return data as T;
  } catch (err) {
    console.error(`[API] Error fetching ${url}:`, err);
    if (fallback !== undefined) return fallback;
    throw err;
  }
}

export const api = {
  invalidateCache(pattern?: string) {
    if (!pattern) {
      clientCache.clear();
      inFlightRequests.clear();
      return;
    }
    for (const key of clientCache.keys()) {
      if (key.includes(pattern)) {
        clientCache.delete(key);
      }
    }
    for (const key of inFlightRequests.keys()) {
      if (key.includes(pattern)) {
        inFlightRequests.delete(key);
      }
    }
  },

  // Auth & Current User
  async getAuthConfig(): Promise<{ clerkPublishableKey: string; isClerkConfigured: boolean }> {
    return safeFetchJson<{ clerkPublishableKey: string; isClerkConfigured: boolean }>("/api/auth/config", undefined, {
      clerkPublishableKey: "",
      isClerkConfigured: false,
    });
  },

  async syncClerkUser(payload: {
    clerkUserId: string;
    email: string;
    name?: string;
    avatarUrl?: string;
    orgId?: string;
    orgName?: string;
    role?: string;
  }): Promise<AuthResponse> {
    api.invalidateCache();
    const res = await safeFetchJson<AuthResponse>("/api/auth/clerk-sync", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.token) {
      try {
        localStorage.setItem("payterms_auth_token", res.token);
        if (res.user) localStorage.setItem("payterms_user", JSON.stringify(res.user));
      } catch (e) {
        console.warn("Local storage auth notice:", e);
      }
    }
    return res;
  },

  async getPersonas(): Promise<AuthPersona[]> {
    const res = await safeFetchJson<{ personas: AuthPersona[] }>("/api/auth/personas", undefined, { personas: [] });
    return res.personas || [];
  },

  async login(payload: { email?: string; password?: string; personaId?: string; mfaCode?: string; rememberMe?: boolean }): Promise<AuthResponse> {
    api.invalidateCache();
    const res = await safeFetchJson<AuthResponse>("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.token) {
      try {
        localStorage.setItem("payterms_auth_token", res.token);
        if (res.user) localStorage.setItem("payterms_user", JSON.stringify(res.user));
      } catch (e) {
        console.warn("Local storage auth notice:", e);
      }
    }
    return res;
  },

  async register(data: {
    name: string;
    email: string;
    password?: string;
    companyName?: string;
    organizationName?: string;
    industry?: string;
    companySize?: string;
    monthlyRevenue?: number;
    standardPaymentTerms?: string;
    cashflowTargetDays?: number;
    role?: string;
    title?: string;
  }): Promise<AuthResponse> {
    api.invalidateCache();
    const payload = {
      ...data,
      companyName: data.companyName || data.organizationName || "New Organization",
      industry: data.industry || "B2B Manufacturing & Distribution",
    };
    const res = await safeFetchJson<AuthResponse>("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.token) {
      try {
        localStorage.setItem("payterms_auth_token", res.token);
        if (res.user) localStorage.setItem("payterms_user", JSON.stringify(res.user));
      } catch (e) {
        console.warn("Local storage auth notice:", e);
      }
    }
    return res;
  },

  async requestPasswordReset(email: string): Promise<{ success: boolean; message: string }> {
    return safeFetchJson<{ success: boolean; message: string }>("/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
  },

  async passkeyLogin(userEmail?: string): Promise<AuthResponse> {
    api.invalidateCache();
    const res = await safeFetchJson<AuthResponse>("/api/auth/passkey-login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userEmail }),
    });
    if (res.token) {
      try {
        localStorage.setItem("payterms_auth_token", res.token);
        if (res.user) localStorage.setItem("payterms_user", JSON.stringify(res.user));
      } catch (e) {
        console.warn("Local storage auth notice:", e);
      }
    }
    return res;
  },

  async switchPersona(personaId: string): Promise<AuthResponse> {
    api.invalidateCache();
    const res = await safeFetchJson<AuthResponse>("/api/auth/switch-persona", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ personaId }),
    });
    if (res.token) {
      try {
        localStorage.setItem("payterms_auth_token", res.token);
        if (res.user) localStorage.setItem("payterms_user", JSON.stringify(res.user));
      } catch (e) {
        console.warn("Local storage auth notice:", e);
      }
    }
    return res;
  },

  async verify2fa(code: string, token?: string): Promise<{ verified: boolean; message?: string }> {
    return safeFetchJson<{ verified: boolean; message?: string }>("/api/auth/verify-2fa", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code, token }),
    });
  },

  async forgotPassword(email: string): Promise<{ success: boolean; message: string; resetToken?: string; resetLink?: string }> {
    return safeFetchJson("/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
  },

  async resetPassword(token: string, newPassword: string): Promise<{ success: boolean; message: string }> {
    return safeFetchJson("/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, newPassword }),
    });
  },

  async logout(): Promise<{ success: boolean }> {
    try {
      const token = localStorage.getItem("payterms_auth_token") || "";
      await safeFetchJson("/api/auth/logout", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ token }),
      });
    } catch {
      // ignore
    } finally {
      try {
        localStorage.removeItem("payterms_auth_token");
        localStorage.removeItem("payterms_user");
      } catch (e) {
        console.warn("Storage removal notice:", e);
      }
      api.invalidateCache();
    }
    return { success: true };
  },

  async getCurrentUser(): Promise<{ user: User | null; organization: Organization | null }> {
    const token = typeof window !== "undefined" ? localStorage.getItem("payterms_auth_token") : "";
    if (!token) {
      return { user: null, organization: null };
    }
    const headers: Record<string, string> = {
      Authorization: `Bearer ${token}`,
    };
    try {
      const res = await safeFetchJson<{ user: User | null; organization: Organization | null }>("/api/auth/me", { headers });
      if (!res || !res.user) {
        try {
          localStorage.removeItem("payterms_auth_token");
          localStorage.removeItem("payterms_user");
        } catch {
          // ignore
        }
        return { user: null, organization: null };
      }
      return res;
    } catch {
      try {
        localStorage.removeItem("payterms_auth_token");
        localStorage.removeItem("payterms_user");
      } catch {
        // ignore
      }
      return { user: null, organization: null };
    }
  },

  // Dashboard Metrics (cached with 2m TTL)
  async getDashboardData(): Promise<DashboardMetrics> {
    return this.getDashboardMetrics();
  },

  async getDashboardMetrics(forceRefresh = false): Promise<DashboardMetrics> {
    const cacheKey = "dashboard_metrics";
    if (!forceRefresh) {
      const cached = getCachedData<DashboardMetrics>(cacheKey);
      if (cached) return cached;
    }

    if (inFlightRequests.has(cacheKey)) {
      return inFlightRequests.get(cacheKey)!;
    }

    const req = (async () => {
      try {
        const data = await safeFetchJson<DashboardMetrics>("/api/dashboard/metrics");
        setCachedData(cacheKey, data, 1000 * 60 * 2);
        return data;
      } finally {
        inFlightRequests.delete(cacheKey);
      }
    })();
    inFlightRequests.set(cacheKey, req);
    return req;
  },

  // Buyers
  async getBuyers(params?: { search?: string; risk?: string; sort?: string }, forceRefresh = false): Promise<Buyer[]> {
    const query = new URLSearchParams(params as any).toString();
    const cacheKey = `buyers_${query}`;
    if (!forceRefresh && !params?.search) {
      const cached = getCachedData<Buyer[]>(cacheKey);
      if (cached) return cached;
    }

    if (inFlightRequests.has(cacheKey)) {
      return inFlightRequests.get(cacheKey)!;
    }

    const req = (async () => {
      try {
        const data = await safeFetchJson<{ buyers: Buyer[] }>(`/api/buyers?${query}`, undefined, { buyers: [] });
        const buyers = data.buyers || [];
        if (!params?.search) {
          setCachedData(cacheKey, buyers, 1000 * 60 * 5);
        }
        return buyers;
      } finally {
        inFlightRequests.delete(cacheKey);
      }
    })();
    inFlightRequests.set(cacheKey, req);
    return req;
  },

  async getBuyer(id: string): Promise<{ buyer: Buyer; invoices: Invoice[]; payments: any[]; negotiationSession?: NegotiationSession; proposals: Proposal[] }> {
    return safeFetchJson(`/api/buyers/${id}`);
  },

  async createBuyer(data: Partial<Buyer>): Promise<{ buyer: Buyer; success: boolean }> {
    api.invalidateCache("buyer");
    api.invalidateCache("dashboard");
    return safeFetchJson("/api/buyers", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  async updateBuyer(id: string, data: Partial<Buyer>): Promise<{ buyer: Buyer; success: boolean }> {
    api.invalidateCache("buyer");
    api.invalidateCache("dashboard");
    api.invalidateCache("analysis");
    return safeFetchJson(`/api/buyers/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  async deleteBuyer(id: string): Promise<{ success: boolean }> {
    api.invalidateCache("buyer");
    api.invalidateCache("dashboard");
    return safeFetchJson(`/api/buyers/${id}`, { method: "DELETE" });
  },

  // Invoices
  async getInvoices(params?: { status?: string; buyer_id?: string; search?: string }, forceRefresh = false): Promise<Invoice[]> {
    const query = new URLSearchParams(params as any).toString();
    const cacheKey = `invoices_${query}`;
    if (!forceRefresh && !params?.search) {
      const cached = getCachedData<Invoice[]>(cacheKey);
      if (cached) return cached;
    }

    if (inFlightRequests.has(cacheKey)) {
      return inFlightRequests.get(cacheKey)!;
    }

    const req = (async () => {
      try {
        const data = await safeFetchJson<{ invoices: Invoice[] }>(`/api/invoices?${query}`, undefined, { invoices: [] });
        const list = data.invoices || [];
        if (!params?.search) {
          setCachedData(cacheKey, list, 1000 * 60 * 2);
        }
        return list;
      } finally {
        inFlightRequests.delete(cacheKey);
      }
    })();
    inFlightRequests.set(cacheKey, req);
    return req;
  },

  async createInvoice(data: Partial<Invoice>): Promise<{ invoice: Invoice; success: boolean }> {
    api.invalidateCache("invoice");
    api.invalidateCache("dashboard");
    api.invalidateCache("report");
    api.invalidateCache("analysis");
    return safeFetchJson("/api/invoices", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  async markInvoicePaid(id: string): Promise<{ invoice: Invoice; success: boolean }> {
    api.invalidateCache("invoice");
    api.invalidateCache("dashboard");
    api.invalidateCache("report");
    api.invalidateCache("analysis");
    return safeFetchJson(`/api/invoices/${id}/mark-paid`, { method: "PUT" });
  },

  async importInvoicesCsv(rows: any[]): Promise<{ imported_count: number; invoices: Invoice[]; success: boolean }> {
    api.invalidateCache("invoice");
    api.invalidateCache("dashboard");
    api.invalidateCache("report");
    api.invalidateCache("analysis");
    return safeFetchJson("/api/invoices/import-csv", {
      method: "POST",
      body: JSON.stringify({ rows }),
    });
  },

  // AI Payment Term Analysis (with in-flight deduplication & caching)
  async runPaymentAnalysis(buyerId?: string, forceRefresh = false): Promise<{ analysis: AnalysisOutput; buyer: Buyer; outstandingAmount: number; fromCache?: boolean }> {
    const effectiveId = buyerId || "buyer_acme_corp";
    const cacheKey = `analysis_${effectiveId}`;

    if (!forceRefresh) {
      const cached = getCachedData<{ analysis: AnalysisOutput; buyer: Buyer; outstandingAmount: number; fromCache?: boolean }>(cacheKey);
      if (cached) {
        return { ...cached, fromCache: true };
      }
    }

    if (inFlightRequests.has(cacheKey)) {
      return inFlightRequests.get(cacheKey)!;
    }

    const requestPromise = (async () => {
      try {
        const data = await safeFetchJson<any>("/api/analysis/run", {
          method: "POST",
          body: JSON.stringify({ buyerId: effectiveId, forceRefresh }),
        });
        if (!data.error) {
          setCachedData(cacheKey, data, 1000 * 60 * 15);
        }
        return data;
      } finally {
        inFlightRequests.delete(cacheKey);
      }
    })();

    inFlightRequests.set(cacheKey, requestPromise);
    return requestPromise;
  },

  // Negotiation Copilot
  async getNegotiationSession(buyerId?: string): Promise<{ session: NegotiationSession; buyer: Buyer; recentInvoices: Invoice[] }> {
    const effectiveId = buyerId || "buyer_acme_corp";
    const key = `session_${effectiveId}`;
    if (inFlightRequests.has(key)) {
      return inFlightRequests.get(key)!;
    }
    const req = (async () => {
      try {
        const url = buyerId ? `/api/negotiation/session/${buyerId}` : `/api/negotiation/session`;
        const data = await safeFetchJson<{ session: NegotiationSession; buyer: Buyer; recentInvoices: Invoice[] }>(
          url,
          undefined,
          {
            session: {
              id: `neg_${effectiveId}`,
              organization_id: "org_lumina_01",
              buyer_id: effectiveId,
              buyer_name: "Acme Corp Procurement",
              current_terms: "Net 60",
              target_terms: "Net 15",
              status: "active",
              health_score: 82,
              key_leverage: "High volume growth and quarter-end settlement alignment.",
              timing_advantage: "Quarter-end vendor balance reconciliation.",
              relationship_value: "99.4% on-time fulfillment record.",
              subject: "Updating our payment terms for 2025",
              to_email: "s.jenkins@acmecorp.com",
              contact_name: "Sarah Jenkins",
              tone: "professional",
              draft_body: "Hi Sarah,\n\nWe propose shifting payment terms from Net 60 to Net 15 with a 2% early payment discount for payment within 10 days.\n\nBest regards,\nAlex Sterling\nCFO & VP Finance",
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            },
            buyer: {
              id: effectiveId,
              organization_id: "org_lumina_01",
              name: "Acme Corp Procurement",
              company_name: "Acme Corporation",
              industry: "Aerospace & Industrial",
              annual_transaction_value: 850000,
              current_payment_terms: "Net 60",
              average_payment_days: 58,
              late_payment_rate: 34,
              relationship_months: 36,
              risk_score: 78,
              risk_level: "medium",
              health_score: 82,
              contact_name: "Sarah Jenkins",
              contact_email: "s.jenkins@acmecorp.com",
              notes: "Strategic enterprise account",
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            },
            recentInvoices: [],
          }
        );
        return data;
      } finally {
        inFlightRequests.delete(key);
      }
    })();
    inFlightRequests.set(key, req);
    return req;
  },

  async generateNegotiationStrategy(data: { buyerId: string; recommendedTerms?: string; objective?: string; constraints?: string; persona?: string; borrowingRate?: number }): Promise<{ strategy: NegotiationStrategy; buyer: Buyer }> {
    const key = `strat_${data.buyerId}_${data.recommendedTerms || ''}_${data.persona || ''}`;
    if (inFlightRequests.has(key)) {
      return inFlightRequests.get(key)!;
    }
    const req = (async () => {
      try {
        return await safeFetchJson<{ strategy: NegotiationStrategy; buyer: Buyer }>(
          "/api/negotiation/strategy",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
          }
        );
      } finally {
        inFlightRequests.delete(key);
      }
    })();
    inFlightRequests.set(key, req);
    return req;
  },

  async generateNegotiationMessage(data: { buyerId: string; tone: string; proposedTerms?: string; customContext?: string; channel?: string; persona?: string; includeSection43Bh?: boolean }): Promise<{ message: { subject: string; to: string; body: string; tone: string; key_points_highlighted: string[] } }> {
    return safeFetchJson(
      "/api/negotiation/generate-message",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      }
    );
  },

  async updateNegotiationSession(id: string, data: Partial<NegotiationSession>): Promise<{ session: NegotiationSession; success: boolean }> {
    return safeFetchJson(
      `/api/negotiation/session/${id}`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      }
    );
  },

  // Proposals
  async getProposals(): Promise<Proposal[]> {
    const data = await safeFetchJson<{ proposals: Proposal[] }>("/api/proposals", undefined, { proposals: [] });
    return data.proposals || [];
  },

  async getProposal(id: string): Promise<{ proposal: Proposal; buyer: Buyer }> {
    return safeFetchJson(`/api/proposals/${id}`);
  },

  async createProposal(data: Partial<Proposal>): Promise<{ proposal: Proposal; success: boolean }> {
    return safeFetchJson(
      "/api/proposals",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      }
    );
  },

  async updateProposalStatus(id: string, status: string): Promise<{ proposal: Proposal; success: boolean }> {
    return safeFetchJson(
      `/api/proposals/${id}/status`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      }
    );
  },

  // Cash Flow
  async getCashFlowForecast(timeframe: "30D" | "90D" | "1Y" = "90D"): Promise<CashFlowForecast> {
    return safeFetchJson(`/api/cashflow/forecast?timeframe=${timeframe}`);
  },

  // Insights (with deduplication)
  async getInsights(): Promise<AIInsightItem[]> {
    const key = "insights_all";
    if (inFlightRequests.has(key)) {
      return inFlightRequests.get(key)!;
    }
    const req = (async () => {
      try {
        const data = await safeFetchJson<{ insights: AIInsightItem[] }>("/api/insights", undefined, { insights: [] });
        return data.insights || [];
      } finally {
        inFlightRequests.delete(key);
      }
    })();
    inFlightRequests.set(key, req);
    return req;
  },

  async dismissInsight(id: string): Promise<{ success: boolean }> {
    return safeFetchJson(`/api/insights/${id}`, { method: "DELETE" });
  },

  // Reports
  async getAgingReport(): Promise<{ aging: any; total_outstanding: number }> {
    return safeFetchJson("/api/reports/aging");
  },

  // Health
  async getHealth(): Promise<{ status: string; gemini_configured: boolean; timestamp: string }> {
    return safeFetchJson("/api/health");
  },

  async checkHealth(): Promise<{ status: string; gemini_configured: boolean; timestamp: string }> {
    return safeFetchJson("/api/health");
  },
};
