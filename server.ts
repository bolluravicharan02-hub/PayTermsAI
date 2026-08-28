import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import {
  db,
  Buyer,
  Invoice,
  Proposal,
  AIInsightItem,
  User,
  Organization,
  validatePasswordRules,
  hashPassword,
  verifyPassword,
} from "./server/db";
import {
  analyzePaymentTerms,
  generateNegotiationStrategy,
  generateNegotiationMessage,
  analyzeContractDocument,
  calculateTradeCreditMatrix,
  AnalysisInput,
  NegotiationStrategyInput,
  MessageGenerationInput,
  TradeCreditParams,
} from "./server/gemini";

// Helper to remove sensitive password_hash before returning to client
const sanitizeUser = (user: User | null | undefined) => {
  if (!user) return null;
  const { password_hash, ...safeUser } = user;
  return safeUser;
};

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "20mb" }));
  app.use(express.urlencoded({ extended: true, limit: "20mb" }));

  // ==========================================
  // AUTHENTICATION & AUTHORIZATION MIDDLEWARE
  // ==========================================
  function requireAuth(req: express.Request, res: express.Response, next: express.NextFunction) {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith("Bearer ") ? authHeader.substring(7) : (req.query.token as string);

    if (!token) {
      return res.status(401).json({
        error: "Authentication required. Please sign in to PayTerms AI.",
        code: "UNAUTHORIZED",
      });
    }

    const authData = db.getSession(token);
    if (!authData) {
      return res.status(401).json({
        error: "Invalid or expired session. Please sign in again.",
        code: "SESSION_EXPIRED",
      });
    }

    (req as any).user = authData.user;
    (req as any).organization = authData.organization;
    (req as any).orgId = authData.user.organization_id;
    next();
  }

  function requireOrganization(req: express.Request, res: express.Response, next: express.NextFunction) {
    const orgId = (req as any).orgId;
    if (!orgId || !db.organizations.has(orgId)) {
      return res.status(403).json({
        error: "Access denied: Invalid or inaccessible organization scope.",
        code: "FORBIDDEN",
      });
    }
    next();
  }

  function requireRole(allowedRoles: Array<"Owner" | "Admin" | "Member">) {
    return (req: express.Request, res: express.Response, next: express.NextFunction) => {
      const userRole = (req as any).user?.role;
      if (!userRole || !allowedRoles.includes(userRole)) {
        return res.status(403).json({
          error: "Access denied: Insufficient permissions for this action.",
          code: "INSUFFICIENT_PERMISSIONS",
        });
      }
      next();
    };
  }

  function getAuthContext(req: express.Request): { user: User; organization: Organization; orgId: string } {
    return {
      user: (req as any).user,
      organization: (req as any).organization,
      orgId: (req as any).orgId,
    };
  }

  // Request logger middleware
  app.use((req, res, next) => {
    if (req.path.startsWith("/api/")) {
      console.log(`[API] ${req.method} ${req.path}`);
    }
    next();
  });

  // ==========================================
  // AUTH & USER ENDPOINTS (AUTHORITATIVE CLERK & PAYTERMS SUITE)
  // ==========================================

  // Expose public auth configuration (e.g. Clerk publishable key)
  app.get("/api/auth/config", (req, res) => {
    const key = process.env.VITE_CLERK_PUBLISHABLE_KEY || process.env.CLERK_PUBLISHABLE_KEY || "";
    res.json({
      clerkPublishableKey: key,
      isClerkConfigured: Boolean(key && key.startsWith("pk_")),
    });
  });

  // Synchronize authenticated Clerk session with tenant workspace
  app.post("/api/auth/clerk-sync", (req, res) => {
    try {
      const { clerkUserId, email, name, avatarUrl, orgId, orgName, role } = req.body;

      if (!clerkUserId || !email) {
        return res.status(400).json({ error: "Missing required Clerk user credentials (clerkUserId, email)." });
      }

      const { user, organization, session } = db.syncClerkUser({
        clerkUserId,
        email,
        name,
        avatarUrl,
        orgId,
        orgName,
        role: (role as any) || "Owner",
      });

      // Audit Log
      db.auditLogs.unshift({
        id: `audit_${Date.now()}`,
        organization_id: organization.id,
        user_id: user.id,
        user_name: user.name,
        action: "CLERK_USER_SYNC",
        entity_type: "ClerkAuth",
        entity_id: clerkUserId,
        details: `Clerk user ${user.name} (${user.email}) synchronized with isolated workspace ${organization.name}.`,
        created_at: new Date().toISOString(),
      });

      const permissions = {
        canApproveProposals: true,
        canEditSettings: true,
        canExportReports: true,
        canInitiateNegotiations: true,
        canViewExecutiveMetrics: true,
      };

      return res.json({
        token: session.token,
        session,
        user: sanitizeUser(user),
        organization,
        permissions,
        message: `Welcome, ${user.name}! Authenticated via Clerk.`,
      });
    } catch (err: any) {
      console.error("Clerk sync error:", err);
      return res.status(500).json({ error: "Failed to synchronize Clerk user session." });
    }
  });

  // Direct PayTerms Authentication (for non-Clerk or custom credentials)
  app.post("/api/auth/login", (req, res) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ error: "Email and password are required." });
      }

      const user = db.findUserByEmail(email);
      if (!user) {
        return res.status(401).json({ error: "Invalid email or password." });
      }

      if (!verifyPassword(password, user.password_hash)) {
        return res.status(401).json({ error: "Invalid email or password." });
      }

      const session = db.createSession(user.id, true);
      const org = db.organizations.get(user.organization_id) || db.organizations.get("org_lumina_01");

      const permissions = {
        canApproveProposals: user.role === "Owner" || user.role === "Admin",
        canEditSettings: user.role === "Owner" || user.role === "Admin",
        canExportReports: true,
        canInitiateNegotiations: true,
        canViewExecutiveMetrics: user.role === "Owner" || user.role === "Admin",
      };

      // Record audit log
      db.auditLogs.unshift({
        id: `audit_${Date.now()}`,
        organization_id: user.organization_id,
        user_id: user.id,
        user_name: user.name,
        action: "USER_LOGIN",
        entity_type: "AuthSession",
        entity_id: session.id,
        details: `User ${user.name} (${user.email}) logged in successfully.`,
        created_at: new Date().toISOString(),
      });

      return res.json({
        token: session.token,
        session,
        user: sanitizeUser(user),
        organization: org,
        permissions,
        message: `Welcome back, ${user.name}!`,
      });
    } catch (err: any) {
      console.error("Login error:", err);
      return res.status(500).json({ error: "Internal server error during authentication" });
    }
  });

  // User Registration with strict password verification & zero pre-seeded workspace
  app.post("/api/auth/register", (req, res) => {
    try {
      const {
        name,
        email,
        password,
        companyName,
        industry,
        companySize,
        monthlyRevenue,
        standardPaymentTerms,
        cashflowTargetDays,
        role,
        title,
      } = req.body;

      if (!name || !name.trim()) {
        return res.status(400).json({ error: "Full Name is required to register." });
      }

      if (!email || !email.trim()) {
        return res.status(400).json({ error: "Work Email is required to register." });
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email.trim())) {
        return res.status(400).json({ error: "Please enter a valid work email address." });
      }

      // Strict Password Policy Validation (8+ chars, upper, lower, number, special char)
      const pwdValidation = validatePasswordRules(password);
      if (!pwdValidation.valid) {
        return res.status(400).json({
          error: pwdValidation.errors.join(" "),
          errors: pwdValidation.errors,
        });
      }

      // Check if user already exists
      const existing = db.findUserByEmail(email);
      if (existing) {
        return res.status(409).json({
          error: "An account with this email address already exists. Please sign in instead.",
        });
      }

      const orgId = `org_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
      const newOrg: Organization = {
        id: orgId,
        name: (companyName || "").trim() || `${name.trim().split(" ")[0]}'s Workspace`,
        industry: industry || "B2B Services & Trade",
        company_size: companySize || "1-50 employees",
        currency: "USD",
        country: "United States",
        standard_payment_terms: standardPaymentTerms || "Net 30",
        average_invoice_size: 0,
        monthly_revenue: Number(monthlyRevenue) || 0,
        cashflow_target_days: Number(cashflowTargetDays) || 30,
        created_at: new Date().toISOString(),
      };
      db.organizations.set(orgId, newOrg);

      const userId = `user_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
      const newUser: User = {
        id: userId,
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password_hash: hashPassword(password),
        organization_id: orgId,
        role: (role || "Owner") as any,
        title: title || "Managing Director & Founder",
        avatar_url: `https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80`,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      db.users.set(userId, newUser);

      const session = db.createSession(newUser.id, true);

      // Audit Log
      db.auditLogs.unshift({
        id: `audit_${Date.now()}`,
        organization_id: orgId,
        user_id: newUser.id,
        user_name: newUser.name,
        action: "USER_REGISTER",
        entity_type: "User",
        entity_id: newUser.id,
        details: `New account registered for ${newUser.name} (${newUser.email}). Created dedicated workspace ${newOrg.name}.`,
        created_at: new Date().toISOString(),
      });

      return res.json({
        token: session.token,
        session,
        user: sanitizeUser(newUser),
        organization: newOrg,
        message: "Account and enterprise workspace created successfully!",
      });
    } catch (err: any) {
      console.error("Register error:", err);
      return res.status(500).json({ error: "Failed to create account" });
    }
  });

  // Current logged in user & organization
  app.get("/api/auth/me", (req, res) => {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith("Bearer ") ? authHeader.substring(7) : (req.query.token as string);

    if (token) {
      const authData = db.getSession(token);
      if (authData) {
        return res.json({
          user: sanitizeUser(authData.user),
          organization: authData.organization,
          session: authData.session,
        });
      }
    }

    return res.status(401).json({ user: null, organization: null, error: "Unauthenticated" });
  });

  // Logout endpoint
  app.post("/api/auth/logout", (req, res) => {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith("Bearer ") ? authHeader.substring(7) : req.body.token;

    if (token) {
      db.invalidateSession(token);
    }

    return res.json({ success: true, message: "Signed out successfully" });
  });

  // Forgot password request
  app.post("/api/auth/forgot-password", (req, res) => {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: "Email address is required" });

    const user = db.findUserByEmail(email);
    const token = db.createResetToken(email);

    return res.json({
      success: true,
      message: `Password reset instructions dispatched for ${email}`,
      resetToken: token,
      resetLink: `https://payterms.ai/reset-password?token=${token}`,
      simulatedUserFound: !!user,
    });
  });

  // Reset password verification
  app.post("/api/auth/reset-password", (req, res) => {
    const { token, newPassword } = req.body;
    if (!token || !newPassword) {
      return res.status(400).json({ error: "Token and new password are required" });
    }

    const pwdValidation = validatePasswordRules(newPassword);
    if (!pwdValidation.valid) {
      return res.status(400).json({
        error: pwdValidation.errors.join(" "),
        errors: pwdValidation.errors,
      });
    }

    const success = db.verifyAndResetPassword(token, newPassword);
    if (!success) {
      return res.status(400).json({ error: "Invalid or expired password reset token" });
    }

    return res.json({ success: true, message: "Password updated successfully. You may now sign in." });
  });

  // ==========================================
  // ORGANIZATION ENDPOINTS
  // ==========================================
  app.get("/api/organization", requireAuth, requireOrganization, (req, res) => {
    const { organization, orgId } = getAuthContext(req);
    const team = Array.from(db.users.values())
      .filter((u) => u.organization_id === orgId)
      .map(sanitizeUser);
    res.json({ organization, team });
  });

  app.put("/api/organization", requireAuth, requireOrganization, requireRole(["Owner", "Admin"]), (req, res) => {
    const { orgId } = getAuthContext(req);
    const org = db.organizations.get(orgId);
    if (!org) return res.status(404).json({ error: "Organization not found" });

    const updated = { ...org, ...req.body, id: orgId };
    db.organizations.set(org.id, updated);
    res.json({ organization: updated, success: true });
  });

  // ==========================================
  // DASHBOARD & METRICS
  // ==========================================
  app.get("/api/dashboard/metrics", requireAuth, requireOrganization, (req, res) => {
    const { orgId } = getAuthContext(req);
    const metrics = db.getDashboardMetrics(orgId);
    res.json(metrics);
  });

  // ==========================================
  // BUYERS ENDPOINTS
  // ==========================================
  app.get("/api/buyers", requireAuth, requireOrganization, (req, res) => {
    const { orgId } = getAuthContext(req);
    const { search, risk, sort } = req.query;
    let list = Array.from(db.buyers.values()).filter((b) => b.organization_id === orgId);

    if (search) {
      const q = String(search).toLowerCase();
      list = list.filter(
        (b) =>
          b.name.toLowerCase().includes(q) ||
          b.company_name.toLowerCase().includes(q) ||
          b.industry.toLowerCase().includes(q)
      );
    }

    if (risk && risk !== "all") {
      list = list.filter((b) => b.risk_level === risk);
    }

    if (sort === "value") {
      list.sort((a, b) => b.annual_transaction_value - a.annual_transaction_value);
    } else if (sort === "delay") {
      list.sort((a, b) => b.average_payment_days - a.average_payment_days);
    } else if (sort === "risk") {
      list.sort((a, b) => a.risk_score - b.risk_score);
    }

    res.json({ buyers: list });
  });

  app.get("/api/buyers/:id", requireAuth, requireOrganization, (req, res) => {
    const { orgId } = getAuthContext(req);
    const buyer = db.buyers.get(req.params.id);
    if (!buyer || buyer.organization_id !== orgId) {
      return res.status(404).json({ error: "Buyer not found in current organization scope" });
    }

    const invoices = Array.from(db.invoices.values()).filter((i) => i.buyer_id === buyer.id && i.organization_id === orgId);
    const payments = Array.from(db.paymentRecords.values()).filter((p) => p.buyer_id === buyer.id);
    const session = Array.from(db.negotiationSessions.values()).find((s) => s.buyer_id === buyer.id && s.organization_id === orgId);
    const proposals = Array.from(db.proposals.values()).filter((p) => p.buyer_id === buyer.id && p.organization_id === orgId);

    res.json({ buyer, invoices, payments, negotiationSession: session, proposals });
  });

  app.post("/api/buyers", requireAuth, requireOrganization, (req, res) => {
    const { orgId } = getAuthContext(req);
    const {
      name,
      company_name,
      industry,
      annual_transaction_value,
      current_payment_terms,
      average_payment_days,
      contact_name,
      contact_email,
      notes,
    } = req.body;

    const buyerName = (name || company_name || "").trim();
    if (!buyerName) {
      return res.status(400).json({ error: "Buyer or company name is required" });
    }

    const avgDays = Number(average_payment_days) || 30;
    let risk_level: "low" | "medium" | "high" = "low";
    let risk_score = 85;

    if (avgDays > 60) {
      risk_level = "high";
      risk_score = 52;
    } else if (avgDays > 45) {
      risk_level = "medium";
      risk_score = 70;
    }

    const newBuyer: Buyer = {
      id: `buyer_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      organization_id: orgId,
      name: buyerName,
      company_name: (company_name || buyerName).trim(),
      industry: industry || "General Commercial",
      annual_transaction_value: Number(annual_transaction_value) || 0,
      current_payment_terms: current_payment_terms || "Net 30",
      average_payment_days: avgDays,
      late_payment_rate: avgDays > 45 ? 20 : 8,
      relationship_months: 12,
      risk_score,
      risk_level,
      health_score: risk_score,
      contact_name: contact_name || "Procurement Manager",
      contact_email: contact_email || "billing@buyer.com",
      notes: notes || "",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    db.buyers.set(newBuyer.id, newBuyer);
    res.status(201).json({ buyer: newBuyer, success: true });
  });

  app.put("/api/buyers/:id", requireAuth, requireOrganization, (req, res) => {
    const { orgId } = getAuthContext(req);
    const buyer = db.buyers.get(req.params.id);
    if (!buyer || buyer.organization_id !== orgId) {
      return res.status(404).json({ error: "Buyer not found in current organization scope" });
    }

    const updated = { ...buyer, ...req.body, organization_id: orgId, updated_at: new Date().toISOString() };
    db.buyers.set(buyer.id, updated);
    res.json({ buyer: updated, success: true });
  });

  app.delete("/api/buyers/:id", requireAuth, requireOrganization, (req, res) => {
    const { orgId } = getAuthContext(req);
    const buyer = db.buyers.get(req.params.id);
    if (buyer && buyer.organization_id === orgId) {
      db.buyers.delete(req.params.id);
      return res.json({ success: true });
    }
    return res.status(404).json({ error: "Buyer not found" });
  });

  // ==========================================
  // INVOICES ENDPOINTS
  // ==========================================
  app.get("/api/invoices", requireAuth, requireOrganization, (req, res) => {
    const { orgId } = getAuthContext(req);
    const { status, buyer_id, search } = req.query;
    let list = Array.from(db.invoices.values()).filter(
      (i) => i.organization_id === orgId
    );

    if (buyer_id) {
      list = list.filter((i) => i.buyer_id === buyer_id);
    }

    if (status && status !== "All") {
      list = list.filter((i) => i.status.toLowerCase() === String(status).toLowerCase());
    }

    if (search) {
      const q = String(search).toLowerCase();
      list = list.filter(
        (i) =>
          i.invoice_number.toLowerCase().includes(q) ||
          i.buyer_name.toLowerCase().includes(q) ||
          i.notes.toLowerCase().includes(q)
      );
    }

    list.sort((a, b) => new Date(b.issue_date).getTime() - new Date(a.issue_date).getTime());
    res.json({ invoices: list });
  });

  app.post("/api/invoices", requireAuth, requireOrganization, (req, res) => {
    const { orgId } = getAuthContext(req);
    const { buyer_id, invoice_number, amount, issue_date, due_date, payment_terms, notes } =
      req.body;

    const buyer = buyer_id ? db.buyers.get(buyer_id) : null;
    const newInvoice: Invoice = {
      id: `inv_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      organization_id: orgId,
      buyer_id: buyer_id || (buyer ? buyer.id : ""),
      buyer_name: buyer ? buyer.name : (req.body.buyer_name || "Client Account"),
      invoice_number: invoice_number || `INV-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`,
      amount: Number(amount) || 0,
      currency: "USD",
      issue_date: issue_date || new Date().toISOString().split("T")[0],
      due_date: due_date || new Date(Date.now() + 30 * 86400000).toISOString().split("T")[0],
      paid_date: null,
      status: "Pending",
      payment_terms: payment_terms || (buyer ? buyer.current_payment_terms : "Net 30"),
      overdue_days: 0,
      notes: notes || "",
      created_at: new Date().toISOString(),
    };

    db.invoices.set(newInvoice.id, newInvoice);
    res.status(201).json({ invoice: newInvoice, success: true });
  });

  app.put("/api/invoices/:id/mark-paid", requireAuth, requireOrganization, (req, res) => {
    const { orgId } = getAuthContext(req);
    const invoice = db.invoices.get(req.params.id);
    if (!invoice || invoice.organization_id !== orgId) {
      return res.status(404).json({ error: "Invoice not found in current organization scope" });
    }

    const updated: Invoice = {
      ...invoice,
      status: "Paid",
      paid_date: new Date().toISOString().split("T")[0],
      overdue_days: 0,
    };
    db.invoices.set(invoice.id, updated);

    // Also create payment record
    const payRecord = {
      id: `pay_${Date.now()}`,
      invoice_id: invoice.id,
      buyer_id: invoice.buyer_id,
      buyer_name: invoice.buyer_name,
      expected_date: invoice.due_date,
      actual_payment_date: new Date().toISOString().split("T")[0],
      amount: invoice.amount,
      delay_days: Math.max(0, invoice.overdue_days),
      status: invoice.overdue_days > 0 ? ("late" as const) : ("on_time" as const),
      created_at: new Date().toISOString(),
    };
    db.paymentRecords.set(payRecord.id, payRecord);

    res.json({ invoice: updated, success: true });
  });

  // Batch CSV Import for Invoices
  app.post("/api/invoices/import-csv", requireAuth, requireOrganization, (req, res) => {
    const { orgId } = getAuthContext(req);
    const { rows } = req.body;
    if (!Array.isArray(rows) || rows.length === 0) {
      return res.status(400).json({ error: "No rows provided for import" });
    }

    const imported: Invoice[] = [];
    rows.forEach((r, idx) => {
      let buyer = Array.from(db.buyers.values()).find(
        (b) => b.organization_id === orgId && b.name.toLowerCase() === (r.buyer_name || "").toLowerCase()
      );

      const inv: Invoice = {
        id: `inv_imp_${Date.now()}_${idx}`,
        organization_id: orgId,
        buyer_id: buyer ? buyer.id : (r.buyer_id || ""),
        buyer_name: r.buyer_name || (buyer ? buyer.name : "Imported Client"),
        invoice_number: r.invoice_number || `INV-IMP-${100 + idx}`,
        amount: Number(r.amount) || 0,
        currency: r.currency || "USD",
        issue_date: r.issue_date || new Date().toISOString().split("T")[0],
        due_date: r.due_date || new Date(Date.now() + 30 * 86400000).toISOString().split("T")[0],
        paid_date: r.status === "Paid" ? new Date().toISOString().split("T")[0] : null,
        status: (r.status as any) || "Pending",
        payment_terms: r.payment_terms || "Net 30",
        overdue_days: Number(r.overdue_days) || 0,
        notes: r.notes || "Imported via CSV Data Connector",
        created_at: new Date().toISOString(),
      };
      db.invoices.set(inv.id, inv);
      imported.push(inv);
    });

    res.json({ imported_count: imported.length, invoices: imported, success: true });
  });

  // ==========================================
  // PAYMENT TERM ANALYSIS (GEMINI AI + STITCH DESIGN + CACHING)
  // ==========================================
  const analysisCache = new Map<string, { timestamp: number; data: any }>();

  app.post("/api/analysis/run", requireAuth, requireOrganization, async (req, res) => {
    try {
      const { orgId } = getAuthContext(req);
      const { buyerId, forceRefresh } = req.body;
      let buyer = buyerId ? db.buyers.get(buyerId) : null;
      if (!buyer || buyer.organization_id !== orgId) {
        buyer = Array.from(db.buyers.values()).find(b => b.organization_id === orgId) || null;
      }
      if (!buyer) {
        return res.status(404).json({ error: "No buyers registered to analyze. Please add a buyer first." });
      }

      const buyerInvoices = Array.from(db.invoices.values()).filter((i) => i.buyer_id === buyer.id && i.organization_id === orgId);
      const outstanding = buyerInvoices
        .filter((i) => i.status !== "Paid" && i.status !== "Draft")
        .reduce((sum, i) => sum + (i.amount || 0), 0);

      // Deterministic Financial Pre-calculations
      const totalInvoices = buyerInvoices.length;
      const overdueInvoices = buyerInvoices.filter((i) => (i.overdue_days || 0) > 0);
      const overdueAmount = overdueInvoices.reduce((sum, i) => sum + (i.amount || 0), 0);
      const overduePercentage = totalInvoices > 0 ? Math.round((overdueInvoices.length / totalInvoices) * 100) : buyer.late_payment_rate;

      // Unique Cache Key based on Buyer Data Version
      const cacheKey = `analysis_${buyer.id}_${buyer.updated_at}_${totalInvoices}_${outstanding}_${overdueAmount}`;
      const cached = analysisCache.get(cacheKey);

      if (!forceRefresh && cached && Date.now() - cached.timestamp < 1000 * 60 * 30) {
        return res.json({ analysis: cached.data, buyer, outstandingAmount: outstanding, fromCache: true });
      }

      const input: AnalysisInput = {
        buyerName: buyer.name,
        industry: buyer.industry,
        annualValue: buyer.annual_transaction_value,
        currentTerms: buyer.current_payment_terms,
        averagePaymentDays: buyer.average_payment_days,
        latePaymentRate: overduePercentage,
        outstandingAmount: outstanding || 0,
        relationshipMonths: buyer.relationship_months,
        recentInvoicesSummary: `${totalInvoices} total invoices (${overdueInvoices.length} overdue totaling $${overdueAmount.toLocaleString()}), historical settlement cycle ${buyer.average_payment_days} days.`,
      };

      const result = await analyzePaymentTerms(input);
      analysisCache.set(cacheKey, { timestamp: Date.now(), data: result });

      res.json({ analysis: result, buyer, outstandingAmount: outstanding, fromCache: false });
    } catch (err: any) {
      console.error("Payment Analysis API Error:", err);
      res.status(500).json({ error: err.message || "Failed to analyze payment terms" });
    }
  });

  // ==========================================
  // NEGOTIATION COPILOT (GEMINI AI + STITCH DESIGN)
  // ==========================================
  const handleNegotiationSession = (req: express.Request, res: express.Response) => {
    const { orgId } = getAuthContext(req);
    const requestedId = req.params.buyerId || req.query.buyerId as string || "";
    let buyer = requestedId ? db.buyers.get(requestedId) : null;
    
    if (!buyer && requestedId) {
      buyer = Array.from(db.buyers.values()).find(
        (b) =>
          b.organization_id === orgId &&
          (b.id.toLowerCase() === requestedId.toLowerCase() ||
           b.id.replace("buyer_", "").toLowerCase() === requestedId.toLowerCase() ||
           b.name.toLowerCase().includes(requestedId.toLowerCase()))
      ) || null;
    }

    if (!buyer) {
      buyer = Array.from(db.buyers.values()).find(b => b.organization_id === orgId) || null;
    }

    if (!buyer) {
      return res.status(404).json({ error: "No buyers found in this workspace to initiate negotiation." });
    }

    let session = Array.from(db.negotiationSessions.values()).find((s) => s.buyer_id === buyer!.id && s.organization_id === orgId);
    const invoices = Array.from(db.invoices.values())
      .filter((i) => i.buyer_id === buyer!.id && i.organization_id === orgId)
      .slice(0, 5);

    if (!session) {
      session = {
        id: `neg_${buyer.id}_${Date.now()}`,
        organization_id: orgId,
        buyer_id: buyer.id,
        buyer_name: buyer.name,
        current_terms: buyer.current_payment_terms,
        target_terms: "Net 15",
        status: "active",
        health_score: buyer.health_score || 82,
        key_leverage: `${buyer.name}'s average settlement cycle on ${buyer.current_payment_terms} invoices is ${buyer.average_payment_days} days with ${buyer.late_payment_rate}% late settlement rate. Offering an early discount aligns cash flow incentives.`,
        timing_advantage: `We are approaching fiscal review cycles. Early settlement enables procurement teams to capture prompt payment discount savings.`,
        relationship_value: `Trading history spans ${buyer.relationship_months} months with strong fulfillment track record. Propose standardizing terms to Net 15 with a 2% early settlement discount.`,
        subject: `Payment Terms Optimization Proposal — ${buyer.name}`,
        to_email: buyer.contact_email || "procurement@buyer.com",
        contact_name: buyer.contact_name || "Procurement Lead",
        tone: "professional",
        draft_body: `Dear ${buyer.contact_name || "Procurement Team"},\n\nAs we review our trading partnership and prepare for upcoming orders, we are proposing an updated payment terms structure to streamline settlement.\n\nWe propose updating terms from ${buyer.current_payment_terms} to Net 15, paired with a 2% prompt settlement discount for invoices paid within 10 days (2/10 Net 15).\n\nPlease let us know if you would like to review this proposal.\n\nBest regards,\nFinance & Treasury Team`,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      db.negotiationSessions.set(session.id, session);
    }

    res.json({ session, buyer, recentInvoices: invoices });
  };

  app.get("/api/negotiation/session", requireAuth, requireOrganization, handleNegotiationSession);
  app.get("/api/negotiation/session/:buyerId", requireAuth, requireOrganization, handleNegotiationSession);

  // ==========================================
  // CONTRACT & TRADE CREDIT DOCUMENT OCR / ANALYZER (JSON SCHEMA SPEC)
  // ==========================================
  app.post("/api/contracts/analyze", requireAuth, requireOrganization, async (req, res) => {
    try {
      const { text, sampleType } = req.body;
      let documentContent = text;

      if (!documentContent) {
        if (sampleType === "msa_extended") {
          documentContent = `MASTER SERVICES AGREEMENT (MSA)
BETWEEN: Apex Global Manufacturing & Supply ("Supplier")
AND: Apex Global Enterprise Corp ("Buyer")
Purchase Order No: PO-2025-8842 | Contract Value: $85,000 USD
1. Delivery & Inspection: Buyer shall have 45 business days upon physical delivery to conduct internal QA inspection prior to logging supplier invoice in SAP ERP.
2. Payment Terms: Stated terms are Net 90 Days following complete acceptance and three-tier finance sign-off.
3. Pay-When-Paid Clause: Supplier agrees that Buyer disbursement is contingent upon Buyer receiving client reimbursement.
4. Liquidated Damages: Supplier shall incur a 1.5% penalty per week of shipment delay. No late payment interest shall accrue against Buyer.
5. MSME & Regulatory: Supplier waives any statutory MSME 45-day payment requirements under applicable laws.`;
        } else if (sampleType === "section43b_india") {
          documentContent = `SUPPLY PURCHASE CONTRACT (INDIA OPERATIONS)
Buyer: Tata Motors Vendor Enterprise Division | Supplier: Apex Industrial Solutions (Registered Micro/Small Enterprise - UDYAM-MH-01-0048291)
PO Number: PO-IND-2025-9921 | Amount: INR 4,500,000 (Approx $54,000 USD)
Invoice Date: 2025-01-15 | Stated Payment Terms: Net 90 Days from receipt
Statutory Notice: Supplier is registered under MSMED Act 2006. Applicable section 43B(h) of the Income Tax Act requires payment within 45 days pursuant to written agreement to prevent disallowance of tax deduction on assessment.`;
        } else {
          documentContent = `STANDARD PURCHASE ORDER PO-2025-7719
Client: Global Retail Corp | Vendor: Apex Global Manufacturing
Total Amount: $62,500 USD | Stated Payment Terms: Net 60 Days
Special Conditions: 2% cash discount requested for Net 30 payment. Standard vendor late interest not applicable.`;
        }
      }

      const analysis = await analyzeContractDocument(documentContent);
      res.json({ analysis, success: true });
    } catch (err: any) {
      console.error("Contract Analysis error:", err);
      res.status(500).json({ error: err.message || "Failed to analyze contract" });
    }
  });

  // ==========================================
  // QUANTITATIVE TRADE CREDIT & APR MATRIX ENGINE
  // ==========================================
  app.post("/api/trade-credit/matrix", requireAuth, requireOrganization, (req, res) => {
    try {
      const {
        outstandingAmount,
        currentDays,
        targetDays,
        borrowingRate,
        discountRate,
        discountDays,
      } = req.body;

      const result = calculateTradeCreditMatrix({
        outstandingAmount: Number(outstandingAmount) || 100000,
        currentDays: Number(currentDays) || 90,
        targetDays: Number(targetDays) || 30,
        borrowingRate: Number(borrowingRate) || 13.0,
        discountRate: Number(discountRate) || 2.0,
        discountDays: Number(discountDays) || 10,
      });

      res.json({ matrix: result, success: true });
    } catch (err: any) {
      console.error("Trade credit matrix calculation error:", err);
      res.status(500).json({ error: err.message || "Failed to calculate matrix" });
    }
  });

  app.post("/api/negotiation/strategy", requireAuth, requireOrganization, async (req, res) => {
    try {
      const { orgId } = getAuthContext(req);
      const { buyerId, recommendedTerms, objective, constraints, persona, borrowingRate } = req.body;
      let buyer = buyerId ? db.buyers.get(buyerId) : null;
      if (!buyer || buyer.organization_id !== orgId) {
        buyer = Array.from(db.buyers.values()).find(
          (b) =>
            b.organization_id === orgId &&
            (b.id.toLowerCase() === (buyerId || "").toLowerCase() ||
             b.name.toLowerCase().includes((buyerId || "").toLowerCase()))
        ) || Array.from(db.buyers.values()).find(b => b.organization_id === orgId) || null;
      }
      if (!buyer) {
        return res.status(404).json({ error: "Buyer not found to generate strategy" });
      }

      const input: NegotiationStrategyInput = {
        buyerName: buyer.name,
        industry: buyer.industry,
        currentTerms: buyer.current_payment_terms,
        recommendedTerms: recommendedTerms || "Net 15",
        averagePaymentDays: buyer.average_payment_days,
        latePaymentRate: buyer.late_payment_rate,
        annualVolume: buyer.annual_transaction_value,
        relationshipMonths: buyer.relationship_months,
        persona: (persona as any) || "procurement",
        borrowingRate: Number(borrowingRate) || 13.0,
        objective,
        constraints,
      };

      const strategy = await generateNegotiationStrategy(input);
      res.json({ strategy, buyer });
    } catch (err: any) {
      console.error("Negotiation strategy error:", err);
      res.status(500).json({ error: err.message || "Failed to generate strategy" });
    }
  });

  app.post("/api/negotiation/generate-message", requireAuth, requireOrganization, async (req, res) => {
    try {
      const { orgId, user } = getAuthContext(req);
      const { buyerId, tone, proposedTerms, customContext, channel, persona, includeSection43Bh } = req.body;
      let buyer = buyerId ? db.buyers.get(buyerId) : null;
      if (!buyer || buyer.organization_id !== orgId) {
        buyer = Array.from(db.buyers.values()).find(b => b.organization_id === orgId) || null;
      }
      if (!buyer) {
        return res.status(404).json({ error: "Buyer not found to generate message" });
      }

      const input: MessageGenerationInput = {
        buyerName: buyer.name,
        contactName: buyer.contact_name,
        contactEmail: buyer.contact_email,
        contactPhone: "+15552348901",
        senderName: user ? user.name : "Finance Lead",
        senderTitle: user ? user.title : "CFO & VP Finance",
        currentTerms: buyer.current_payment_terms,
        proposedTerms: proposedTerms || "Net 15",
        tone: (tone as any) || "professional",
        channel: (channel as any) || "email",
        persona: (persona as any) || "procurement",
        includeSection43Bh: includeSection43Bh !== false,
        annualGrowth: "40% YoY",
        customContext,
      };

      const result = await generateNegotiationMessage(input);
      res.json({ message: result });
    } catch (err: any) {
      console.error("Message generation error:", err);
      res.status(500).json({ error: err.message || "Failed to generate message" });
    }
  });

  app.put("/api/negotiation/session/:id", requireAuth, requireOrganization, (req, res) => {
    const { orgId } = getAuthContext(req);
    const session = db.negotiationSessions.get(req.params.id);
    if (!session || session.organization_id !== orgId) {
      return res.status(404).json({ error: "Session not found in current organization scope" });
    }

    const updated = { ...session, ...req.body, organization_id: orgId, updated_at: new Date().toISOString() };
    db.negotiationSessions.set(session.id, updated);
    res.json({ session: updated, success: true });
  });

  // ==========================================
  // PROPOSALS ENDPOINTS
  // ==========================================
  app.get("/api/proposals", requireAuth, requireOrganization, (req, res) => {
    const { orgId } = getAuthContext(req);
    const list = Array.from(db.proposals.values()).filter(
      (p) => p.organization_id === orgId
    );
    res.json({ proposals: list });
  });

  app.get("/api/proposals/:id", requireAuth, requireOrganization, (req, res) => {
    const { orgId } = getAuthContext(req);
    const proposal = db.proposals.get(req.params.id);
    if (!proposal || proposal.organization_id !== orgId) {
      return res.status(404).json({ error: "Proposal not found in current organization scope" });
    }
    const buyer = db.buyers.get(proposal.buyer_id);
    res.json({ proposal, buyer });
  });

  app.post("/api/proposals", requireAuth, requireOrganization, (req, res) => {
    const { orgId } = getAuthContext(req);
    const {
      buyer_id,
      title,
      proposed_terms,
      advance_percentage,
      milestone_payments,
      discount_percentage,
      discount_days,
      late_fee_percentage,
      notes,
    } = req.body;

    const buyer = buyer_id ? db.buyers.get(buyer_id) : null;
    const newProposal: Proposal = {
      id: `prop_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      organization_id: orgId,
      buyer_id: buyer ? buyer.id : (buyer_id || ""),
      buyer_name: buyer ? buyer.name : (req.body.buyer_name || "Enterprise Partner"),
      title: title || `Payment Terms Optimization Proposal — ${buyer ? buyer.name : "Client"}`,
      current_terms: buyer ? buyer.current_payment_terms : "Net 60",
      proposed_terms: proposed_terms || "30% Adv + Net 30",
      advance_percentage: Number(advance_percentage) || 30,
      milestone_payments: milestone_payments || [
        { stage: "Order Confirmation", percentage: 30, trigger: "Upon PO Issuance" },
        { stage: "Fulfillment & Dispatch", percentage: 40, trigger: "Upon Shipping Docs" },
        { stage: "Final Acceptance", percentage: 30, trigger: "Net 30 Days" },
      ],
      final_payment_percentage: 30,
      due_days: 30,
      discount_percentage: Number(discount_percentage) || 2.0,
      discount_days: Number(discount_days) || 10,
      late_fee_percentage: Number(late_fee_percentage) || 1.5,
      notes: notes || "Includes 2% prompt settlement incentive clause.",
      status: (req.body.status as any) || "draft",
      created_at: new Date().toISOString(),
      expires_at: new Date(Date.now() + 45 * 86400000).toISOString(),
    };

    db.proposals.set(newProposal.id, newProposal);
    res.status(201).json({ proposal: newProposal, success: true });
  });

  app.put("/api/proposals/:id/status", requireAuth, requireOrganization, (req, res) => {
    const { orgId } = getAuthContext(req);
    const { status } = req.body;
    const proposal = db.proposals.get(req.params.id);
    if (!proposal || proposal.organization_id !== orgId) {
      return res.status(404).json({ error: "Proposal not found in current organization scope" });
    }

    const updated: Proposal = { ...proposal, status };
    db.proposals.set(proposal.id, updated);
    res.json({ proposal: updated, success: true });
  });

  // ==========================================
  // CASH FLOW FORECAST & SIMULATOR
  // ==========================================
  app.get("/api/cashflow/forecast", requireAuth, requireOrganization, (req, res) => {
    const { orgId } = getAuthContext(req);
    const timeframe = (req.query.timeframe as any) || "90D";
    const forecast = db.getCashFlowForecast(orgId, timeframe);
    res.json(forecast);
  });

  // ==========================================
  // AI INSIGHTS FEED
  // ==========================================
  app.get("/api/insights", requireAuth, requireOrganization, (req, res) => {
    const { orgId } = getAuthContext(req);
    const list = Array.from(db.insights.values()).filter(
      (i) => i.organization_id === orgId
    );
    res.json({ insights: list });
  });

  app.delete("/api/insights/:id", requireAuth, requireOrganization, (req, res) => {
    const { orgId } = getAuthContext(req);
    const insight = db.insights.get(req.params.id);
    if (insight && insight.organization_id === orgId) {
      db.insights.delete(req.params.id);
      return res.json({ success: true });
    }
    return res.status(404).json({ error: "Insight not found" });
  });

  // ==========================================
  // REPORTS
  // ==========================================
  app.get("/api/reports/aging", requireAuth, requireOrganization, (req, res) => {
    const { orgId } = getAuthContext(req);
    const invoices = Array.from(db.invoices.values()).filter(
      (i) => i.organization_id === orgId && i.status !== "Paid" && i.status !== "Draft"
    );

    const aging = {
      current: 0,
      days_1_30: 0,
      days_31_60: 0,
      days_61_90: 0,
      days_over_90: 0,
    };

    invoices.forEach((i) => {
      if (i.status === "Overdue") {
        if (i.overdue_days <= 30) aging.days_1_30 += (i.amount || 0);
        else if (i.overdue_days <= 60) aging.days_31_60 += (i.amount || 0);
        else if (i.overdue_days <= 90) aging.days_61_90 += (i.amount || 0);
        else aging.days_over_90 += (i.amount || 0);
      } else {
        aging.current += (i.amount || 0);
      }
    });

    res.json({ aging, total_outstanding: Object.values(aging).reduce((a, b) => a + b, 0) });
  });

  // ==========================================
  // HEALTH & DIAGNOSTIC TEST
  // ==========================================
  app.get("/api/health", (req, res) => {
    const { organization } = getAuthContext(req);
    res.json({
      status: "ok",
      server_time: new Date().toISOString(),
      gemini_configured: Boolean(process.env.GEMINI_API_KEY),
      organization: organization ? organization.name : "PayTerms AI Enterprise",
    });
  });

  // ==========================================
  // API 404 CATCH-ALL (PREVENTS HTML RETURN FOR API ENDPOINTS)
  // ==========================================
  app.all("/api/*", (req, res) => {
    res.status(404).json({ error: `API route not found: ${req.method} ${req.path}` });
  });

  // ==========================================
  // VITE DEVELOPMENT OR STATIC ASSETS IN PROD
  // ==========================================
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[PayTerms AI] Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
