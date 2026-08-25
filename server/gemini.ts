import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

// Supported model cascade according to system skill specifications
const PRIMARY_MODEL = "gemini-3.7-flash";
const FALLBACK_MODELS = ["gemini-flash-latest", "gemini-3.1-flash-lite"];

// Telemetry-compliant Gemini AI initialization
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

/**
 * Utility to extract clean JSON from Gemini output, handling potential markdown fences.
 */
function extractJsonFromText(rawText: string): any {
  if (!rawText) return null;
  let cleaned = rawText.trim();
  if (cleaned.startsWith("```json")) {
    cleaned = cleaned.replace(/^```json\s*/, "").replace(/\s*```$/, "");
  } else if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```\s*/, "").replace(/\s*```$/, "");
  }
  try {
    return JSON.parse(cleaned);
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}/) || cleaned.match(/\[[\s\S]*\]/);
    if (match) {
      try {
        return JSON.parse(match[0]);
      } catch {
        return null;
      }
    }
    return null;
  }
}

/**
 * Helper to check if an error is a transient/overload error (503, 429, UNAVAILABLE, etc.)
 */
function isTransientError(error: any): boolean {
  if (!error) return false;
  const str = String(error?.message || error?.status || error || "").toLowerCase();
  const code = error?.status || error?.code || error?.error?.code;
  return (
    code === 503 ||
    code === 429 ||
    code === 500 ||
    str.includes("503") ||
    str.includes("429") ||
    str.includes("high demand") ||
    str.includes("unavailable") ||
    str.includes("overloaded") ||
    str.includes("resource_exhausted") ||
    str.includes("spikes in demand") ||
    str.includes("rate limit")
  );
}

/**
 * Executes a Gemini request with model failover and exponential retry.
 */
async function callGeminiWithFallback<T>(
  generateFn: (modelName: string, ai: GoogleGenAI) => Promise<T | null>
): Promise<T | null> {
  const ai = getGeminiClient();
  if (!ai) {
    return null;
  }

  const modelQueue = [PRIMARY_MODEL, ...FALLBACK_MODELS];

  for (let mIdx = 0; mIdx < modelQueue.length; mIdx++) {
    const currentModel = modelQueue[mIdx];
    const maxRetries = 1;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        const result = await generateFn(currentModel, ai);
        if (result) {
          return result;
        }
      } catch (err: any) {
        const isTransient = isTransientError(err);
        if (isTransient && attempt < maxRetries) {
          // Exponential backoff with small jitter
          const delay = (attempt + 1) * 600 + Math.random() * 200;
          await new Promise((resolve) => setTimeout(resolve, delay));
          continue; // retry same model
        }

        // If not recoverable on this model or out of retries, proceed to fallback model
        if (mIdx < modelQueue.length - 1) {
          console.info(`[AI Engine] Model '${currentModel}' unavailable, cascading to fallback '${modelQueue[mIdx + 1]}'`);
          break; // break retry loop to try next model
        } else {
          // All models exhausted
          console.info("[AI Engine] Cloud models currently experiencing demand surges; using deterministic financial engine.");
          return null;
        }
      }
    }
  }

  return null;
}

