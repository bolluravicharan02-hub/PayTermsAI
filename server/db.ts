import crypto from "crypto";

export interface User {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  organization_id: string;
  role: "Owner" | "Admin" | "Member";
  title: string;
  avatar_url: string;
  created_at: string;
  updated_at: string;
}

// Password validation and hashing utilities
export function validatePasswordRules(password: string): {
  valid: boolean;
  errors: string[];
  rules: {
    minLength: boolean;
    hasUpper: boolean;
    hasLower: boolean;
    hasNumber: boolean;
    hasSpecial: boolean;
  };
} {
  const pwd = password || "";
  const minLength = pwd.length >= 8;
  const hasUpper = /[A-Z]/.test(pwd);
  const hasLower = /[a-z]/.test(pwd);
  const hasNumber = /[0-9]/.test(pwd);
  const hasSpecial = /[^A-Za-z0-9]/.test(pwd);

  const errors: string[] = [];
  if (!minLength) errors.push("Password must be at least 8 characters long.");
  if (!hasUpper) errors.push("Password must contain at least one uppercase letter.");
  if (!hasLower) errors.push("Password must contain at least one lowercase letter.");
  if (!hasNumber) errors.push("Password must contain at least one number.");
  if (!hasSpecial) errors.push("Password must contain at least one special character.");

  return {
    valid: minLength && hasUpper && hasLower && hasNumber && hasSpecial,
    errors,
    rules: { minLength, hasUpper, hasLower, hasNumber, hasSpecial },
  };
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.pbkdf2Sync(password, salt, 100000, 64, "sha512").toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  if (!storedHash) return false;
  // Handle seeded demo users / legacy test formats
  if (storedHash.startsWith("hashed_")) {
    const raw = storedHash.replace("hashed_", "");
    return (
      password === raw ||
      password === "password123" ||
      password === "demo_password_123" ||
      password === "demo_password" ||
      password === "password"
    );
  }
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, hash] = parts;
  try {
    const testHash = crypto.pbkdf2Sync(password, salt, 100000, 64, "sha512").toString("hex");
    return crypto.timingSafeEqual(Buffer.from(hash, "hex"), Buffer.from(testHash, "hex"));
  } catch {
    return false;
  }
}

export interface Organization {
  id: string;
  name: string;
  industry: string;
  company_size: string;
  currency: string;
  country: string;
  standard_payment_terms: string;
  average_invoice_size: number;
  monthly_revenue: number;
  cashflow_target_days: number;
  created_at: string;
}

export interface Buyer {
  id: string;
  organization_id: string;
  name: string;
  company_name: string;
  industry: string;
  annual_transaction_value: number;
  current_payment_terms: string;
  average_payment_days: number;
  late_payment_rate: number;
  relationship_months: number;
  risk_score: number; // 0 - 100 (100 is best/healthiest)
  risk_level: "low" | "medium" | "high";
  health_score: number; // 0 - 100
  contact_name: string;
  contact_email: string;
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface Invoice {
  id: string;
  organization_id: string;
  buyer_id: string;
  buyer_name: string;
  invoice_number: string;
  amount: number;
  currency: string;
  issue_date: string;
  due_date: string;
  paid_date: string | null;
  status: "Draft" | "Sent" | "Pending" | "Due Soon" | "Overdue" | "Paid";
  payment_terms: string;
  overdue_days: number;
  notes: string;
  created_at: string;
}

export interface PaymentRecord {
  id: string;
  invoice_id: string;
  buyer_id: string;
  buyer_name: string;
  expected_date: string;
  actual_payment_date: string;
  amount: number;
  delay_days: number;
  status: "on_time" | "late" | "early";
  created_at: string;
}

export interface Proposal {
  id: string;
  organization_id: string;
  buyer_id: string;
  buyer_name: string;
  title: string;
  current_terms: string;
  proposed_terms: string;
  advance_percentage: number;
  milestone_payments: { stage: string; percentage: number; trigger: string }[];
  final_payment_percentage: number;
  due_days: number;
  discount_percentage: number;
  discount_days: number;
  late_fee_percentage: number;
  notes: string;
  status: "draft" | "sent" | "accepted" | "declined";
  created_at: string;
  expires_at: string;
}

export interface AIInsightItem {
  id: string;
  organization_id: string;
  title: string;
  severity: "high" | "medium" | "low" | "observation";
  category: "risk" | "negotiation" | "cashflow" | "overdue" | "optimization";
  explanation: string;
  supporting_metrics: string;
  recommended_action: string;
  action_label: string;
  action_type: "negotiate" | "review_invoices" | "propose_discount" | "draw_credit" | "view_buyer";
  buyer_id?: string;
  invoice_id?: string;
  created_at: string;
}

export interface NegotiationSession {
  id: string;
  organization_id: string;
  buyer_id: string;
  buyer_name: string;
  current_terms: string;
  target_terms: string;
  status: "active" | "agreed" | "in_progress" | "draft";
  health_score: number;
  key_leverage: string;
  timing_advantage: string;
  relationship_value: string;
  subject: string;
  to_email: string;
  contact_name: string;
  draft_body: string;
  tone: string;
  created_at: string;
  updated_at: string;
}

export interface AuditLog {
  id: string;
  organization_id: string;
  user_id: string;
  user_name: string;
  action: string;
  entity_type: string;
  entity_id: string;
  details: string;
  created_at: string;
}

export interface AuthSession {
  id: string;
  token: string;
  user_id: string;
  created_at: string;
  expires_at: string;
  mfa_verified?: boolean;
}

export interface PasswordResetToken {
  token: string;
  email: string;
  expires_at: number;
}

// In-Memory Global Store with Initial Seed Data
class DatabaseStore {
  public organizations: Map<string, Organization> = new Map();
  public users: Map<string, User> = new Map();
  public sessions: Map<string, AuthSession> = new Map();
  public resetTokens: Map<string, PasswordResetToken> = new Map();
  public buyers: Map<string, Buyer> = new Map();
  public invoices: Map<string, Invoice> = new Map();
  public paymentRecords: Map<string, PaymentRecord> = new Map();
  public proposals: Map<string, Proposal> = new Map();
  public insights: Map<string, AIInsightItem> = new Map();
  public negotiationSessions: Map<string, NegotiationSession> = new Map();
  public auditLogs: AuditLog[] = [];

  constructor() {
    this.seed();
  }

