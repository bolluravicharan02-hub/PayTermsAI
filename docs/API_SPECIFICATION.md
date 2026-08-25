# PayTerms AI REST API Specification

All endpoints are served from `http://localhost:3000/api/*` and accept/return `application/json`.

---

## 1. Authentication & Tenant Session

### `POST /api/auth/login`
Authenticates an enterprise user session or provides instant demo access.
- **Request Body**:
  ```json
  {
    "email": "alex.cfo@lumina-mfg.com",
    "password": "optional_password"
  }
  ```
- **Response `200 OK`**:
  ```json
  {
    "token": "demo_jwt_token_alex_cfo",
    "user": {
      "id": "user_alex_cfo",
      "name": "Alex Vance",
      "email": "alex.vance@apex-mfg.com",
      "role": "Owner",
      "title": "Chief Financial Officer",
      "avatar_url": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150"
    },
    "organization": {
      "id": "org_lumina_01",
      "name": "Apex Global Manufacturing & Supply",
      "industry": "Industrial Equipment & Precision Components",
      "currency": "USD",
      "standard_payment_terms": "Net 30"
    }
  }
  ```

### `GET /api/auth/me`
Retrieves the currently authenticated user and organization profile.

---

## 2. Dashboard & Treasury Metrics

### `GET /api/dashboard/metrics`
Calculates real-time accounts receivable KPIs across the organization.
- **Response `200 OK`**:
  ```json
  {
    "expectedReceivables": 1845000,
    "overdueReceivables": 420000,
    "overdueOver60": 165000,
    "trappedCapital": 1240000,
    "avgPaymentDays": 48.6,
    "dueNext30Days": 980000,
    "momReceivablesGrowth": 14.2,
    "healthScore": 76,
    "negotiationSuccessRate": 82,
    "termsImprovedCount": 9,
    "activeBuyersCount": 8
  }
  ```

---

## 3. Buyer Management

### `GET /api/buyers`
Retrieves filtered buyer directory with credit risk scores and payment records.
- **Query Parameters**:
  - `search` (string): Text filter against name, company, or industry.
  - `risk` (string): Filter by `low`, `medium`, `high`, or `all`.
  - `sort` (string): Sort by `value`, `delay`, or `risk`.
- **Response `200 OK`**:
  ```json
  {
    "buyers": [
      {
        "id": "buyer_01",
        "name": "Nexus Aerospace Corp",
        "company_name": "Nexus Aerospace Corp",
        "industry": "Aero & Defense",
        "annual_transaction_value": 780000,
        "current_payment_terms": "Net 60",
        "average_payment_days": 68,
        "late_payment_rate": 32,
        "risk_score": 48,
        "risk_level": "high",
        "health_score": 52
      }
    ]
  }
  ```

### `GET /api/buyers/:id`
Retrieves buyer profile, invoice history, payment ledger, and active negotiation context.

### `POST /api/buyers`
Creates a new enterprise buyer profile.

### `PUT /api/buyers/:id`
Updates buyer terms, relationship status, or contact details.

---

## 4. Invoices & Receivables

### `GET /api/invoices`
Retrieves invoices with optional filtering by status (`Draft`, `Sent`, `Pending`, `Due Soon`, `Overdue`, `Paid`).

### `POST /api/invoices`
Creates a single B2B invoice.

### `PUT /api/invoices/:id/mark-paid`
Marks an invoice as paid, logs a payment record in the ledger, and recalculates DSO.

### `POST /api/invoices/import-csv`
Batch ingests multiple invoice records from CSV format.

---

## 5. AI Term Optimization & Negotiation

### `POST /api/analysis/run`
Executes Gemini AI payment term analysis on a buyer.
- **Request Body**:
  ```json
  {
    "buyerId": "buyer_01"
  }
  ```
- **Response `200 OK`**:
  ```json
  {
    "analysis": {
      "current_terms": "Net 60",
      "recommended_terms": "30% Adv + Net 30",
      "buyer_risk_score": 55,
      "risk_level": "high",
      "confidence_score": 94,
      "expected_payment_days": 28,
      "expected_cashflow_improvement_days": 40,
      "reasoning": [
        "Historical payment delay averages 68 days with a 32% delinquency rate.",
        "Transitioning to 30% advance protects upstream procurement working capital."
      ],
      "negotiation_leverage": [
        "Nexus Aerospace's frequent late payments justify prompt-payment restructuring.",
        "99.4% vendor fulfillment SLA provides strong ground to negotiate."
      ],
      "recommended_actions": [
        "Submit formal proposal for 30% advance + Net 30 with 2% 10-day settlement discount."
      ],
      "sector_volatility": "Medium",
      "market_liquidity": "High",
      "key_findings": "Restructuring Net 60 to 30% Adv + Net 30 unlocks $312,000 in trapped capital."
    },
    "buyer": { "id": "buyer_01", "name": "Nexus Aerospace Corp" },
    "outstandingAmount": 345000
  }
  ```

### `POST /api/negotiation/strategy`
Generates a structured negotiation playbook including opening stance, target stance, BATNA (minimum acceptable terms), timing advantages, and objection handling counters.

### `POST /api/negotiation/generate-message`
Generates tailored outreach copy across multiple communication tones:
- `professional`: Executive email with data-backed win-win framing.
- `friendly`: Relationship-first email highlighting mutual growth.
- `firm`: High-leverage audit-backed formal notification.
- `whatsapp`: Concise instant messaging copy for rapid commercial agreement.
- `meeting_points`: Structured bullet points for live CFO/procurement calls.

---

## 6. Digital Proposals & Agreements

### `GET /api/proposals`
Lists all generated payment term proposals and statuses (`draft`, `sent`, `accepted`, `declined`).

### `POST /api/proposals`
Creates a structured payment term proposal with advance percentages, milestone stages, prompt-payment discounts, and late payment clauses.

### `PUT /api/proposals/:id/status`
Updates proposal status (e.g. from `draft` to `sent` or `accepted`).

---

## 7. Cash Flow & Runway Intelligence

### `GET /api/cashflow/forecast`
Returns projected cash inflows, baseline comparisons, and trapped capital analysis across `30D`, `90D`, and `1Y` horizons.

---

## 8. Health & System Diagnostics

### `GET /api/health`
Returns system status, active server timestamp, and Gemini API configuration state.
