# PayTerms AI System Architecture

## Overview

PayTerms AI is a full-stack, enterprise-grade B2B financial copilot architected to optimize working capital cycles and negotiate high-leverage payment terms for small-to-medium enterprises (SMEs).

```
+-----------------------------------------------------------------------------------+
|                                 CLIENT TIER                                       |
|                                                                                   |
|  +-----------------------------------------------------------------------------+  |
|  |             React 19 (SPA) + Vite 6 + Tailwind CSS v4 + Motion              |  |
|  |                                                                             |  |
|  |  [Executive Dashboard]   [Risk Analyzer]   [Negotiation Copilot]            |  |
|  |  [Cash Flow Forecast]    [Proposal Studio] [Invoice & Aging Hub]            |  |
|  |  [Dual Theme Engine: Linen Light (#faf5ee) & Obsidian Dark (#141210)]       |  |
|  +-----------------------------------------------------------------------------+  |
|                                         |                                         |
|                                REST / JSON (Port 3000)                            |
|                                         v                                         |
+-----------------------------------------------------------------------------------+
|                                 SERVER TIER                                       |
|                                                                                   |
|  +-----------------------------------------------------------------------------+  |
|  |                   Node.js Express Engine (server.ts)                        |  |
|  |                                                                             |  |
|  |  * Authentication & Session Provider (/api/auth/*)                          |  |
|  |  * Receivables Aging & Invoice Controller (/api/invoices/*)                 |  |
|  |  * Buyer Credit Risk Engine (/api/buyers/*)                                 |  |
|  |  * Dynamic Proposal Dispatcher (/api/proposals/*)                           |  |
|  |  * Cash Conversion & Runway Simulator (/api/cashflow/*)                     |  |
|  |  * Health & Telemetry Probes (/api/health)                                   |  |
|  +-----------------------------------------------------------------------------+  |
|                         |                                 |                       |
|                         v                                 v                       |
|  +------------------------------+     +----------------------------------------+  |
|  |     IN-MEMORY STORE (db.ts)  |     |      AI ORCHESTRATION LAYER (gemini.ts)|  |
|  |                              |     |                                        |  |
|  |  * Relational Map Store      |     |  * Multi-Model Failover Cascade        |  |
|  |  * Seed Datasets (Apex Org)  |     |    1. gemini-3.7-flash (Primary)       |  |
|  |  * Aging Buckets & KPIs      |     |    2. gemini-flash-latest (Secondary)  |  |
|  |  * In-Memory Audit Logs      |     |    3. gemini-3.1-flash-lite (Tertiary) |  |
|  |  * Multi-tenant data models  |     |  * Exponential Backoff & Jitter        |  |
|  +------------------------------+     |  * Deterministic Mathematical Engine   |  |
|                                       |  * Telemetry Headers (User-Agent)      |  |
|                                       +----------------------------------------+  |
+-----------------------------------------------------------------------------------+
```

---

## 1. Architectural Principles

### 1.1 Strict Server-Side Security Boundary
- **Secret Isolation**: In accordance with enterprise financial security guidelines, the `GEMINI_API_KEY` is exclusively consumed within the Node.js Express runtime (`server.ts` and `server/gemini.ts`). It is never bundled, exposed, or transmitted to the browser client.
- **Client Ingress**: The frontend interacts exclusively via uniform, proxy-safe REST endpoints under `/api/*`.

### 1.2 Multi-Model Failover & High-Availability AI Pipeline
Network spikes, quota exhaustion, and cloud upstream latency (such as HTTP 503/429 status codes) are mitigated via an active failover pipeline:
1. **Primary Model**: `gemini-3.7-flash` with structured JSON schema constraints.
2. **Secondary Model**: `gemini-flash-latest` fallback on transient error signals.
3. **Tertiary Model**: `gemini-3.1-flash-lite` for low-latency emergency evaluations.
4. **Deterministic Fallback Engine**: If cloud AI services are unavailable, the system activates mathematical financial heuristics (`generateDeterministicAnalysis`, `generateDeterministicStrategy`, `generateDeterministicMessage`) ensuring **100% uptime with zero runtime downtime**.