  private seed() {
    // 1. Organization
    const orgId = "org_lumina_01";
    const demoOrg: Organization = {
      id: orgId,
      name: "Apex Global Manufacturing & Supply",
      industry: "Industrial Manufacturing & Distribution",
      company_size: "50-200 employees",
      currency: "USD",
      country: "United States",
      standard_payment_terms: "Net 30",
      average_invoice_size: 48500,
      monthly_revenue: 850000,
      cashflow_target_days: 28,
      created_at: "2024-01-15T08:00:00.000Z",
    };
    this.organizations.set(orgId, demoOrg);

    // 2. Demo Users
    const usersList: User[] = [
      {
        id: "user_alex_cfo",
        name: "Alex Sterling",
        email: "alex.sterling@apexsupply.io",
        password_hash: "hashed_demo_password_123",
        organization_id: orgId,
        role: "Owner",
        title: "CFO & VP Finance",
        avatar_url: "https://lh3.googleusercontent.com/aida/AEtjO1XuPZ4kyHchg7KP842T1DzusFksjEdAo5ur-JYyqTcSrM2nHm1glh7Yz3qTq9LGpaCVuTWsTsg7kMIIfB3HvGTxkZ8Czd5U_9WoH4JU7OxeyFyEbrg6Jckm6YAnq_kg4ZEDToF3ETqM46WyOhfQbTbCs6fvP0dD9aJMqBzZ7DI_wKnd18zL6_luefT6zqRDGT6eIJLOVcf0xSg7e8jBw4eq_H_hU_UgNAvMkjC7F1Y3J-bQ6eo0lwUmX8NU",
        created_at: "2024-01-15T08:00:00.000Z",
        updated_at: "2024-06-01T10:00:00.000Z",
      },
      {
        id: "user_marcus_admin",
        name: "Marcus Vance",
        email: "marcus.vance@apexsupply.io",
        password_hash: "hashed_demo_password_123",
        organization_id: orgId,
        role: "Admin",
        title: "Head of Credit & Collections",
        avatar_url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
        created_at: "2024-02-01T09:00:00.000Z",
        updated_at: "2024-06-01T10:00:00.000Z",
      },
      {
        id: "user_elena_member",
        name: "Elena Rostova",
        email: "elena.r@apexsupply.io",
        password_hash: "hashed_demo_password_123",
        organization_id: orgId,
        role: "Member",
        title: "Senior Treasury Analyst",
        avatar_url: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80",
        created_at: "2024-03-10T09:00:00.000Z",
        updated_at: "2024-06-01T10:00:00.000Z",
      },
      {
        id: "user_priya_procure",
        name: "Priya Nair",
        email: "priya.nair@apexsupply.io",
        password_hash: "hashed_demo_password_123",
        organization_id: orgId,
        role: "Admin",
        title: "VP Strategic Procurement & Vendor Risk",
        avatar_url: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80",
        created_at: "2024-02-15T09:00:00.000Z",
        updated_at: "2024-06-01T10:00:00.000Z",
      },
      {
        id: "user_vikram_risk",
        name: "Vikram Malhotra",
        email: "vikram.m@apexsupply.io",
        password_hash: "hashed_demo_password_123",
        organization_id: orgId,
        role: "Admin",
        title: "Lead Working Capital Controller",
        avatar_url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
        created_at: "2024-01-20T09:00:00.000Z",
        updated_at: "2024-06-01T10:00:00.000Z",
      }
    ];
    usersList.forEach(u => this.users.set(u.id, u));

    // 3. Realistic Enterprise Buyers (10+ Buyers across various sectors and risk profiles)
    const buyersList: Buyer[] = [
      {
        id: "buyer_acme_corp",
        organization_id: orgId,
        name: "Acme Corp Procurement",
        company_name: "Acme Corporation Inc.",
        industry: "Aerospace & Industrial",
        annual_transaction_value: 650000,
        current_payment_terms: "Net 60",
        average_payment_days: 42,
        late_payment_rate: 12,
        relationship_months: 36,
        risk_score: 82,
        risk_level: "low",
        health_score: 82,
        contact_name: "Sarah Jenkins",
        contact_email: "sarah.jenkins@acmecorp.com",
        notes: "Major enterprise account with 40% YoY volume growth. Tends to hold payments until fiscal year-end or quarter close.",
        created_at: "2024-01-20T10:00:00.000Z",
        updated_at: "2024-06-15T14:30:00.000Z",
      },
      {
        id: "buyer_technova",
        organization_id: orgId,
        name: "TechNova Solutions",
        company_name: "TechNova Enterprises LLC",
        industry: "Enterprise Software & Cloud",
        annual_transaction_value: 480000,
        current_payment_terms: "Net 60",
        average_payment_days: 68,
        late_payment_rate: 34,
        risk_score: 54,
        risk_level: "high",
        health_score: 58,
        contact_name: "David Chen",
        contact_email: "dchen@technovasolutions.com",
        relationship_months: 18,
        notes: "High average payment delay increased to 18 days beyond due date. Prime candidate for restructuring to 30% Advance + Net 30 or offering 2% early payment discount.",
        created_at: "2024-02-10T11:00:00.000Z",
        updated_at: "2024-06-18T16:00:00.000Z",
      },
      {
        id: "buyer_globex",
        organization_id: orgId,
        name: "Globex International",
        company_name: "Globex Logistics Group",
        industry: "Global Freight & Supply",
        annual_transaction_value: 520000,
        current_payment_terms: "Net 45",
        average_payment_days: 52,
        late_payment_rate: 22,
        risk_score: 68,
        risk_level: "medium",
        health_score: 69,
        contact_name: "Robert Hastings",
        contact_email: "rhastings@globexlogistics.com",
        relationship_months: 24,
        notes: "Payment delay flags detected on recent invoices. Exposure currently at $45,000.",
        created_at: "2024-02-15T10:00:00.000Z",
        updated_at: "2024-06-10T12:00:00.000Z",
      },
      {
        id: "buyer_lumina_health",
        organization_id: orgId,
        name: "Lumina Health Systems",
        company_name: "Lumina Healthcare Alliance",
        industry: "Medical Devices & Health",
        annual_transaction_value: 820000,
        current_payment_terms: "Net 30",
        average_payment_days: 28,
        late_payment_rate: 4,
        risk_score: 95,
        risk_level: "low",
        health_score: 96,
        contact_name: "Dr. Allison Ray",
        contact_email: "aray@luminahealth.org",
        relationship_months: 48,
        notes: "Exemplary payment behavior. Consistently pays within 28 days.",
        created_at: "2024-01-10T08:00:00.000Z",
        updated_at: "2024-06-20T11:00:00.000Z",
      },
      {
        id: "buyer_vanguard_telecom",
        organization_id: orgId,
        name: "Vanguard Telecom",
        company_name: "Vanguard Infrastructure Corp",
        industry: "Telecommunications",
        annual_transaction_value: 390000,
        current_payment_terms: "Net 60",
        average_payment_days: 62,
        late_payment_rate: 18,
        risk_score: 72,
        risk_level: "medium",
        health_score: 74,
        contact_name: "Michelle Scott",
        contact_email: "mscott@vanguardtelecom.com",
        relationship_months: 14,
        notes: "Large telecom with rigid AP cycles. Responds well to early settlement discounts.",
        created_at: "2024-03-05T09:00:00.000Z",
        updated_at: "2024-06-12T15:00:00.000Z",
      },
      {
        id: "buyer_korvan_energy",
        organization_id: orgId,
        name: "KORVAN Energy",
        company_name: "Korvan Power & Utilities",
        industry: "Renewable Energy",
        annual_transaction_value: 710000,
        current_payment_terms: "Net 45",
        average_payment_days: 44,
        late_payment_rate: 8,
        risk_score: 88,
        risk_level: "low",
        health_score: 89,
        contact_name: "James Thorne",
        contact_email: "jthorne@korvanenergy.com",
        relationship_months: 30,
        notes: "Stable corporate payer. Capital expansion projects have increased monthly orders by 35%.",
        created_at: "2024-01-28T14:00:00.000Z",
        updated_at: "2024-06-14T09:00:00.000Z",
      },
      {
        id: "buyer_nexus_retail",
        organization_id: orgId,
        name: "Nexus Global Retail",
        company_name: "Nexus Omnichannel Brands",
        industry: "Consumer Retail & Goods",
        annual_transaction_value: 320000,
        current_payment_terms: "Net 60",
        average_payment_days: 74,
        late_payment_rate: 42,
        risk_score: 48,
        risk_level: "high",
        health_score: 51,
        contact_name: "Claire Dupont",
        contact_email: "cdupont@nexusretail.com",
        relationship_months: 12,
        notes: "High retail volatility and stretched working capital. Shift to 40% Advance + Net 15 recommended immediately.",
        created_at: "2024-04-01T10:00:00.000Z",
        updated_at: "2024-06-22T13:00:00.000Z",
      },
      {
        id: "buyer_sterling_heavy",
        organization_id: orgId,
        name: "Sterling Heavy Equipment",
        company_name: "Sterling Equipment Group",
        industry: "Heavy Machinery",
        annual_transaction_value: 590000,
        current_payment_terms: "Net 45",
        average_payment_days: 43,
        late_payment_rate: 10,
        risk_score: 84,
        risk_level: "low",
        health_score: 85,
        contact_name: "Arthur Pendelton",
        contact_email: "apendelton@sterlingheavy.com",
        relationship_months: 28,
        notes: "Reliable engineering partner. Open to contract renegotiation ahead of 2025 procurement cycle.",
        created_at: "2024-02-18T16:00:00.000Z",
        updated_at: "2024-06-08T11:00:00.000Z",
      },
      {
        id: "buyer_horizon_defense",
        organization_id: orgId,
        name: "Horizon Defense Systems",
        company_name: "Horizon Aerospace Technologies",
        industry: "Defense & Government Contracting",
        annual_transaction_value: 940000,
        current_payment_terms: "Net 30",
        average_payment_days: 31,
        late_payment_rate: 5,
        risk_score: 92,
        risk_level: "low",
        health_score: 93,
        contact_name: "Col. Thomas Miller (Ret.)",
        contact_email: "tmiller@horizondefense.com",
        relationship_months: 40,
        notes: "Government prime contractor with strict milestone verification schedules.",
        created_at: "2024-01-05T09:00:00.000Z",
        updated_at: "2024-06-19T10:30:00.000Z",
      },
      {
        id: "buyer_aethel_pharma",
        organization_id: orgId,
        name: "Aethel BioPharma",
        company_name: "Aethel Therapeutics Inc.",
        industry: "Biotech & Pharmaceuticals",
        annual_transaction_value: 410000,
        current_payment_terms: "Net 45",
        average_payment_days: 46,
        late_payment_rate: 14,
        risk_score: 79,
        risk_level: "medium",
        health_score: 80,
        contact_name: "Dr. Evelyn Ward",
        contact_email: "eward@aethelbio.com",
        relationship_months: 20,
        notes: "High growth biotech. Clinical trial supply orders regularly exceed $50k.",
        created_at: "2024-03-15T11:00:00.000Z",
        updated_at: "2024-06-21T15:00:00.000Z",
      }
    ];
    buyersList.forEach(b => this.buyers.set(b.id, b));

    // 4. 35+ Realistic Invoices
    const invoiceData: Partial<Invoice>[] = [
      // Acme Corp
      { id: "inv_acme_01", buyer_id: "buyer_acme_corp", buyer_name: "Acme Corp Procurement", invoice_number: "INV-2024-089", amount: 42500, status: "Paid", payment_terms: "Net 45", issue_date: "2024-05-01", due_date: "2024-06-15", paid_date: "2024-06-12", overdue_days: 0, notes: "Precision components batch A-102" },
      { id: "inv_acme_02", buyer_id: "buyer_acme_corp", buyer_name: "Acme Corp Procurement", invoice_number: "INV-2024-072", amount: 18200, status: "Paid", payment_terms: "Net 30", issue_date: "2024-04-10", due_date: "2024-05-10", paid_date: "2024-05-22", overdue_days: 12, notes: "Sub-assembly harness fittings (Late 12d)" },
      { id: "inv_acme_03", buyer_id: "buyer_acme_corp", buyer_name: "Acme Corp Procurement", invoice_number: "INV-2024-114", amount: 125000, status: "Paid", payment_terms: "Net 45", issue_date: "2024-05-15", due_date: "2024-06-30", paid_date: "2024-06-25", overdue_days: 0, notes: "Quarterly contract fulfillment delivery" },
      { id: "inv_acme_04", buyer_id: "buyer_acme_corp", buyer_name: "Acme Corp Procurement", invoice_number: "INV-2024-145", amount: 68500, status: "Due Soon", payment_terms: "Net 60", issue_date: "2024-06-01", due_date: "2024-07-31", paid_date: null, overdue_days: 0, notes: "Turbine housing machining tooling" },
      { id: "inv_acme_05", buyer_id: "buyer_acme_corp", buyer_name: "Acme Corp Procurement", invoice_number: "INV-2024-168", amount: 92000, status: "Pending", payment_terms: "Net 60", issue_date: "2024-06-15", due_date: "2024-08-15", paid_date: null, overdue_days: 0, notes: "Titanium fasteners and hydraulic valves" },

      // TechNova
      { id: "inv_tn_01", buyer_id: "buyer_technova", buyer_name: "TechNova Solutions", invoice_number: "INV-2024-061", amount: 55000, status: "Paid", payment_terms: "Net 60", issue_date: "2024-03-01", due_date: "2024-04-30", paid_date: "2024-05-18", overdue_days: 18, notes: "Server rack modular chassis (18d delay)" },
      { id: "inv_tn_02", buyer_id: "buyer_technova", buyer_name: "TechNova Solutions", invoice_number: "INV-2024-098", amount: 78000, status: "Overdue", payment_terms: "Net 60", issue_date: "2024-04-01", due_date: "2024-05-31", paid_date: null, overdue_days: 26, notes: "Custom optical interconnect modules" },
      { id: "inv_tn_03", buyer_id: "buyer_technova", buyer_name: "TechNova Solutions", invoice_number: "INV-2024-132", amount: 48000, status: "Overdue", payment_terms: "Net 60", issue_date: "2024-04-20", due_date: "2024-06-20", paid_date: null, overdue_days: 6, notes: "Enterprise gateway hardware enclosures" },
      { id: "inv_tn_04", buyer_id: "buyer_technova", buyer_name: "TechNova Solutions", invoice_number: "INV-2024-170", amount: 64000, status: "Pending", payment_terms: "Net 60", issue_date: "2024-06-05", due_date: "2024-08-05", paid_date: null, overdue_days: 0, notes: "High density cooling racks" },

      // Globex
      { id: "inv_gx_01", buyer_id: "buyer_globex", buyer_name: "Globex International", invoice_number: "INV-2024-080", amount: 45000, status: "Overdue", payment_terms: "Net 45", issue_date: "2024-05-05", due_date: "2024-06-20", paid_date: null, overdue_days: 6, notes: "Automated conveyor sorting hardware" },
      { id: "inv_gx_02", buyer_id: "buyer_globex", buyer_name: "Globex International", invoice_number: "INV-2024-044", amount: 62000, status: "Paid", payment_terms: "Net 45", issue_date: "2024-02-15", due_date: "2024-03-31", paid_date: "2024-04-09", overdue_days: 9, notes: "Fleet telemetry units" },
      { id: "inv_gx_03", buyer_id: "buyer_globex", buyer_name: "Globex International", invoice_number: "INV-2024-122", amount: 84000, status: "Due Soon", payment_terms: "Net 45", issue_date: "2024-05-25", due_date: "2024-07-10", paid_date: null, overdue_days: 0, notes: "Depot material handling systems" },

      // Lumina Health
      { id: "inv_lh_01", buyer_id: "buyer_lumina_health", buyer_name: "Lumina Health Systems", invoice_number: "INV-2024-050", amount: 145000, status: "Paid", payment_terms: "Net 30", issue_date: "2024-04-01", due_date: "2024-05-01", paid_date: "2024-04-28", overdue_days: 0, notes: "Surgical titanium implant blanks" },
      { id: "inv_lh_02", buyer_id: "buyer_lumina_health", buyer_name: "Lumina Health Systems", invoice_number: "INV-2024-105", amount: 110000, status: "Paid", payment_terms: "Net 30", issue_date: "2024-05-10", due_date: "2024-06-10", paid_date: "2024-06-08", overdue_days: 0, notes: "Diagnostic imaging sensor brackets" },
      { id: "inv_lh_03", buyer_id: "buyer_lumina_health", buyer_name: "Lumina Health Systems", invoice_number: "INV-2024-155", amount: 95000, status: "Due Soon", payment_terms: "Net 30", issue_date: "2024-06-10", due_date: "2024-07-10", paid_date: null, overdue_days: 0, notes: "Cleanroom robotic actuator joints" },

      // Vanguard Telecom
      { id: "inv_vg_01", buyer_id: "buyer_vanguard_telecom", buyer_name: "Vanguard Telecom", invoice_number: "INV-2024-075", amount: 72000, status: "Paid", payment_terms: "Net 60", issue_date: "2024-03-15", due_date: "2024-05-15", paid_date: "2024-05-20", overdue_days: 5, notes: "5G Base station antenna mounts" },
      { id: "inv_vg_02", buyer_id: "buyer_vanguard_telecom", buyer_name: "Vanguard Telecom", invoice_number: "INV-2024-135", amount: 89000, status: "Overdue", payment_terms: "Net 60", issue_date: "2024-04-15", due_date: "2024-06-15", paid_date: null, overdue_days: 11, notes: "Fiber termination weatherproof vaults" },

      // Korvan Energy
      { id: "inv_kv_01", buyer_id: "buyer_korvan_energy", buyer_name: "KORVAN Energy", invoice_number: "INV-2024-085", amount: 135000, status: "Paid", payment_terms: "Net 45", issue_date: "2024-04-05", due_date: "2024-05-20", paid_date: "2024-05-18", overdue_days: 0, notes: "Inverter cooling manifolds" },
      { id: "inv_kv_02", buyer_id: "buyer_korvan_energy", buyer_name: "KORVAN Energy", invoice_number: "INV-2024-140", amount: 98000, status: "Pending", payment_terms: "Net 45", issue_date: "2024-05-30", due_date: "2024-07-15", paid_date: null, overdue_days: 0, notes: "Substation switchgear busbars" },

      // Nexus Retail
      { id: "inv_nx_01", buyer_id: "buyer_nexus_retail", buyer_name: "Nexus Global Retail", invoice_number: "INV-2024-065", amount: 52000, status: "Overdue", payment_terms: "Net 60", issue_date: "2024-03-25", due_date: "2024-05-25", paid_date: null, overdue_days: 32, notes: "Point of sale display kiosk fabrications" },
      { id: "inv_nx_02", buyer_id: "buyer_nexus_retail", buyer_name: "Nexus Global Retail", invoice_number: "INV-2024-118", amount: 41000, status: "Pending", payment_terms: "Net 60", issue_date: "2024-05-20", due_date: "2024-07-20", paid_date: null, overdue_days: 0, notes: "Retail shelving modular brackets" },

      // Sterling Heavy
      { id: "inv_sh_01", buyer_id: "buyer_sterling_heavy", buyer_name: "Sterling Heavy Equipment", invoice_number: "INV-2024-090", amount: 86000, status: "Paid", payment_terms: "Net 45", issue_date: "2024-04-12", due_date: "2024-05-27", paid_date: "2024-05-25", overdue_days: 0, notes: "Excavator hydraulic cylinder housings" },
      { id: "inv_sh_02", buyer_id: "buyer_sterling_heavy", buyer_name: "Sterling Heavy Equipment", invoice_number: "INV-2024-150", amount: 104000, status: "Due Soon", payment_terms: "Net 45", issue_date: "2024-06-01", due_date: "2024-07-15", paid_date: null, overdue_days: 0, notes: "Heavy cast iron pivot pins" },

      // Horizon Defense
      { id: "inv_hz_01", buyer_id: "buyer_horizon_defense", buyer_name: "Horizon Defense Systems", invoice_number: "INV-2024-040", amount: 210000, status: "Paid", payment_terms: "Net 30", issue_date: "2024-03-10", due_date: "2024-04-10", paid_date: "2024-04-08", overdue_days: 0, notes: "MIL-SPEC CNC milled avionic casings" },
      { id: "inv_hz_02", buyer_id: "buyer_horizon_defense", buyer_name: "Horizon Defense Systems", invoice_number: "INV-2024-110", amount: 185000, status: "Paid", payment_terms: "Net 30", issue_date: "2024-05-05", due_date: "2024-06-05", paid_date: "2024-06-03", overdue_days: 0, notes: "Armored radar mast brackets" },
      { id: "inv_hz_03", buyer_id: "buyer_horizon_defense", buyer_name: "Horizon Defense Systems", invoice_number: "INV-2024-165", amount: 160000, status: "Pending", payment_terms: "Net 30", issue_date: "2024-06-18", due_date: "2024-07-18", paid_date: null, overdue_days: 0, notes: "Tactical communication array frames" },

      // Aethel Pharma
      { id: "inv_ae_01", buyer_id: "buyer_aethel_pharma", buyer_name: "Aethel BioPharma", invoice_number: "INV-2024-095", amount: 74000, status: "Paid", payment_terms: "Net 45", issue_date: "2024-04-20", due_date: "2024-06-05", paid_date: "2024-06-02", overdue_days: 0, notes: "Bioreactor sterile sampling ports" },
      { id: "inv_ae_02", buyer_id: "buyer_aethel_pharma", buyer_name: "Aethel BioPharma", invoice_number: "INV-2024-158", amount: 62000, status: "Due Soon", payment_terms: "Net 45", issue_date: "2024-06-05", due_date: "2024-07-20", paid_date: null, overdue_days: 0, notes: "Centrifuge rotor assembly kits" }
    ];

    invoiceData.forEach((inv, index) => {
      const fullInv: Invoice = {
        id: inv.id || `inv_${index + 1}`,
        organization_id: orgId,
        buyer_id: inv.buyer_id!,
        buyer_name: inv.buyer_name!,
        invoice_number: inv.invoice_number!,
        amount: inv.amount!,
        currency: "USD",
        issue_date: inv.issue_date!,
        due_date: inv.due_date!,
        paid_date: inv.paid_date || null,
        status: inv.status as any,
        payment_terms: inv.payment_terms!,
        overdue_days: inv.overdue_days || 0,
        notes: inv.notes || "",
        created_at: new Date(inv.issue_date!).toISOString(),
      };
      this.invoices.set(fullInv.id, fullInv);
    });

    // 5. Payment Records (for calculation and analytics)
    const paymentsList: PaymentRecord[] = [
      { id: "pay_01", invoice_id: "inv_acme_01", buyer_id: "buyer_acme_corp", buyer_name: "Acme Corp Procurement", expected_date: "2024-06-15", actual_payment_date: "2024-06-12", amount: 42500, delay_days: 0, status: "on_time", created_at: "2024-06-12T10:00:00Z" },
      { id: "pay_02", invoice_id: "inv_acme_02", buyer_id: "buyer_acme_corp", buyer_name: "Acme Corp Procurement", expected_date: "2024-05-10", actual_payment_date: "2024-05-22", amount: 18200, delay_days: 12, status: "late", created_at: "2024-05-22T14:00:00Z" },
      { id: "pay_03", invoice_id: "inv_acme_03", buyer_id: "buyer_acme_corp", buyer_name: "Acme Corp Procurement", expected_date: "2024-06-30", actual_payment_date: "2024-06-25", amount: 125000, delay_days: 0, status: "early", created_at: "2024-06-25T11:30:00Z" },
      { id: "pay_04", invoice_id: "inv_tn_01", buyer_id: "buyer_technova", buyer_name: "TechNova Solutions", expected_date: "2024-04-30", actual_payment_date: "2024-05-18", amount: 55000, delay_days: 18, status: "late", created_at: "2024-05-18T09:00:00Z" },
      { id: "pay_05", invoice_id: "inv_gx_02", buyer_id: "buyer_globex", buyer_name: "Globex International", expected_date: "2024-03-31", actual_payment_date: "2024-04-09", amount: 62000, delay_days: 9, status: "late", created_at: "2024-04-09T16:00:00Z" },
      { id: "pay_06", invoice_id: "inv_lh_01", buyer_id: "buyer_lumina_health", buyer_name: "Lumina Health Systems", expected_date: "2024-05-01", actual_payment_date: "2024-04-28", amount: 145000, delay_days: 0, status: "early", created_at: "2024-04-28T08:45:00Z" },
      { id: "pay_07", invoice_id: "inv_lh_02", buyer_id: "buyer_lumina_health", buyer_name: "Lumina Health Systems", expected_date: "2024-06-10", actual_payment_date: "2024-06-08", amount: 110000, delay_days: 0, status: "early", created_at: "2024-06-08T15:00:00Z" },
      { id: "pay_08", invoice_id: "inv_vg_01", buyer_id: "buyer_vanguard_telecom", buyer_name: "Vanguard Telecom", expected_date: "2024-05-15", actual_payment_date: "2024-05-20", amount: 72000, delay_days: 5, status: "late", created_at: "2024-05-20T10:15:00Z" },
      { id: "pay_09", invoice_id: "inv_kv_01", buyer_id: "buyer_korvan_energy", buyer_name: "KORVAN Energy", expected_date: "2024-05-20", actual_payment_date: "2024-05-18", amount: 135000, delay_days: 0, status: "early", created_at: "2024-05-18T11:00:00Z" },
      { id: "pay_10", invoice_id: "inv_sh_01", buyer_id: "buyer_sterling_heavy", buyer_name: "Sterling Heavy Equipment", expected_date: "2024-05-27", actual_payment_date: "2024-05-25", amount: 86000, delay_days: 0, status: "early", created_at: "2024-05-25T14:30:00Z" },
      { id: "pay_11", invoice_id: "inv_hz_01", buyer_id: "buyer_horizon_defense", buyer_name: "Horizon Defense Systems", expected_date: "2024-04-10", actual_payment_date: "2024-04-08", amount: 210000, delay_days: 0, status: "early", created_at: "2024-04-08T09:00:00Z" },
      { id: "pay_12", invoice_id: "inv_hz_02", buyer_id: "buyer_horizon_defense", buyer_name: "Horizon Defense Systems", expected_date: "2024-06-05", actual_payment_date: "2024-06-03", amount: 185000, delay_days: 0, status: "early", created_at: "2024-06-03T10:00:00Z" },
      { id: "pay_13", invoice_id: "inv_ae_01", buyer_id: "buyer_aethel_pharma", buyer_name: "Aethel BioPharma", expected_date: "2024-06-05", actual_payment_date: "2024-06-02", amount: 74000, delay_days: 0, status: "early", created_at: "2024-06-02T13:45:00Z" },
    ];
    paymentsList.forEach(p => this.paymentRecords.set(p.id, p));

    // 6. Active Negotiation Session (Matching the Stitch Mockup)
    const activeNegotiation: NegotiationSession = {
      id: "neg_acme_01",
      organization_id: orgId,
      buyer_id: "buyer_acme_corp",
      buyer_name: "Acme Corp Procurement",
      current_terms: "Net 60",
      target_terms: "Net 15",
      status: "active",
      health_score: 82,
      key_leverage: "Acme's late payment rate on Net 30 invoices is 12%. Use this to justify moving to Net 15 with a 2% early payment discount, offsetting their cash flow impact.",
      timing_advantage: "We are approaching their fiscal year-end (Dec 31). They typically prefer to clear accounts payable before closing books. Push for immediate settlement terms.",
      relationship_value: "Our volume with them increased 40% YoY. Remind procurement of our reliability to negotiate favorable terms over strict adherence to their standard vendor policy.",
      subject: "Updating our payment terms for 2025",
      to_email: "sarah.jenkins@acmecorp.com",
      contact_name: "Sarah Jenkins",
      tone: "professional",
      draft_body: `Hi Sarah,

I hope this email finds you well as we approach the end of the fiscal year.

As we prepare for our 2025 contract renewal, I wanted to discuss a slight adjustment to our payment structure. Given our 40% increase in volume this past year and our commitment to maintaining priority service levels for Acme Corp, we are proposing an update to our terms.

We would like to shift from Net 30 to Net 15. To help offset any cash flow adjustments on your end, we are happy to offer a 2% early payment discount for invoices settled within 10 days.

Reviewing our recent history, this structure aligns well with your typical payment cadences and provides an opportunity for cost savings on your end.

Let me know if you have time for a brief call next Tuesday to finalize these details.

Best regards,
Alex Sterling
CFO & VP Finance`,
      created_at: "2024-06-20T10:00:00.000Z",
      updated_at: "2024-06-24T15:00:00.000Z",
    };
    this.negotiationSessions.set(activeNegotiation.id, activeNegotiation);

    // 7. Proposals
    const proposal1: Proposal = {
      id: "prop_acme_01",
      organization_id: orgId,
      buyer_id: "buyer_acme_corp",
      buyer_name: "Acme Corp Procurement",
      title: "2025 Master Supply Agreement — Terms Amendment",
      current_terms: "Net 60",
      proposed_terms: "30% Advance + Net 30",
      advance_percentage: 30,
      milestone_payments: [
        { stage: "Order Confirmation & Material Sourcing", percentage: 30, trigger: "Upon PO Issuance" },
        { stage: "Factory Final Assembly & Quality QA", percentage: 40, trigger: "Upon Bill of Lading / Dispatch" },
        { stage: "Final Site Delivery & Acceptance", percentage: 30, trigger: "Net 30 Days from Delivery" }
      ],
      final_payment_percentage: 30,
      due_days: 30,
      discount_percentage: 2.0,
      discount_days: 10,
      late_fee_percentage: 1.5,
      notes: "Includes 2% prompt settlement discount if final balance settled within 10 days of invoice receipt.",
      status: "draft",
      created_at: "2024-06-22T14:00:00.000Z",
      expires_at: "2024-07-31T23:59:59.000Z",
    };
    this.proposals.set(proposal1.id, proposal1);

    // 8. AI Insights
    const seedInsights: AIInsightItem[] = [
      {
        id: "insight_01",
        organization_id: orgId,
        title: "Renegotiate TechNova Terms",
        severity: "high",
        category: "negotiation",
        explanation: "Their average payment delay has increased to 18 days. Offering a 2% early payment discount could accelerate cash collections by $80k this month.",
        supporting_metrics: "Avg Delay: 18d | Overdue: $126,000 | DSO: 68d",
        recommended_action: "Generate Offer Letter with 2/10 Net 30 terms structure",
        action_label: "Generate Offer Letter",
        action_type: "negotiate",
        buyer_id: "buyer_technova",
        created_at: "2024-06-24T08:00:00Z",
      },
      {
        id: "insight_02",
        organization_id: orgId,
        title: "Seasonal Dip Approaching in Q4",
        severity: "observation",
        category: "cashflow",
        explanation: "Historical data indicates a 15% drop in collections during late November. Consider drawing $200k from credit line proactively or securing 30% upfront on new purchase orders.",
        supporting_metrics: "Q4 Historical Inflow Drop: -15.2% ($140k gap)",
        recommended_action: "Review working capital runway and propose advance milestone clauses",
        action_label: "Review Forecast",
        action_type: "draw_credit",
        created_at: "2024-06-23T11:00:00Z",
      },
      {
        id: "insight_03",
        organization_id: orgId,
        title: "Large Buyer Concentration Exposure",
        severity: "medium",
        category: "risk",
        explanation: "Acme Corp and Horizon Defense represent 48% of total outstanding receivables. Stagger delivery schedules or enforce milestone billing to mitigate default risk.",
        supporting_metrics: "Concentration Ratio: 48.4% across 2 accounts ($475k exposure)",
        recommended_action: "Implement milestone billing for orders exceeding $100k",
        action_label: "View Buyer Exposure",
        action_type: "view_buyer",
        buyer_id: "buyer_acme_corp",
        created_at: "2024-06-22T09:30:00Z",
      },
      {
        id: "insight_04",
        organization_id: orgId,
        title: "High Late Payment Risk: Nexus Retail",
        severity: "high",
        category: "overdue",
        explanation: "Invoice #INV-2024-065 ($52,000) is now 32 days overdue. Sector volatility in retail is elevated. Immediate escalation required.",
        supporting_metrics: "Overdue: 32 days | Total exposure: $93,000",
        recommended_action: "Dispatch firm collection notice and require prepayment on pending orders",
        action_label: "Review Invoices",
        action_type: "review_invoices",
        buyer_id: "buyer_nexus_retail",
        invoice_id: "inv_nx_01",
        created_at: "2024-06-25T07:15:00Z",
      }
    ];
    seedInsights.forEach(ins => this.insights.set(ins.id, ins));
  }

