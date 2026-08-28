export interface User {
  id: string;
  name: string;
  email: string;
  organization_id: string;
  role: "Owner" | "Admin" | "Member";
  title: string;
  avatar_url: string;
  created_at: string;
}

export interface AuthPersona {
  id: string;
  name: string;
  email: string;
  role: "Owner" | "Admin" | "Member";
  title: string;
  avatar_url: string;
  company: string;
  badge: string;
  focus: string;
}

export interface AuthResponse {
  token: string;
  user: User;
  organization: Organization;
  session?: {
    id: string;
    token: string;
    user_id: string;
    created_at: string;
    expires_at: string;
    mfa_verified?: boolean;
  };
  permissions?: {
    canApproveProposals: boolean;
    canEditSettings: boolean;
    canExportReports: boolean;
    canInitiateNegotiations: boolean;
    canViewExecutiveMetrics: boolean;
  };
  message?: string;
}

export interface Organization {
  id: string;
  name: string;
  industry: string;
  company_size: string;
  currency: string;
  country: string;
  default_payment_terms?: string;
  standard_payment_terms: string;
  early_payment_discount_rate?: number;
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
  risk_score: number; // 0 - 100
  risk_level: "low" | "medium" | "high";
  health_score: number;
  contact_name: string;
  contact_email: string;
  contact_phone?: string;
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

export interface AnalysisOutput {
  current_terms: string;
  recommended_terms: string;
  buyer_risk_score: number;
  risk_level: "low" | "medium" | "high";
  confidence_score: number;
  expected_payment_days: number;
  expected_cashflow_improvement_days: number;
  reasoning: string[];
  negotiation_leverage: string[];
  recommended_actions: string[];
  sector_volatility: "Low" | "Medium" | "High";
  market_liquidity: "Low" | "Medium" | "High";
  key_findings: string;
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

export interface NegotiationStrategy {
  opening_position: string;
  target_position: string;
  minimum_acceptable_terms: string;
  key_leverage: string;
  timing_advantage: string;
  relationship_value: string;
  objections_and_responses: { objection: string; counter: string }[];
  suggested_concessions: string[];
  recommended_sequence: string[];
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

export interface ContractAnalysisResult {
  buyer_name: string;
  supplier_name: string;
  invoice_or_po_number: string;
  invoice_date: string;
  stated_payment_terms: string;
  extracted_payment_terms?: string;
  effective_payment_days?: number;
  risk_level?: "low" | "medium" | "high";
  section_43b_h_applicable?: boolean;
  hidden_clauses?: { clause_type: string; severity: string; description: string }[];
  recommended_negotiation_strategy?: string;
  due_date: string;
  total_amount_receivable: number;
  currency: string;
  contractual_penalties_or_late_interest: string | null;
  msme_applicable: boolean;
  vulnerabilities_identified: string[];
  recommended_counter_terms: {
    proposed_term: string;
    rationale: string;
    buyer_incentive: string;
  };
}

export interface TradeCreditMatrixParams {
  outstandingAmount: number;
  currentDays: number;
  targetDays: number;
  borrowingRate: number; // e.g. 13%
  discountRate: number; // e.g. 2%
  discountDays: number; // e.g. 10
}

export interface TradeCreditMatrixResult {
  apr: number; // Annualized Percentage Rate of discount
  borrowingRate: number;
  isAprHigherThanBorrowing: boolean;
  interestSaved?: number;
  interestSavedByAcceleratingTerms?: number;
  discountCost?: number;
  costOfGivingDiscount?: number;
  netFinancialImpact: number;
  equilibriumDiscountRate: number;
  cashUnlocked?: number;
  costOfCapitalSafeguard?: {
    status: "safe" | "caution" | "critical_costly";
    headline: string;
    description: string;
    recommendedAction: string;
  };
  razorpayAlternative: {
    monthlyRate?: number;
    monthlyRatePercent?: number;
    annualizedRatePercent?: number;
    estimatedCost?: number;
    estimatedFinancingCost?: number;
    marginSavedVsDiscount: number;
    recommendation: string;
  };
  sensitivityMatrix: {
    discountRate: number;
    discountDays: number;
    apr: number;
    netImpact: number;
    isFeasible: boolean;
  }[];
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

export interface DashboardMetrics {
  expectedReceivables: number;
  overdueReceivables: number;
  overdueOver60: number;
  trappedCapital: number;
  avgPaymentDays: number;
  dueNext30Days: number;
  momReceivablesGrowth: number;
  healthScore: number;
  negotiationSuccessRate: number;
  termsImprovedCount: number;
  recentInvoices: Invoice[];
  recentPayments: PaymentRecord[];
  activeBuyersCount: number;
}

// Alias for DashboardData
export type DashboardData = DashboardMetrics;

export interface CashFlowForecast {
  timeframe: "30D" | "90D" | "1Y";
  expected_receivables: number;
  overdue_receivables: number;
  trapped_capital: number;
  average_dso: number;
  points: { label: string; projected_inflow: number; historical_baseline: number; gap: number }[];
}