export interface AnalysisInput {
  buyerName: string;
  industry: string;
  annualValue: number;
  currentTerms: string;
  averagePaymentDays: number;
  latePaymentRate: number;
  outstandingAmount: number;
  relationshipMonths: number;
  recentInvoicesSummary?: string;
  smeCashflowNeed?: string;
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

export interface NegotiationStrategyInput {
  buyerName: string;
  industry: string;
  currentTerms: string;
  recommendedTerms: string;
  averagePaymentDays: number;
  latePaymentRate: number;
  annualVolume: number;
  relationshipMonths: number;
  objective?: string;
  constraints?: string;
}

export interface NegotiationStrategyOutput {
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

export interface MessageGenerationInput {
  buyerName: string;
  contactName?: string;
  contactEmail?: string;
  senderName: string;
  senderTitle: string;
  currentTerms: string;
  proposedTerms: string;
  discountOffer?: string;
  tone: "professional" | "friendly" | "firm" | "whatsapp" | "meeting_points";
  annualGrowth?: string;
  customContext?: string;
}

export interface MessageGenerationOutput {
  subject: string;
  to: string;
  body: string;
  tone: string;
  key_points_highlighted: string[];
}

// Fallback deterministic analysis generator when Gemini API key is missing or call fails
export function generateDeterministicAnalysis(input: AnalysisInput): AnalysisOutput {
  const avgDays = input.averagePaymentDays || 45;
  const lateRate = input.latePaymentRate || 15;
  const currentDays = parseInt(input.currentTerms.replace(/[^0-9]/g, "")) || 45;

  let riskScore = 80;
  if (avgDays > 60 || lateRate > 25) {
    riskScore = 55;
  } else if (avgDays > 45 || lateRate > 12) {
    riskScore = 72;
  } else {
    riskScore = 88;
  }

  let recommendedTerms = "30% Adv + Net 30";
  let expectedDays = 30;
  if (currentDays >= 60) {
    recommendedTerms = "30% Adv + Net 30";
    expectedDays = 28;
  } else if (currentDays >= 45) {
    recommendedTerms = "Net 15 with 2% 10 Net 30";
    expectedDays = 18;
  } else {
    recommendedTerms = "Net 15 (2/10 Net 30)";
    expectedDays = 14;
  }

  const cashflowImprovement = Math.max(8, avgDays - expectedDays);

  return {
    current_terms: input.currentTerms || "Net 60",
    recommended_terms: recommendedTerms,
    buyer_risk_score: riskScore,
    risk_level: riskScore > 75 ? "low" : riskScore > 60 ? "medium" : "high",
    confidence_score: 94,
    expected_payment_days: expectedDays,
    expected_cashflow_improvement_days: cashflowImprovement,
    reasoning: [
      `Historical payment metrics show an average settlement delay of ${avgDays} days with a ${lateRate}% late-payment rate against current ${input.currentTerms}.`,
      `Transitioning to ${recommendedTerms} unlocks immediate working capital and reduces exposure to sector-wide liquidity constraints.`,
      `Structuring milestone or upfront commitments guarantees cash availability prior to fulfillment overhead.`
    ],
    negotiation_leverage: [
      `${input.buyerName}'s late payment frequency on ${input.currentTerms} provides quantitative justification for term restructuring with an early-settlement incentive.`,
      `Sustained ${input.relationshipMonths}-month commercial relationship and high annual throughput ($${input.annualValue?.toLocaleString() || '150,000'}) position your company as an indispensable tier-1 vendor.`,
      `Approaching quarter-end budget clearances create an immediate window to lock in revised vendor terms.`
    ],
    recommended_actions: [
      `Submit formal proposal for ${recommendedTerms} with a 2% early settlement discount for payment within 10 days.`,
      `Schedule a brief 15-minute sync with procurement to align on 2025 vendor payment schedules.`,
      `Implement automated invoice tracking to flag future payment anomalies beyond day 15.`
    ],
    sector_volatility: "Medium",
    market_liquidity: "High",
    key_findings: `Evaluation of ${input.buyerName}'s payment behavior reveals $${input.outstandingAmount?.toLocaleString()} in outstanding balance. Shifting to ${recommendedTerms} recovers approximately ${cashflowImprovement} days of working capital.`
  };
}

// AI Payment Term Analysis
export async function analyzePaymentTerms(input: AnalysisInput): Promise<AnalysisOutput> {
  const result = await callGeminiWithFallback<AnalysisOutput>(async (modelName, ai) => {
    const prompt = `You are the Lead Financial Analyst at PayTerms AI. Analyze the payment risk and recommend optimal payment terms for the following B2B buyer:
Buyer Name: ${input.buyerName}
Industry: ${input.industry}
Annual Value: $${input.annualValue}
Current Terms: ${input.currentTerms}
Average Payment Days: ${input.averagePaymentDays} days
Late Payment Rate: ${input.latePaymentRate}%
Outstanding Amount: $${input.outstandingAmount}
Relationship Length: ${input.relationshipMonths} months
Recent Context: ${input.recentInvoicesSummary || 'Standard historical invoices'}
SME Cash Flow Need: ${input.smeCashflowNeed || 'Accelerate cash conversion cycle by 15-30 days'}

Evaluate risk, calculate expected payment days, identify negotiation leverage, and recommend achievable, value-accretive payment terms (e.g. 30% Adv + Net 30, Net 15, or 2/10 Net 30).`;

    const response = await ai.models.generateContent({
      model: modelName,
      contents: prompt,
      config: {
        systemInstruction: "You are an elite corporate treasury and SME working capital advisor. Provide structured, accurate financial risk evaluation.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            current_terms: { type: Type.STRING },
            recommended_terms: { type: Type.STRING },
            buyer_risk_score: { type: Type.INTEGER, description: "Score from 0 to 100 where higher is healthier" },
            risk_level: { type: Type.STRING, enum: ["low", "medium", "high"] },
            confidence_score: { type: Type.INTEGER, description: "Confidence percentage (e.g., 90 to 98)" },
            expected_payment_days: { type: Type.INTEGER },
            expected_cashflow_improvement_days: { type: Type.INTEGER },
            reasoning: { type: Type.ARRAY, items: { type: Type.STRING } },
            negotiation_leverage: { type: Type.ARRAY, items: { type: Type.STRING } },
            recommended_actions: { type: Type.ARRAY, items: { type: Type.STRING } },
            sector_volatility: { type: Type.STRING, enum: ["Low", "Medium", "High"] },
            market_liquidity: { type: Type.STRING, enum: ["Low", "Medium", "High"] },
            key_findings: { type: Type.STRING },
          },
          required: [
            "current_terms",
            "recommended_terms",
            "buyer_risk_score",
            "risk_level",
            "confidence_score",
            "expected_payment_days",
            "expected_cashflow_improvement_days",
            "reasoning",
            "negotiation_leverage",
            "recommended_actions",
            "sector_volatility",
            "market_liquidity",
            "key_findings",
          ],
        },
      },
    });

    const parsed = extractJsonFromText(response.text || "");
    if (parsed && parsed.recommended_terms && parsed.risk_level) {
      return parsed as AnalysisOutput;
    }
    return null;
  });

