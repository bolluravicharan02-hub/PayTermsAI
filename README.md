<div align="center">

# ⚡ PayTerms AI

### **Autonomous B2B Credit Negotiation & Working Capital Strategist for SMEs**

*Rebalance the asymmetric commercial dynamic with enterprise buyers, enforce Section 43B(h) statutory compliance, audit Master Services Agreements (MSAs), and optimize working capital terms.*

<br/>

[![React 19](https://img.shields.io/badge/Frontend-React_19_%7C_TypeScript-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![Node.js Express](https://img.shields.io/badge/Backend-Express_4_%7C_Node.js-339933?style=flat-square&logo=node.js&logoColor=white)](https://expressjs.com/)
[![Tailwind CSS v4](https://img.shields.io/badge/Styling-Tailwind_CSS_v4-38B2AC?style=flat-square&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Gemini 3.7 Flash](https://img.shields.io/badge/AI_Engine-Gemini_3.7_Flash_%2B_Failover-4285F4?style=flat-square&logo=google&logoColor=white)](https://ai.google.dev/)
[![Razorpay Synergy](https://img.shields.io/badge/Fintech_Synergy-Razorpay_Early_Payouts-0C2340?style=flat-square&logo=razorpay&logoColor=blue)](docs/RAZORPAY_USE_CASE.md)
[![License: MIT](https://img.shields.io/badge/License-MIT-amber.svg?style=flat-square)](LICENSE)
[![Build Status](https://img.shields.io/badge/Build-Passing-emerald.svg?style=flat-square)]()

[**Explore Live Application**](https://ais-pre-bfqoaaxqhunklmz5d2iwt5-295130792393.asia-east1.run.app) • [**System Architecture**](docs/ARCHITECTURE.md) • [**API Reference**](docs/API_SPECIFICATION.md) • [**Financial Models**](docs/FINANCIAL_MODELS.md) • [**Razorpay Alignment**](docs/RAZORPAY_USE_CASE.md)

</div>

---

## 📌 Executive Summary & Problem Context

In B2B commerce, small and medium enterprises (SMEs) face a severe structural asymmetry: **large corporate buyers routinely enforce elongated Net 60, Net 90, or Net 120 terms, while delaying settlement by an additional 15–30 days**.

Small suppliers hesitate to push back for fear of alienating lucrative enterprise accounts or breaching procurement bureaucracy. Furthermore, untrained sales reps often offer damaging cash discounts (e.g., 2% for Net 30, which equals **37.2% APR**, far exceeding the company's cost of debt).

**PayTerms AI** transforms this dynamic. Acting as an enterprise credit strategist and quantitative treasury copilot, PayTerms AI provides:
1. **Contract & MSA OCR Vulnerability Scanner**: Audits purchase orders and vendor agreements for hidden risks (pay-when-paid clauses, unilateral delay rights, asymmetric liability, and statutory Section 43B(h) compliance).
2. **Trade Credit & APR Restructuring Matrix**: Calculates the true annualized APR of cash discounts and enforces the **Cost-of-Capital Safeguard** to prevent margin erosion.
3. **Dual Persona Negotiation Copilot**: Formulates customized commercial arguments tailored specifically for **Procurement Leads** (cost, supply security, SLA guarantees) vs. **Treasury/Finance** (DPO balance, tax deductibility under Section 43B(h)).
4. **Interactive Counter-Objection Playbooks**: Verbatim responses to standard enterprise pushbacks (e.g., SAP ERP monthly batch cycles, global MSA policy).
5. **Multi-Channel Delivery & WhatsApp Web Deep-Linking**: Instant execution via formal email or 1-click WhatsApp deep-link.
6. **Razorpay Ecosystem Synergy**: Seamless fallback to **Razorpay Early Payouts Gateway** (~1.1%/month) when buyers refuse term adjustments.

---

## 🏛️ System Architecture

PayTerms AI utilizes a full-stack, enterprise-grade architecture with a strict server-side security boundary and multi-model fallback resiliency:

```
+-----------------------------------------------------------------------------------+
|                                 CLIENT TIER                                       |
|                                                                                   |
|  +-----------------------------------------------------------------------------+  |
|  |             React 19 (SPA) + Vite 6 + Tailwind CSS v4 + Motion              |  |
|  |                                                                             |  |
|  |  * Executive Treasury Dashboard       * Contract & MSA OCR Analyzer         |  |
|  |  * Trade Credit & APR Matrix          * Dual-Persona Negotiation Copilot    |  |
|  |  * WhatsApp Deep-Link Dispatcher      * Razorpay Early Payouts Gateway      |  |
|  |  * Cash Flow Forecast & Simulator     * Receivables Aging Ledger            |  |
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
|  |  * Contract OCR & Vulnerability Controller (/api/contracts/*)               |  |
|  |  * Trade Credit & APR Engine (/api/trade-credit/*)                          |  |
|  |  * Negotiation Strategy & WhatsApp Deep-Link Engine (/api/negotiation/*)    |  |
|  |  * Receivables, Invoicing & Aging Controller (/api/invoices/*)              |  |
|  |  * Buyer Risk & Directory Matrix (/api/buyers/*)                           |  |
|  +-----------------------------------------------------------------------------+  |
|                                         |                                         |
|                                         v                                         |
|  +-----------------------------------------------------------------------------+  |
|  |                   AI ORCHESTRATION PIPELINE (gemini.ts)                     |  |
|  |                                                                             |  |
|  |  1. Primary Model:    gemini-3.7-flash (Structured JSON Schema Enforcement) |  |
|  |  2. Secondary Model:  gemini-flash-latest (Transient Error Cascade)          |  |
|  |  3. Tertiary Model:   gemini-3.1-flash-lite (Capacity Shield)               |  |
|  |  4. Deterministic:    Quantitative Financial Mathematics Engine             |  |
|  +-----------------------------------------------------------------------------+  |
+-----------------------------------------------------------------------------------+
```

---

## ⚡ Key Financial & Strategic Rules

### 1. Cost-of-Capital Safeguard
Before suggesting cash discounts (e.g. 2/10 Net 30), PayTerms AI computes the Annualized Percentage Rate (APR):
$$\text{APR} = \left[ \frac{\text{Discount \%}}{100 - \text{Discount \%}} \right] \times \left[ \frac{365}{\text{Original Net Days} - \text{Discount Days}} \right]$$

If the APR exceeds the supplier's cost of debt (default 13%), PayTerms AI triggers an immediate warning and switches to non-price leverage (milestone billing, batching discounts, SLA priority).

### 2. Statutory Leverage: Section 43B(h) of the Income Tax Act & MSMED Act
- Mandates payment to MSMEs within **45 days** (with written agreement) or **15 days** (without written agreement).
- Failure to pay within statutory timelines renders the purchase expense **non-deductible from the buyer's taxable income** until actually paid.
- PayTerms AI frames this as a **collaborative compliance win** for the enterprise CFO.

### 3. Buyer Counterparty Motivation Mapping
- **Procurement**: Motivated by cost reduction, supply reliability, and dedicated production lines.
- **Treasury/Finance**: Motivated by Days Payable Outstanding (DPO), working capital yield, and tax deductibility.

---

## ✨ Core Product Modules

### 1. 📄 Contract & MSA OCR Vulnerability Scanner
- Ingests raw contract text, PO clauses, or Master Services Agreements (MSAs).
- Detects one-sided risk clauses: *Pay-When-Paid*, *Dispute Lockouts*, *Uncapped Liquidated Damages*, and *Statutory Non-Compliance*.
- Generates redlined counter-amendments and contract risk scores.

### 2. ⚖️ Trade Credit & APR Restructuring Matrix
- Interactive parameter simulation modeling outstanding receivables against cost of debt.
- Calculates effective discount APR, interest saved, and net arbitrage impact.
- Generates a full Discount vs Net Days sensitivity matrix and computes the equilibrium discount rate.

### 3. ♟️ Dual-Persona Negotiation Copilot & WhatsApp Dispatcher
- Real-time strategy builder toggleable between **Procurement Persona** and **Treasury Persona**.
- Interactive Counter-Objection Playbook with verbatim scripts for ERP batch delays and global MSA clauses.
- Dual-channel message generation supporting formatted executive email and **1-Click WhatsApp Web Deep-Links**.

### 4. 💳 Razorpay Early Payouts Gateway Synergy
- Connects invoices directly to invoice discounting alternatives (~1.1%/month) when enterprise buyers refuse terms adjustments.
- Demonstrates net profit margin preserved compared to flat cash discounts.

### 5. 📊 Cash Flow Command & Working Capital Runway Forecaster
- Dynamic runway modeling across 30-Day, 90-Day, and 1-Year horizons.
- Batch CSV invoice ingestion and automated aging bucket categorization (0–30, 31–60, 61–90, 90+ days).

---

## 🛠️ Technology Stack

| Layer | Technologies | Purpose |
| :--- | :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite 6 | High-performance SPA with complete type safety |
| **Styling** | Tailwind CSS v4, Lucide Icons, Material Symbols | Zero-runtime CSS styling, responsive layout |
| **Animations** | Motion (`motion/react`), Canvas Confetti | Smooth view transitions and milestone celebrations |
| **Backend** | Node.js, Express 4, `tsx` | REST API service with Vite dev middleware routing |
| **AI SDK** | `@google/genai` (Gemini 3.7 Flash) | Structured JSON schema generation, multi-model failover |
| **Bundling** | `esbuild`, `vite` | Production CommonJS server packaging (`dist/server.cjs`) |

---

## 💡 Relevance to FinTech & The Razorpay Ecosystem

PayTerms AI directly addresses core pillars of the **Razorpay B2B & SME Financial Stack**:

1. **Razorpay Invoices Optimization**: Pre-conditions payment terms *before* invoice issuance to prevent overdue balances.
2. **Razorpay Early Payouts & Capital**: Acts as a smart routing gateway, recommending invoice financing when buyer discount demands exceed working capital borrowing costs.
3. **Alternative Credit Underwriting**: Aggregates granular buyer payment delay data, dispute frequency, and contractual vulnerability indicators as high-fidelity risk signals.

*(Read the complete [Razorpay Ecosystem Use Case Analysis](docs/RAZORPAY_USE_CASE.md))*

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
Edit `.env` and optionally set your Gemini API key:
```env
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
│   └── gemini.ts             # Google GenAI SDK integration with multi-model failover & math engine
├── src/
│   ├── App.tsx               # Root application coordinator with view routing and theme state
│   ├── api.ts                # Type-safe client-side REST API consumer
│   ├── index.css             # Tailwind v4 configuration, typography, and dark mode overrides
│   ├── main.tsx              # React 19 DOM bootstrap
│   ├── types.ts              # Domain entity models (Buyer, Invoice, Proposal, ContractAnalysis, etc.)
│   └── components/
│       ├── AIInsightsView.tsx         # Proactive treasury insights and risk alerts
│       ├── BuyersView.tsx             # Enterprise buyer directory with credit risk filters
│       ├── CashFlowView.tsx           # Cash flow runway forecaster and discount simulator
│       ├── ContractAnalyzerView.tsx   # Contract OCR & MSA vulnerability scanner
│       ├── DashboardView.tsx          # Executive command center with receivables metrics
│       ├── Header.tsx                 # Top navigation, search, notifications, and theme switch
│       ├── ImportModal.tsx            # CSV batch invoice ingestion modal
│       ├── InvoicesView.tsx           # Invoice table with aging statuses and settlement actions
│       ├── LandingView.tsx            # Public-facing product walkthrough and overview
│       ├── NegotiationCopilotView.tsx # Multi-channel strategy playbook and WhatsApp deep-linker
│       ├── PaymentAnalysisView.tsx    # Quantitative term optimizer and risk visualizer
│       ├── ProposalBuilderView.tsx    # Digital payment terms proposal creator
│       ├── ReportsView.tsx            # DSO, receivables aging, and cash conversion reports
│       ├── SettingsView.tsx           # Organization preferences and theme customizer
│       ├── Sidebar.tsx                # Collapsible navigation drawer with live indicators
│       └── TradeCreditMatrixView.tsx  # APR calculator and Cost-of-Capital Safeguard matrix
└── docs/
    ├── ARCHITECTURE.md       # Detailed technical architecture specification
    ├── API_SPECIFICATION.md  # Comprehensive REST API endpoint reference
    ├── FINANCIAL_MODELS.md   # Mathematical models for DSO, APR, and statutory rules
    └── RAZORPAY_USE_CASE.md  # B2B payments & Razorpay integration context
```

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.