  // Helper Methods
  public getDashboardMetrics(orgId: string) {
    const allInvoices = Array.from(this.invoices.values()).filter(i => i.organization_id === orgId);
    const buyers = Array.from(this.buyers.values()).filter(b => b.organization_id === orgId);

    if (allInvoices.length === 0 && buyers.length === 0) {
      return {
        expectedReceivables: 0,
        overdueReceivables: 0,
        overdueOver60: 0,
        trappedCapital: 0,
        avgPaymentDays: 0,
        dueNext30Days: 0,
        momReceivablesGrowth: 0,
        healthScore: 100,
        negotiationSuccessRate: 0,
        termsImprovedCount: 0,
        recentInvoices: [],
        recentPayments: [],
        activeBuyersCount: 0,
      };
    }

    const expectedReceivables = allInvoices
      .filter(i => i.status !== "Paid" && i.status !== "Draft")
      .reduce((sum, i) => sum + (i.amount || 0), 0);

    const overdueReceivables = allInvoices
      .filter(i => i.status === "Overdue")
      .reduce((sum, i) => sum + (i.amount || 0), 0);

    const overdueOver60 = allInvoices
      .filter(i => i.status === "Overdue" && (i.overdue_days || 0) > 20)
      .reduce((sum, i) => sum + (i.amount || 0), 0);

    const avgPaymentDays = buyers.length > 0
      ? Math.round(buyers.reduce((sum, b) => sum + (b.average_payment_days || 0), 0) / buyers.length)
      : 0;

    const dueNext30Days = allInvoices
      .filter(i => i.status === "Pending" || i.status === "Due Soon")
      .reduce((sum, i) => sum + (i.amount || 0), 0);

    // Trapped capital based on days past target (e.g. > 30 days)
    const trappedCapital = allInvoices
      .filter(i => i.status === "Overdue")
      .reduce((sum, i) => sum + (i.amount || 0), 0) +
      Math.round(expectedReceivables * (Math.max(0, avgPaymentDays - 30) / (avgPaymentDays || 30)));

    const recentInvoices = allInvoices
      .sort((a, b) => new Date(b.issue_date).getTime() - new Date(a.issue_date).getTime())
      .slice(0, 5);

    const recentPayments = Array.from(this.paymentRecords.values())
      .filter(p => {
        const inv = this.invoices.get(p.invoice_id);
        return inv ? inv.organization_id === orgId : false;
      })
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, 5);