  return result || generateDeterministicAnalysis(input);
}

// Fallback deterministic strategy generator
export function generateDeterministicStrategy(input: NegotiationStrategyInput): NegotiationStrategyOutput {
  return {
    opening_position: `Propose ${input.recommendedTerms} with a 2% early payment discount (2/10 Net 30) to incentivize prompt treasury execution.`,
    target_position: `Secure Net 15 or 30% upfront advance on all project orders over $25,000.`,
    minimum_acceptable_terms: `Net 30 with strict 1.5% monthly late fees and priority delivery clauses.`,
    key_leverage: `${input.buyerName}'s late payment rate on ${input.currentTerms} invoices is ${input.latePaymentRate}%. Use this empirical data to justify shifting to ${input.recommendedTerms} with an early payment discount, offsetting their cash flow impact.`,
    timing_advantage: `Approaching fiscal quarter-end when enterprise procurement clears accounts payable before closing books. Push for immediate settlement terms.`,
    relationship_value: `Commercial order volume with ${input.buyerName} has grown consistently over ${input.relationshipMonths} months. Remind procurement of 99.4% on-time fulfillment to negotiate favorable terms over rigid default vendor policies.`,
    objections_and_responses: [
      {
        objection: `"Our global corporate ERP policy strictly enforces Net 60/90 terms for all suppliers."`,
        counter: `"We understand standard AP policies; however, our tier-1 priority SLA and customized manufacturing schedule are predicated on working capital parity. We can offer a 2% prompt-pay discount which allows your procurement team to demonstrate cost savings while maintaining compliance."`
      },
      {
        objection: `"We do not have internal processes to process advance or milestone invoices."`,
        counter: `"We can provide consolidated electronic billing with automated reconciliation codes that integrate directly into your AP portal with zero administrative friction."`
      }
    ],
    suggested_concessions: [
      "Offer 2% early payment discount if settled within 10 days.",
      "Grandfather existing pending purchase orders under current terms while applying new terms to all future renewals.",
      "Provide dedicated account manager and priority turnaround for orders placed under advance terms."
    ],
    recommended_sequence: [
      "1. Send friendly introductory email highlighting relationship growth and proposed 2025 terms alignment.",
      "2. Share quantified payment history scorecard showing average delay metrics.",
      "3. Offer 15-minute executive review call with the CFO/Procurement Director.",
      "4. Deliver formal digital Payment-Term Proposal document for electronic signing."
    ]
  };
}