### 1.3 Dual-Mode Build Pipeline
- **Development**: Powered by `tsx` and Vite middleware in `middlewareMode: true` for instantaneous hot execution.
- **Production Compilation**: Single-command bundle compilation using `vite build` for static artifacts and `esbuild` to compile `server.ts` into a CommonJS bundle (`dist/server.cjs`) with external package stripping for container deployment.

---

## 2. Directory & Module Breakdown

```
├── .env.example              # Documented environment variables
├── metadata.json             # AI Studio applet permissions and capabilities
├── package.json              # NPM dependencies, scripts, and build tasks
├── server.ts                 # Express REST API server and Vite middleware router
├── server/
│   ├── db.ts                 # In-memory relational database, seed data, and query utilities
│   └── gemini.ts             # Google GenAI SDK integration with multi-model failover
├── src/
│   ├── App.tsx               # Root application coordinator with view routing and theme state
│   ├── api.ts                # Type-safe client-side REST API consumer
│   ├── index.css             # Tailwind v4 configuration, typography, and dark mode overrides
│   ├── main.tsx              # React 19 DOM bootstrap
│   ├── types.ts              # Domain entity models (Buyer, Invoice, Proposal, Session, etc.)
│   └── components/
│       ├── AIInsightsView.tsx         # Proactive treasury insights and risk alerts
│       ├── BuyersView.tsx             # Enterprise buyer directory with credit risk filters
│       ├── CashFlowView.tsx           # Cash flow runway forecaster and discount simulator
│       ├── DashboardView.tsx          # Executive command center with receivables metrics
│       ├── Header.tsx                 # Top navigation, search, notifications, and theme switch
│       ├── ImportModal.tsx            # CSV batch invoice ingestion modal
│       ├── InvoicesView.tsx           # Invoice table with aging statuses and settlement actions
│       ├── LandingView.tsx            # Public-facing product walkthrough and overview
│       ├── NegotiationCopilotView.tsx # Multi-channel strategy playbook and AI copy generator
│       ├── PaymentAnalysisView.tsx    # Quantitative term optimizer and risk visualizer
│       ├── ProposalBuilderView.tsx    # Digital payment terms proposal creator
│       ├── ReportsView.tsx            # DSO, receivables aging, and cash conversion reports
│       ├── SettingsView.tsx           # Organization preferences and theme customizer
│       └── Sidebar.tsx                # Collapsible navigation drawer with live indicators
└── docs/
    ├── ARCHITECTURE.md       # Detailed technical architecture specification
    ├── API_SPECIFICATION.md  # Comprehensive REST API endpoint reference
    ├── FINANCIAL_MODELS.md   # Mathematical models for DSO, risk, and cash flow
    └── RAZORPAY_USE_CASE.md  # B2B payments & Razorpay integration context
```

---

## 3. Data Flow

### 3.1 AI-Assisted Payment Terms Optimization
1. **User Action**: The treasury manager selects a buyer (e.g., "Apex Global Manufacturing") and triggers an analysis.
2. **Client Dispatch**: `api.runPaymentAnalysis(buyerId)` sends a `POST /api/analysis/run` payload with buyer ID.
3. **Server Resolution**: Express retrieves buyer payment history, late payment rates, outstanding invoices, and relationship duration from `db.ts`.
4. **AI Generation**: `analyzePaymentTerms()` invokes the Gemini API with structured JSON schemas (`Type.OBJECT`) requiring risk score, recommended terms, expected payment days, and negotiation leverage.
5. **Failover Execution**: If the primary model encounters a demand spike, the cascade routes to fallback models or executes deterministic financial formulas.
6. **State Update**: The analysis result is returned to the client and rendered in `PaymentAnalysisView` with visual risk indicators, expected cash flow gains, and direct triggers to the **Negotiation Copilot**.