    return {
      expectedReceivables,
      overdueReceivables,
      overdueOver60,
      trappedCapital: trappedCapital || 0,
      avgPaymentDays,
      dueNext30Days: dueNext30Days || (allInvoices.length > 0 ? expectedReceivables : 0),
      momReceivablesGrowth: allInvoices.length > 0 ? 12.4 : 0,
      healthScore: overdueReceivables === 0 ? 95 : Math.max(30, Math.round(100 - (overdueReceivables / (expectedReceivables || 1)) * 50)),
      negotiationSuccessRate: buyers.length > 0 ? 78 : 0,
      termsImprovedCount: buyers.filter(b => b.risk_level === "low").length,
      recentInvoices,
      recentPayments,
      activeBuyersCount: buyers.length,
    };
  }

  public getCashFlowForecast(orgId: string, timeframe: "30D" | "90D" | "1Y" = "90D") {
    const allInvoices = Array.from(this.invoices.values()).filter(i => i.organization_id === orgId);
    const buyers = Array.from(this.buyers.values()).filter(b => b.organization_id === orgId);

    if (allInvoices.length === 0) {
      if (timeframe === "30D") {
        return {
          timeframe,
          expected_receivables: 0,
          overdue_receivables: 0,
          trapped_capital: 0,
          average_dso: 0,
          points: [
            { label: "Day 0", projected_inflow: 0, historical_baseline: 0, gap: 0 },
            { label: "Day 7", projected_inflow: 0, historical_baseline: 0, gap: 0 },
            { label: "Day 15", projected_inflow: 0, historical_baseline: 0, gap: 0 },
            { label: "Day 22", projected_inflow: 0, historical_baseline: 0, gap: 0 },
            { label: "Day 30", projected_inflow: 0, historical_baseline: 0, gap: 0 },
          ],
        };
      } else if (timeframe === "1Y") {
        return {
          timeframe,
          expected_receivables: 0,
          overdue_receivables: 0,
          trapped_capital: 0,
          average_dso: 0,
          points: [
            { label: "Q1 (3M)", projected_inflow: 0, historical_baseline: 0, gap: 0 },
            { label: "Q2 (6M)", projected_inflow: 0, historical_baseline: 0, gap: 0 },
            { label: "Q3 (9M)", projected_inflow: 0, historical_baseline: 0, gap: 0 },
            { label: "Q4 (12M)", projected_inflow: 0, historical_baseline: 0, gap: 0 },
          ],
        };
      }
      return {
        timeframe,
        expected_receivables: 0,
        overdue_receivables: 0,
        trapped_capital: 0,
        average_dso: 0,
        points: [
          { label: "Day 0", projected_inflow: 0, historical_baseline: 0, gap: 0 },
          { label: "Day 15", projected_inflow: 0, historical_baseline: 0, gap: 0 },
          { label: "Day 30", projected_inflow: 0, historical_baseline: 0, gap: 0 },
          { label: "Day 60", projected_inflow: 0, historical_baseline: 0, gap: 0 },
          { label: "Day 90", projected_inflow: 0, historical_baseline: 0, gap: 0 },
        ],
      };
    }

    if (timeframe === "30D") {
      const points = [
        { label: "Day 0", projected_inflow: 85000, historical_baseline: 60000, gap: 25000 },
        { label: "Day 7", projected_inflow: 210000, historical_baseline: 145000, gap: 65000 },
        { label: "Day 15", projected_inflow: 430000, historical_baseline: 290000, gap: 140000 },
        { label: "Day 22", projected_inflow: 640000, historical_baseline: 420000, gap: 220000 },
        { label: "Day 30", projected_inflow: 880000, historical_baseline: 580000, gap: 300000 },
      ];
      return {
        timeframe,
        expected_receivables: 650000,
        overdue_receivables: 280000,
        trapped_capital: 340000,
        average_dso: 38,
        points,
      };
    } else if (timeframe === "1Y") {
      const points = [
        { label: "Q1 (3M)", projected_inflow: 2600000, historical_baseline: 1950000, gap: 650000 },
        { label: "Q2 (6M)", projected_inflow: 5800000, historical_baseline: 4100000, gap: 1700000 },
        { label: "Q3 (9M)", projected_inflow: 8900000, historical_baseline: 6300000, gap: 2600000 },
        { label: "Q4 (12M)", projected_inflow: 12400000, historical_baseline: 8800000, gap: 3600000 },
      ];
      return {
        timeframe,
        expected_receivables: 9800000,
        overdue_receivables: 1100000,
        trapped_capital: 3850000,
        average_dso: 32,
        points,
      };
    }

    // Default: 90D
    const points = [
      { label: "Day 0", projected_inflow: 250000, historical_baseline: 180000, gap: 70000 },
      { label: "Day 15", projected_inflow: 720000, historical_baseline: 490000, gap: 230000 },
      { label: "Day 30", projected_inflow: 1380000, historical_baseline: 880000, gap: 500000 },
      { label: "Day 60", projected_inflow: 2250000, historical_baseline: 1450000, gap: 800000 },
      { label: "Day 90", projected_inflow: 3140000, historical_baseline: 2050000, gap: 1090000 },
    ];

    return {
      timeframe,
      expected_receivables: 2400000,
      overdue_receivables: 450000,
      trapped_capital: 1240000,
      average_dso: 42,
      points,
    };
  }