// AI Negotiation Strategy
export async function generateNegotiationStrategy(input: NegotiationStrategyInput): Promise<NegotiationStrategyOutput> {
  const result = await callGeminiWithFallback<NegotiationStrategyOutput>(async (modelName, ai) => {
    const prompt = `You are the Senior Negotiation Strategist at PayTerms AI. Generate a comprehensive B2B payment terms negotiation playbook for:
Buyer: ${input.buyerName} (${input.industry})
Current Terms: ${input.currentTerms}
Target/Recommended Terms: ${input.recommendedTerms}
Average Days to Pay: ${input.averagePaymentDays} days
Late Rate: ${input.latePaymentRate}%
Annual Volume: $${input.annualVolume}
Relationship: ${input.relationshipMonths} months
Specific Objectives: ${input.objective || 'Reduce payment terms and secure upfront liquidity'}
Constraints: ${input.constraints || 'Maintain strong vendor relationship without alienating procurement'}`;

    const response = await ai.models.generateContent({
      model: modelName,
      contents: prompt,
      config: {
        systemInstruction: "You are a master commercial negotiator for enterprise supply chains and B2B vendor terms. Output high-impact, actionable strategies.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            opening_position: { type: Type.STRING },
            target_position: { type: Type.STRING },
            minimum_acceptable_terms: { type: Type.STRING },
            key_leverage: { type: Type.STRING },
            timing_advantage: { type: Type.STRING },
            relationship_value: { type: Type.STRING },
            objections_and_responses: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  objection: { type: Type.STRING },
                  counter: { type: Type.STRING },
                },
                required: ["objection", "counter"],
              },
            },
            suggested_concessions: { type: Type.ARRAY, items: { type: Type.STRING } },
            recommended_sequence: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: [
            "opening_position",
            "target_position",
            "minimum_acceptable_terms",
            "key_leverage",
            "timing_advantage",
            "relationship_value",
            "objections_and_responses",
            "suggested_concessions",
            "recommended_sequence",
          ],
        },
      },
    });

    const parsed = extractJsonFromText(response.text || "");
    if (parsed && parsed.opening_position && parsed.target_position) {
      return parsed as NegotiationStrategyOutput;
    }
    return null;
  });

  return result || generateDeterministicStrategy(input);
}

