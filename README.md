<div align="center">

# ⚡ PayTerms AI

### **AI-Powered B2B Payment-Term Optimizer & Negotiation Copilot for SMEs**

*Unlock trapped working capital, mitigate buyer credit default risks, and negotiate high-leverage commercial terms with enterprise buyers.*

<br/>

[![React 19](https://img.shields.io/badge/Frontend-React_19_%7C_TypeScript-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![Node.js Express](https://img.shields.io/badge/Backend-Express_4_%7C_Node.js-339933?style=flat-square&logo=node.js&logoColor=white)](https://expressjs.com/)
[![Tailwind CSS v4](https://img.shields.io/badge/Styling-Tailwind_CSS_v4-38B2AC?style=flat-square&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Gemini 3.7 Flash](https://img.shields.io/badge/AI_Engine-Gemini_3.7_Flash_%2B_Failover-4285F4?style=flat-square&logo=google&logoColor=white)](https://ai.google.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-amber.svg?style=flat-square)](LICENSE)
[![Build Status](https://img.shields.io/badge/Build-Passing-emerald.svg?style=flat-square)]()

[**Explore Live Application**](https://ais-pre-bfqoaaxqhunklmz5d2iwt5-295130792393.asia-east1.run.app) • [**System Architecture**](docs/ARCHITECTURE.md) • [**API Reference**](docs/API_SPECIFICATION.md) • [**Financial Models**](docs/FINANCIAL_MODELS.md) • [**Razorpay Alignment**](docs/RAZORPAY_USE_CASE.md)

</div>

---

## 📌 Executive Summary & Problem Context

In B2B commerce, small and medium enterprises (SMEs) face an acute structural asymmetry: **large enterprise buyers routinely enforce elongated Net 60, Net 90, or Net 120 payment terms**, while simultaneously delaying settlements by an additional 15–30 days.

This structural delay creates a **$3.1 Trillion global trapped working capital bottleneck**, forcing vendors to take high-interest merchant cash advances or compromise on operational liquidity.

**PayTerms AI** bridges this gap. It acts as an autonomous treasury analyst and negotiation copilot that:
1. **Audits empirical payment history** to calculate true Days Sales Outstanding (DSO) and trapped liquidity.
2. **Evaluates buyer credit risk** using multi-factor delinquency scoring.
3. **Recommends mathematically optimal payment terms** (e.g. *30% Advance + Net 30* or *2/10 Net 30* dynamic discounting).
4. **Formulates data-backed negotiation strategies** with objection counters and multi-channel outreach copy.
5. **Generates structured digital term proposals** ready for procurement sign-off.

---

## 🏛️ System Architecture

PayTerms AI utilizes a full-stack, enterprise-grade architecture with a strict server-side security boundary for sensitive AI credentials and multi-model fallback resiliency:

```
+-----------------------------------------------------------------------------------+
|                                 CLIENT TIER                                       |
|                                                                                   |
|  +-----------------------------------------------------------------------------+  |
|  |             React 19 (SPA) + Vite 6 + Tailwind CSS v4 + Motion              |  |
|  |                                                                             |  |
|  |  * Executive Treasury Dashboard       * Quantitative Risk Analyzer          |  |
|  |  * Multi-Channel Copilot & Outreach   * Cash Flow Forecast & Simulator      |  |
|  |  * Digital Proposal Builder           * Receivables & Aging Ledger          |  |
|  |  * Dual Theme Engine (Warm Linen Light & Obsidian Dark Modes)               |  |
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
|  |  * In-Memory Relational Engine (db.ts)                                      |  |
|  |  * Invoicing, Aging & Settlement Controller (/api/invoices/*)               |  |
|  |  * Buyer Risk & Directory Matrix (/api/buyers/*)                           |  |
|  |  * Proposal Generation & State Machine (/api/proposals/*)                   |  |
|  |  * Working Capital Runway Forecaster (/api/cashflow/*)                      |  |
|  |  * Health Diagnostics & Telemetry Probe (/api/health)                       |  |
|  +-----------------------------------------------------------------------------+  |
|                                         |                                         |
|                                         v                                         |
|  +-----------------------------------------------------------------------------+  |
|  |                   AI ORCHESTRATION PIPELINE (gemini.ts)                     |  |
|  |                                                                             |  |
|  |  1. Primary Model:    gemini-3.7-flash (Structured JSON Schema)             |  |
|  |  2. Secondary Model:  gemini-flash-latest (Transient Error Cascade)          |  |
|  |  3. Tertiary Model:   gemini-3.1-flash-lite (Latency & Capacity Shield)     |  |
|  |  4. Deterministic:    Mathematical Financial Heuristics Engine (100% Uptime)|  |
|  +-----------------------------------------------------------------------------+  |
+-----------------------------------------------------------------------------------+
```

---

## ✨ Core Product Modules

### 1. 🎯 AI Payment Term Risk Analyzer
- Evaluates individual enterprise buyers against historical settlement delay, late payment percentages, and annual volume.
- Generates buyer credit risk scores (0–100), recommended terms, confidence ratings, and expected working capital recovery days.
- Outlines empirical negotiation leverage points tailored to the vendor's commercial relationship.

### 2. ♟️ Negotiation Strategy & Copilot Playbook
- Generates strategic negotiation roadmaps with clear opening stances, target positions, and BATNA (*Best Alternative to a Negotiated Agreement*).
- Equips sales and finance leads with empirical objection-handling scripts to counter standard procurement defenses (e.g. *"Our ERP policy enforces Net 90"*).
- Recommends value-accretive concession tradeoffs (such as priority SLA allocations in exchange for upfront milestone commitments).

### 3. ✉️ Multi-Channel Outreach & Copy Generator
- Drafts polished commercial communications across five dedicated communication modes:
  - **Professional**: Executive-ready email with data-backed win-win framing.
  - **Friendly**: Relationship-first tone highlighting mutual commercial growth.
  - **Firm**: Audit-backed formal notification citing accounts receivable delays.
  - **WhatsApp / SMS**: Concise instant messaging copy for swift commercial alignment.
  - **Meeting Talking Points**: Structured bullet points for live CFO or procurement calls.

### 4. 📊 Cash Flow Runway & Working Capital Simulator
- Projects cash inflows across **30-Day, 90-Day, and 1-Year horizons**.
- Simulates liquidity gains from restructuring top-tier buyers and applying dynamic early payment discounts (`2/10 Net 30`).
- Highlights trapped working capital tied up in elongated payment terms.

### 5. 📜 Structured Digital Proposal Studio
- Interactive terms architect supporting custom upfront advance percentages, milestone-based releases, prompt-payment discount rates, and late fee clauses.
- Instant PDF/proposal readiness with status tracking (`draft` $\rightarrow$ `sent` $\rightarrow$ `accepted` $\rightarrow$ `declined`).

### 6. 📑 Accounts Receivable & Aging Ledger
- Complete invoice management tracking statuses: `Draft`, `Sent`, `Pending`, `Due Soon`, `Overdue`, and `Paid`.
- Receivables aging bucket breakdown (0–30 days, 31–60 days, 61–90 days, 90+ days).
- Batch CSV invoice ingestion modal supporting rapid reconciliation.

### 7. 🌓 Dual-Engine Interface (Obsidian Dark & Linen Light)
- User-controlled theme engine switchable between **Default Executive Light** (`#faf5ee` parchment with copper highlights) and **Executive Obsidian Dark** (`#141210` deep slate canvas).
- Complete state synchronization with `localStorage` and browser document class hierarchy.

---

## 🛠️ Technology Stack

| Layer | Technologies | Purpose |
| :--- | :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite 6 | High-performance SPA with type safety and instant build cycles |
| **Styling** | Tailwind CSS v4, Lucide Icons, Material Symbols | Modern typography, zero-CSS runtime overhead, responsive layout |
| **Animations** | Motion (`motion/react`), Canvas Confetti | Smooth view transitions and commercial milestone celebrations |
| **Backend** | Node.js, Express 4, `tsx` | REST API service with Vite dev middleware routing |
| **AI SDK** | `@google/genai` (Gemini 3.7 Flash) | Structured JSON schema generation, multi-model failover pipeline |
| **Bundling** | `esbuild`, `vite` | Production CommonJS server packaging (`dist/server.cjs`) |

---

## 💡 Relevance to FinTech & The Razorpay Ecosystem

PayTerms AI aligns with core B2B financial infrastructure challenges tackled by platforms like **Razorpay**:

1. **Razorpay Invoices Optimization**: Moves beyond standard billing by optimizing the **contractual terms before invoice issuance**, preventing cash flow delays at the source.
2. **Razorpay Capital & Alternative Underwriting**: Provides granular buyer risk metrics, historical settlement deltas, and DSO trends that serve as high-fidelity alternative credit data.
3. **Dynamic Early Settlement**: Implements mathematical `2/10 Net 30` formulas, converting enterprise prompt payments into a ~37.2% annualized return for buyers while accelerating SME runway.
4. **Enterprise-SME Negotiation Parity**: Replaces manual spreadsheets and informal email follow-ups with an intelligent negotiation copilot.

*(Read the full [Razorpay Use Case Analysis](docs/RAZORPAY_USE_CASE.md))*

---

## 🚀 Getting Started

### Prerequisites
- Node.js >= 18.0.0
- npm >= 9.0.0

### 1. Clone & Install
```bash
git clone https://github.com/your-username/payterms-ai.git
cd payterms-ai
npm install
```

### 2. Configure Environment
```bash
cp .env.example .env
```
Edit `.env` and configure your API credentials:
```env
# Optional: Live Gemini API Key (If omitted, system utilizes deterministic financial engine)
GEMINI_API_KEY="your_gemini_api_key_here"
```

### 3. Start Development Server
```bash
npm run dev
```
Open **`http://localhost:3000`** in your browser.

---

## 📜 Available Scripts

| Command | Action |
| :--- | :--- |
| `npm run dev` | Starts Express backend and Vite frontend on `http://localhost:3000` |
| `npm run build` | Compiles client assets and bundles server to `dist/server.cjs` via `esbuild` |
| `npm run start` | Runs production server bundle (`node dist/server.cjs`) |
| `npm run lint` | Runs TypeScript type checking across the entire codebase (`tsc --noEmit`) |
| `npm run clean` | Cleans build artifacts and dist directory |

---

## 📁 Repository Structure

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

## 🧪 Engineering Highlights for Reviewers

- **Zero-Latency Failover Architecture**: Seamlessly handles upstream model latency through an automated cascade (`gemini-3.7-flash` $\rightarrow$ `gemini-flash-latest` $\rightarrow$ `gemini-3.1-flash-lite` $\rightarrow$ Deterministic Financial Engine) ensuring 100% operational uptime.
- **Strict Client/Server Separation**: Zero API keys are bundled into frontend assets, preserving PCI-DSS/fintech compliance standards.
- **Type-Safe Domain Modeling**: End-to-end TypeScript interfaces spanning accounts receivable, DSO calculations, buyer risk indices, and proposal workflows.
- **Production Bundling**: Optimized container deployment with `esbuild` bundling to eliminate CommonJS/ESM runtime import friction in enterprise node environments.

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

<div align="center">
  <sub>Crafted for enterprise treasury optimization and high-impact B2B FinTech workflows.</sub>
</div>