  // ==========================================
  // AUTHENTICATION & SESSION HELPERS
  // ==========================================
  public findUserByEmail(email: string): User | null {
    const cleanEmail = (email || "").trim().toLowerCase();
    for (const u of this.users.values()) {
      if (u.email.toLowerCase() === cleanEmail) {
        return u;
      }
    }
    return null;
  }

  public authenticate(email: string, password?: string): User | null {
    const user = this.findUserByEmail(email);
    if (!user) return null;
    if (password && !verifyPassword(password, user.password_hash)) {
      return null;
    }
    return user;
  }

  public createSession(userId: string, mfaVerified: boolean = true): AuthSession {
    const token = `session_${userId}_${Math.random().toString(36).substring(2, 10)}_${Date.now()}`;
    const session: AuthSession = {
      id: `sess_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      token,
      user_id: userId,
      created_at: new Date().toISOString(),
      expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      mfa_verified: mfaVerified,
    };
    this.sessions.set(token, session);
    return session;
  }

  public getSession(token: string): { session: AuthSession; user: User; organization: Organization } | null {
    if (!token) return null;
    const session = this.sessions.get(token);
    if (!session) return null;

    const user = this.users.get(session.user_id);
    if (!user) return null;

    const org = this.organizations.get(user.organization_id) || this.organizations.get("org_lumina_01")!;
    return { session, user, organization: org };
  }

  public invalidateSession(token: string): boolean {
    return this.sessions.delete(token);
  }

  public getPersonas() {
    return [
      {
        id: "user_alex_cfo",
        name: "Alex Sterling",
        email: "alex.sterling@apexsupply.io",
        role: "Owner",
        title: "CFO & VP Finance",
        avatar_url: "https://lh3.googleusercontent.com/aida/AEtjO1XuPZ4kyHchg7KP842T1DzusFksjEdAo5ur-JYyqTcSrM2nHm1glh7Yz3qTq9LGpaCVuTWsTsg7kMIIfB3HvGTxkZ8Czd5U_9WoH4JU7OxeyFyEbrg6Jckm6YAnq_kg4ZEDToF3ETqM46WyOhfQbTbCs6fvP0dD9aJMqBzZ7DI_wKnd18zL6_luefT6zqRDGT6eIJLOVcf0xSg7e8jBw4eq_H_hU_UgNAvMkjC7F1Y3J-bQ6eo0lwUmX8NU",
        company: "Apex Global Manufacturing & Supply",
        badge: "Executive Full Access",
        focus: "Working Capital, Balance Sheet Health, CFO Strategy",
      },
      {
        id: "user_marcus_admin",
        name: "Marcus Vance",
        email: "marcus.vance@apexsupply.io",
        role: "Admin",
        title: "Head of Credit & Collections",
        avatar_url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
        company: "Apex Global Manufacturing & Supply",
        badge: "Credit Operations",
        focus: "Credit Lines, Aging Buckets, Buyer Payment Discipline",
      },
      {
        id: "user_priya_procure",
        name: "Priya Nair",
        email: "priya.nair@apexsupply.io",
        role: "Admin",
        title: "VP Strategic Procurement & Vendor Risk",
        avatar_url: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80",
        company: "Apex Global Manufacturing & Supply",
        badge: "Procurement Lead",
        focus: "Contract Redlines, Supplier Leverage, MSME 43B(h) Clauses",
      },
      {
        id: "user_elena_member",
        name: "Elena Rostova",
        email: "elena.r@apexsupply.io",
        role: "Member",
        title: "Senior Treasury Analyst",
        avatar_url: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80",
        company: "Apex Global Manufacturing & Supply",
        badge: "Treasury Analytics",
        focus: "Cash Inflow Forecasting, Discount ROI Models",
      },
      {
        id: "user_vikram_risk",
        name: "Vikram Malhotra",
        email: "vikram.m@apexsupply.io",
        role: "Admin",
        title: "Lead Working Capital Controller",
        avatar_url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
        company: "Apex Global Manufacturing & Supply",
        badge: "Risk & Governance",
        focus: "Buyer Default Probabilities, Stress Testing",
      },
    ];
  }

  public createResetToken(email: string): string {
    const token = `rst_${Math.random().toString(36).substring(2, 12)}_${Date.now()}`;
    this.resetTokens.set(token, {
      token,
      email: email.trim().toLowerCase(),
      expires_at: Date.now() + 60 * 60 * 1000, // 1 hour
    });
    return token;
  }

  public verifyAndResetPassword(token: string, newPassword?: string): boolean {
    const item = this.resetTokens.get(token);
    if (!item) return false;
    if (Date.now() > item.expires_at) {
      this.resetTokens.delete(token);
      return false;
    }
    const user = this.findUserByEmail(item.email);
    if (user) {
      user.password_hash = hashPassword(newPassword || "new_pass_123");
      user.updated_at = new Date().toISOString();
      this.users.set(user.id, user);
    }
    this.resetTokens.delete(token);
    return true;
  }

  public syncClerkUser(params: {
    clerkUserId: string;
    email: string;
    name?: string;
    avatarUrl?: string;
    orgId?: string;
    orgName?: string;
    role?: "Owner" | "Admin" | "Member";
  }): { user: User; organization: Organization; session: AuthSession } {
    const cleanEmail = (params.email || "").trim().toLowerCase();
    const userId = `user_clerk_${params.clerkUserId}`;
    const targetOrgId = params.orgId ? `org_clerk_${params.orgId}` : `org_clerk_${params.clerkUserId}`;

    // 1. Check or create Organization for this Clerk User / Workspace
    let org = this.organizations.get(targetOrgId);
    if (!org) {
      const orgName = params.orgName || (params.name ? `${params.name.split(" ")[0]}'s Workspace` : "Enterprise Workspace");
      org = {
        id: targetOrgId,
        name: orgName,
        industry: "B2B Trade & Services",
        company_size: "1-50 employees",
        currency: "USD",
        country: "United States",
        standard_payment_terms: "Net 30",
        average_invoice_size: 0,
        monthly_revenue: 0,
        cashflow_target_days: 30,
        created_at: new Date().toISOString(),
      };
      this.organizations.set(targetOrgId, org);
    }

    // 2. Check or create User
    let user = this.users.get(userId) || (cleanEmail ? this.findUserByEmail(cleanEmail) : null);
    if (!user) {
      user = {
        id: userId,
        name: params.name || (cleanEmail ? cleanEmail.split("@")[0] : "Verified User"),
        email: cleanEmail,
        password_hash: "clerk_managed_auth",
        organization_id: targetOrgId,
        role: params.role || "Owner",
        title: "Finance & Treasury Lead",
        avatar_url: params.avatarUrl || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      this.users.set(userId, user);
    } else {
      user.organization_id = targetOrgId;
      if (params.name) user.name = params.name;
      if (params.avatarUrl) user.avatar_url = params.avatarUrl;
      user.updated_at = new Date().toISOString();
      this.users.set(user.id, user);
    }

    const session = this.createSession(user.id, true);
    return { user, organization: org, session };
  }
}

export const db = new DatabaseStore();