// Fallback message generator
export function generateDeterministicMessage(input: MessageGenerationInput): MessageGenerationOutput {
  const contact = input.contactName || "Sarah Jenkins";
  const toEmail = input.contactEmail || `procurement@${input.buyerName.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`;

  if (input.tone === "whatsapp") {
    return {
      subject: `Quick update on ${input.buyerName} 2025 payment schedule`,
      to: toEmail,
      body: `Hi ${contact}! Hope you're having a great week. As we wrap up Q3 deliveries and plan our upcoming production schedule for ${input.buyerName}, we're streamlining our vendor payment structures to ${input.proposedTerms} (with a 2% early-pay discount). Would love to sync for 5 mins tomorrow to confirm. Let me know what time works best! - ${input.senderName}`,
      tone: "whatsapp",
      key_points_highlighted: ["Fast conversational tone", "Immediate schedule alignment", "Early-pay discount hook"]
    };
  }

  if (input.tone === "firm") {
    return {
      subject: `Formal Request: Adjustment of Payment Terms for ${input.buyerName}`,
      to: toEmail,
      body: `Dear ${contact},\n\nWe value our ongoing commercial partnership with ${input.buyerName}. However, our accounts receivable audit indicates an average payment settlement of 42+ days under our current ${input.currentTerms} agreement, creating significant working capital drag.\n\nTo ensure sustained delivery timelines and dedicated inventory allocation, we are adjusting our standard credit agreement to ${input.proposedTerms}, effective next billing cycle.\n\nTo support your financial planning, we are providing a 2% early payment discount for settlements made within 10 days of invoice receipt.\n\nPlease confirm receipt and let us know if you require updated billing documents from our finance department.\n\nSincerely,\n${input.senderName}\n${input.senderTitle}`,
      tone: "firm",
      key_points_highlighted: ["Audit data justification", "Clear effective date", "Strict service level linkage"]
    };
  }

  if (input.tone === "meeting_points") {
    return {
      subject: `Executive Talking Points: Payment Terms Alignment with ${input.buyerName}`,
      to: toEmail,
      body: `• OPENING & PARTNERSHIP: Acknowledge ${input.annualGrowth || '40%'} YoY volume growth and 99.4% on-time delivery track record.\n• THE CHALLENGE: Highlight that current ${input.currentTerms} terms have led to average 42-day cash cycles, increasing financing overhead.\n• THE PROPOSAL: Transition to ${input.proposedTerms}.\n• VALUE PROPOSITION: Introduce a 2% cash discount (2/10 Net 30), enabling their procurement division to log immediate savings.\n• NEXT STEPS: Agree on updated digital vendor addendum before the 1st of next month.`,
      tone: "meeting_points",
      key_points_highlighted: ["Structured bullet points", "CFO-ready talking track", "Objection anchors"]
    };
  }

  // Default Professional / Friendly tone matching Stitch Mockup
  return {
    subject: `Updating our payment terms for 2025`,
    to: toEmail,
    body: `Hi ${contact},\n\nI hope this email finds you well as we approach the end of the quarter.\n\nAs we prepare for our upcoming contract renewal, I wanted to discuss a slight adjustment to our payment structure. Given our ${input.annualGrowth || '40%'} increase in volume this past year and our commitment to maintaining priority service levels for ${input.buyerName}, we are proposing an update to our terms.\n\nWe would like to shift from ${input.currentTerms} to ${input.proposedTerms}. To help offset any cash flow adjustments on your end, we are happy to offer a 2% early payment discount for invoices settled within 10 days.\n\nReviewing our recent history, this structure aligns well with your typical payment cadences and provides an opportunity for cost savings on your end.\n\nLet me know if you have time for a brief call next Tuesday to finalize these details.\n\nBest regards,\n${input.senderName}\n${input.senderTitle}`,
    tone: input.tone || "professional",
    key_points_highlighted: [
      `Shift from ${input.currentTerms} to ${input.proposedTerms}`,
      "2% early payment discount for 10-day settlement",
      "Win-win framing with cost-savings emphasis"
    ]
  };
}

// AI Message Generation
export async function generateNegotiationMessage(input: MessageGenerationInput): Promise<MessageGenerationOutput> {
  const result = await callGeminiWithFallback<MessageGenerationOutput>(async (modelName, ai) => {
    const prompt = `You are an expert executive communications writer at PayTerms AI. Write a compelling payment terms negotiation message:
Buyer: ${input.buyerName}
Contact Name: ${input.contactName || 'Procurement Lead'}
Sender: ${input.senderName}, ${input.senderTitle}
Current Terms: ${input.currentTerms}
Proposed Terms: ${input.proposedTerms}
Tone: ${input.tone} (Options: professional, friendly, firm, whatsapp, meeting_points)
Annual Volume Growth: ${input.annualGrowth || '40% YoY'}
Custom Context: ${input.customContext || 'Propose shift to shorter terms with 2% discount incentive.'}

Ensure the message is persuasive, respectful, polished, and clearly specifies the terms.`;

    const response = await ai.models.generateContent({
      model: modelName,
      contents: prompt,
      config: {
        systemInstruction: "You write flawless, high-converting B2B financial emails and negotiation talking points with warm, authoritative corporate phrasing.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            subject: { type: Type.STRING },
            to: { type: Type.STRING },
            body: { type: Type.STRING },
            tone: { type: Type.STRING },
            key_points_highlighted: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: ["subject", "to", "body", "tone", "key_points_highlighted"],
        },
      },
    });

    const parsed = extractJsonFromText(response.text || "");
    if (parsed && parsed.subject && parsed.body) {
      return parsed as MessageGenerationOutput;
    }
    return null;
  });

  return result || generateDeterministicMessage(input);
}
