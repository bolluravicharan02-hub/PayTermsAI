import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { db, Buyer, Invoice, Proposal, AIInsightItem } from "./server/db";
import {
  analyzePaymentTerms,
  generateNegotiationStrategy,
  generateNegotiationMessage,
  AnalysisInput,
  NegotiationStrategyInput,
  MessageGenerationInput,
} from "./server/gemini";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "20mb" }));
  app.use(express.urlencoded({ extended: true, limit: "20mb" }));

  // Request logger middleware
  app.use((req, res, next) => {
    if (req.path.startsWith("/api/")) {
      console.log(`[API] ${req.method} ${req.path}`);
    }
    next();
  });

  // ==========================================
  // AUTH & USER ENDPOINTS
  // ==========================================
  app.post("/api/auth/login", (req, res) => {
    const { email, password } = req.body;
    const user = Array.from(db.users.values()).find(
      (u) => u.email.toLowerCase() === (email || "").toLowerCase()
    );

    if (!user) {
      // Return demo user for instant login experience if standard credentials
      const defaultUser = db.users.get("user_alex_cfo");
      return res.json({
        token: "demo_jwt_token_alex_cfo",
        user: defaultUser,
        organization: db.organizations.get(defaultUser!.organization_id),
      });
    }

    const org = db.organizations.get(user.organization_id);
    return res.json({
      token: `jwt_token_${user.id}`,
      user,
      organization: org,
    });
  });

  app.post("/api/auth/register", (req, res) => {
    const { name, email, companyName, industry, role } = req.body;

    const orgId = `org_${Date.now()}`;
    const newOrg = {
      id: orgId,
      name: companyName || "New Enterprise Supplies",
      industry: industry || "Manufacturing & B2B Services",
      company_size: "10-50 employees",
      currency: "USD",
      country: "United States",
      standard_payment_terms: "Net 30",
      average_invoice_size: 25000,
      monthly_revenue: 450000,
      cashflow_target_days: 30,
      created_at: new Date().toISOString(),
    };
    db.organizations.set(orgId, newOrg);

    const userId = `user_${Date.now()}`;
    const newUser = {
      id: userId,
      name: name || "Enterprise Lead",
      email: email || "user@enterprise.io",
      password_hash: "hashed_pwd",
      organization_id: orgId,
      role: (role || "Owner") as any,
      title: "VP Finance & Operations",
      avatar_url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    db.users.set(userId, newUser);

    return res.json({
      token: `jwt_token_${newUser.id}`,
      user: newUser,
      organization: newOrg,
    });
  });

  app.get("/api/auth/me", (req, res) => {
    const defaultUser = db.users.get("user_alex_cfo");
    const org = defaultUser ? db.organizations.get(defaultUser.organization_id) : null;
    res.json({ user: defaultUser, organization: org });
  });

  // ==========================================
  // ORGANIZATION ENDPOINTS
  // ==========================================
  app.get("/api/organization", (req, res) => {
    const org = db.organizations.get("org_lumina_01");
    const team = Array.from(db.users.values()).filter((u) => u.organization_id === "org_lumina_01");
    res.json({ organization: org, team });
  });

  app.put("/api/organization", (req, res) => {
    const org = db.organizations.get("org_lumina_01");
    if (!org) return res.status(404).json({ error: "Organization not found" });

    const updated = { ...org, ...req.body };
    db.organizations.set(org.id, updated);
    res.json({ organization: updated, success: true });
  });

  // ==========================================
  // DASHBOARD & METRICS
  // ==========================================
  app.get("/api/dashboard/metrics", (req, res) => {
    const metrics = db.getDashboardMetrics("org_lumina_01");
    res.json(metrics);
  });

  // ==========================================
  // BUYERS ENDPOINTS
  // ==========================================
  app.get("/api/buyers", (req, res) => {
    const { search, risk, sort } = req.query;
    let list = Array.from(db.buyers.values()).filter((b) => b.organization_id === "org_lumina_01");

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

  app.get("/api/buyers/:id", (req, res) => {
    const buyer = db.buyers.get(req.params.id);
    if (!buyer) return res.status(404).json({ error: "Buyer not found" });

    const invoices = Array.from(db.invoices.values()).filter((i) => i.buyer_id === buyer.id);
    const payments = Array.from(db.paymentRecords.values()).filter((p) => p.buyer_id === buyer.id);
    const session = Array.from(db.negotiationSessions.values()).find((s) => s.buyer_id === buyer.id);
    const proposals = Array.from(db.proposals.values()).filter((p) => p.buyer_id === buyer.id);

    res.json({ buyer, invoices, payments, negotiationSession: session, proposals });
  });

  app.post("/api/buyers", (req, res) => {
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
      id: `buyer_${Date.now()}`,
      organization_id: "org_lumina_01",
      name: name || company_name,
      company_name: company_name || name,
      industry: industry || "General Commercial",
      annual_transaction_value: Number(annual_transaction_value) || 200000,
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

  app.put("/api/buyers/:id", (req, res) => {
    const buyer = db.buyers.get(req.params.id);
    if (!buyer) return res.status(404).json({ error: "Buyer not found" });

    const updated = { ...buyer, ...req.body, updated_at: new Date().toISOString() };
    db.buyers.set(buyer.id, updated);
    res.json({ buyer: updated, success: true });
  });

  app.delete("/api/buyers/:id", (req, res) => {
    if (db.buyers.has(req.params.id)) {
      db.buyers.delete(req.params.id);
      return res.json({ success: true });
    }
    return res.status(404).json({ error: "Buyer not found" });
  });

  // ==========================================
  // INVOICES ENDPOINTS
  // ==========================================
  app.get("/api/invoices", (req, res) => {
    const { status, buyer_id, search } = req.query;
    let list = Array.from(db.invoices.values()).filter(
      (i) => i.organization_id === "org_lumina_01"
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

  app.post("/api/invoices", (req, res) => {
    const { buyer_id, invoice_number, amount, issue_date, due_date, payment_terms, notes } =
      req.body;

    const buyer = db.buyers.get(buyer_id);
    const newInvoice: Invoice = {
      id: `inv_${Date.now()}`,
      organization_id: "org_lumina_01",
      buyer_id: buyer_id || "buyer_acme_corp",
      buyer_name: buyer ? buyer.name : "Enterprise Client",
      invoice_number: invoice_number || `INV-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`,
      amount: Number(amount) || 10000,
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

  app.put("/api/invoices/:id/mark-paid", (req, res) => {
    const invoice = db.invoices.get(req.params.id);
    if (!invoice) return res.status(404).json({ error: "Invoice not found" });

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
  app.post("/api/invoices/import-csv", (req, res) => {
    const { rows } = req.body;
    if (!Array.isArray(rows) || rows.length === 0) {
      return res.status(400).json({ error: "No rows provided for import" });
    }

    const imported: Invoice[] = [];
    rows.forEach((r, idx) => {
      let buyer = Array.from(db.buyers.values()).find(
        (b) => b.name.toLowerCase() === (r.buyer_name || "").toLowerCase()
      );
      if (!buyer) {
        buyer = db.buyers.get("buyer_acme_corp");
      }

      const inv: Invoice = {
        id: `inv_imp_${Date.now()}_${idx}`,
        organization_id: "org_lumina_01",
        buyer_id: buyer ? buyer.id : "buyer_acme_corp",
        buyer_name: r.buyer_name || (buyer ? buyer.name : "Imported Client"),
        invoice_number: r.invoice_number || `INV-IMP-${100 + idx}`,
        amount: Number(r.amount) || 15000,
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
  // PAYMENT TERM ANALYSIS (GEMINI AI + STITCH DESIGN)
  // ==========================================
  app.post("/api/analysis/run", async (req, res) => {
    try {
      const { buyerId } = req.body;
      const buyer = db.buyers.get(buyerId || "buyer_acme_corp");
      if (!buyer) {
        return res.status(404).json({ error: "Buyer not found" });
      }

      const buyerInvoices = Array.from(db.invoices.values()).filter((i) => i.buyer_id === buyer.id);
      const outstanding = buyerInvoices
        .filter((i) => i.status !== "Paid" && i.status !== "Draft")
        .reduce((sum, i) => sum + i.amount, 0);

      const input: AnalysisInput = {
        buyerName: buyer.name,
        industry: buyer.industry,
        annualValue: buyer.annual_transaction_value,
        currentTerms: buyer.current_payment_terms,
        averagePaymentDays: buyer.average_payment_days,
        latePaymentRate: buyer.late_payment_rate,
        outstandingAmount: outstanding || 160500,
        relationshipMonths: buyer.relationship_months,
        recentInvoicesSummary: `${buyerInvoices.length} invoices logged, with recent payment variance averaging ${buyer.average_payment_days} days.`,
      };

      const result = await analyzePaymentTerms(input);
      res.json({ analysis: result, buyer, outstandingAmount: outstanding });
    } catch (err: any) {
      console.error("Payment Analysis API Error:", err);
      res.status(500).json({ error: err.message || "Failed to analyze payment terms" });
    }
  });

  // ==========================================
  // NEGOTIATION COPILOT (GEMINI AI + STITCH DESIGN)
  // ==========================================
  app.get("/api/negotiation/session/:buyerId", (req, res) => {
    const { buyerId } = req.params;
    const buyer = db.buyers.get(buyerId);
    if (!buyer) return res.status(404).json({ error: "Buyer not found" });

    let session = Array.from(db.negotiationSessions.values()).find((s) => s.buyer_id === buyer.id);
    const invoices = Array.from(db.invoices.values())
      .filter((i) => i.buyer_id === buyer.id)
      .slice(0, 5);

    if (!session) {
      // Create initial session matching the Stitch visual mockup
      session = {
        id: `neg_${buyer.id}_${Date.now()}`,
        organization_id: "org_lumina_01",
        buyer_id: buyer.id,
        buyer_name: buyer.name,
        current_terms: buyer.current_payment_terms,
        target_terms: "Net 15",
        status: "active",
        health_score: buyer.health_score || 82,
        key_leverage: `${buyer.name}'s late payment rate on ${buyer.current_payment_terms} invoices is ${buyer.late_payment_rate}%. Use this to justify moving to Net 15 with a 2% early payment discount, offsetting their cash flow impact.`,
        timing_advantage: `We are approaching their fiscal quarter-end. Enterprise procurement typically clears accounts payable before closing books. Push for immediate settlement terms.`,
        relationship_value: `Volume with ${buyer.name} has grown steadily over ${buyer.relationship_months} months. Remind procurement of 99.4% on-time fulfillment to negotiate favorable terms over rigid default vendor policies.`,
        subject: `Updating our payment terms for 2025`,
        to_email: buyer.contact_email || "procurement@acmecorp.com",
        contact_name: buyer.contact_name || "Procurement Lead",
        tone: "professional",
        draft_body: `Hi ${buyer.contact_name || "Sarah"},\n\nI hope this email finds you well as we approach the end of the quarter.\n\nAs we prepare for our 2025 contract renewal, I wanted to discuss a slight adjustment to our payment structure. Given our 40% increase in volume this past year and our commitment to maintaining priority service levels for ${buyer.name}, we are proposing an update to our terms.\n\nWe would like to shift from ${buyer.current_payment_terms} to Net 15. To help offset any cash flow adjustments on your end, we are happy to offer a 2% early payment discount for invoices settled within 10 days.\n\nReviewing our recent history, this structure aligns well with your typical payment cadences and provides an opportunity for cost savings on your end.\n\nLet me know if you have time for a brief call next Tuesday to finalize these details.\n\nBest regards,\nAlex Sterling\nCFO & VP Finance`,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      db.negotiationSessions.set(session.id, session);
    }

    res.json({ session, buyer, recentInvoices: invoices });
  });

  app.post("/api/negotiation/strategy", async (req, res) => {
    try {
      const { buyerId, recommendedTerms, objective, constraints } = req.body;
      const buyer = db.buyers.get(buyerId || "buyer_acme_corp");
      if (!buyer) return res.status(404).json({ error: "Buyer not found" });

      const input: NegotiationStrategyInput = {
        buyerName: buyer.name,
        industry: buyer.industry,
        currentTerms: buyer.current_payment_terms,
        recommendedTerms: recommendedTerms || "Net 15",
        averagePaymentDays: buyer.average_payment_days,
        latePaymentRate: buyer.late_payment_rate,
        annualVolume: buyer.annual_transaction_value,
        relationshipMonths: buyer.relationship_months,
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

  app.post("/api/negotiation/generate-message", async (req, res) => {
    try {
      const { buyerId, tone, proposedTerms, customContext } = req.body;
      const buyer = db.buyers.get(buyerId || "buyer_acme_corp");
      if (!buyer) return res.status(404).json({ error: "Buyer not found" });

      const user = db.users.get("user_alex_cfo");
      const input: MessageGenerationInput = {
        buyerName: buyer.name,
        contactName: buyer.contact_name,
        contactEmail: buyer.contact_email,
        senderName: user ? user.name : "Alex Sterling",
        senderTitle: user ? user.title : "CFO & VP Finance",
        currentTerms: buyer.current_payment_terms,
        proposedTerms: proposedTerms || "Net 15",
        tone: (tone as any) || "professional",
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

  app.put("/api/negotiation/session/:id", (req, res) => {
    const session = db.negotiationSessions.get(req.params.id);
    if (!session) return res.status(404).json({ error: "Session not found" });

    const updated = { ...session, ...req.body, updated_at: new Date().toISOString() };
    db.negotiationSessions.set(session.id, updated);
    res.json({ session: updated, success: true });
  });

  // ==========================================
  // PROPOSALS ENDPOINTS
  // ==========================================
  app.get("/api/proposals", (req, res) => {
    const list = Array.from(db.proposals.values()).filter(
      (p) => p.organization_id === "org_lumina_01"
    );
    res.json({ proposals: list });
  });

  app.get("/api/proposals/:id", (req, res) => {
    const proposal = db.proposals.get(req.params.id);
    if (!proposal) return res.status(404).json({ error: "Proposal not found" });
    const buyer = db.buyers.get(proposal.buyer_id);
    res.json({ proposal, buyer });
  });

  app.post("/api/proposals", (req, res) => {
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

    const buyer = db.buyers.get(buyer_id || "buyer_acme_corp");
    const newProposal: Proposal = {
      id: `prop_${Date.now()}`,
      organization_id: "org_lumina_01",
      buyer_id: buyer ? buyer.id : "buyer_acme_corp",
      buyer_name: buyer ? buyer.name : "Enterprise Partner",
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
      status: "draft",
      created_at: new Date().toISOString(),
      expires_at: new Date(Date.now() + 45 * 86400000).toISOString(),
    };

    db.proposals.set(newProposal.id, newProposal);
    res.status(201).json({ proposal: newProposal, success: true });
  });

  app.put("/api/proposals/:id/status", (req, res) => {
    const { status } = req.body;
    const proposal = db.proposals.get(req.params.id);
    if (!proposal) return res.status(404).json({ error: "Proposal not found" });

    const updated: Proposal = { ...proposal, status };
    db.proposals.set(proposal.id, updated);
    res.json({ proposal: updated, success: true });
  });

  // ==========================================
  // CASH FLOW FORECAST & SIMULATOR
  // ==========================================
  app.get("/api/cashflow/forecast", (req, res) => {
    const timeframe = (req.query.timeframe as any) || "90D";
    const forecast = db.getCashFlowForecast("org_lumina_01", timeframe);
    res.json(forecast);
  });

  // ==========================================
  // AI INSIGHTS FEED
  // ==========================================
  app.get("/api/insights", (req, res) => {
    const list = Array.from(db.insights.values()).filter(
      (i) => i.organization_id === "org_lumina_01"
    );
    res.json({ insights: list });
  });

  app.delete("/api/insights/:id", (req, res) => {
    if (db.insights.has(req.params.id)) {
      db.insights.delete(req.params.id);
      return res.json({ success: true });
    }
    return res.status(404).json({ error: "Insight not found" });
  });

  // ==========================================
  // REPORTS
  // ==========================================
  app.get("/api/reports/aging", (req, res) => {
    const invoices = Array.from(db.invoices.values()).filter(
      (i) => i.organization_id === "org_lumina_01" && i.status !== "Paid" && i.status !== "Draft"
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
        if (i.overdue_days <= 30) aging.days_1_30 += i.amount;
        else if (i.overdue_days <= 60) aging.days_31_60 += i.amount;
        else if (i.overdue_days <= 90) aging.days_61_90 += i.amount;
        else aging.days_over_90 += i.amount;
      } else {
        aging.current += i.amount;
      }
    });

    res.json({ aging, total_outstanding: Object.values(aging).reduce((a, b) => a + b, 0) });
  });

  // ==========================================
  // HEALTH & DIAGNOSTIC TEST
  // ==========================================
  app.get("/api/health", (req, res) => {
    res.json({
      status: "ok",
      server_time: new Date().toISOString(),
      gemini_configured: Boolean(process.env.GEMINI_API_KEY),
      organization: "Apex Global Manufacturing & Supply",
    });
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
