# PayTerms AI Financial Engineering & Mathematical Models

## Overview
PayTerms AI translates quantitative accounts receivable metrics into actionable treasury leverage. Below are the core formulas and financial logic implemented throughout the platform.

---

## 1. Days Sales Outstanding (DSO)

DSO measures the average number of days it takes a company to collect payment after a sale has been completed:

$$\text{DSO} = \left( \frac{\text{Total Accounts Receivable}}{\text{Total Credit Sales}} \right) \times \text{Days in Period}$$

In PayTerms AI:
- **Historical Baseline DSO**: Calculated directly from historical payment delay timestamps in `PaymentRecord` entities:
  $$\text{Avg Payment Days} = \frac{1}{N} \sum_{i=1}^{N} (\text{Actual Payment Date}_i - \text{Invoice Date}_i)$$
- **Target DSO**: The reduced cycle achieved after migrating buyers from elongated Net 60/90 terms to optimized terms (e.g. Net 15 or 30% Advance + Net 30).

---

## 2. Trapped Working Capital

Trapped capital represents funds tied up in uncollected receivables that exceed standard industry operational thresholds (e.g. standard Net 30):

$$\text{Trapped Capital} = \sum_{b \in \text{Buyers}} \max\left(0, \text{Avg Payment Days}_b - \text{Target Days}\right) \times \left( \frac{\text{Annual Transaction Value}_b}{365} \right)$$

By restructuring terms with delinquent buyers, this trapped liquidity is unlocked back into free cash flow without taking on high-interest merchant debt.

---

## 3. Buyer Credit Risk Score (0 - 100 Index)

PayTerms AI computes a composite risk rating based on four weighted dimensions:

$$\text{Risk Score} = 100 - \left( w_1 \cdot \Delta_{\text{Delay}} + w_2 \cdot \text{Late Rate} + w_3 \cdot \text{Concentration Risk} + w_4 \cdot \text{Sector Volatility} \right)$$

Where:
- **Delay Delta ($\Delta_{\text{Delay}}$)**: Spread between agreed contractual terms and empirical settlement days.
- **Late Rate**: Percentage of historical invoices paid after due date.
- **Concentration Risk**: Percentage of vendor's monthly revenue reliant on this single buyer.
- **Sector Volatility**: Macroeconomic index of the buyer's industry liquidity.

### Risk Classification:
- **Low Risk ($\ge 75$)**: Candidate for standard Net 30 terms with optional 2/10 early-pay incentives.
- **Medium Risk ($60 - 74$)**: Recommend Net 15 or 20% milestone advances.
- **High Risk ($< 60$)**: High exposure; mandate 30%–50% upfront deposit before fulfillment.

---

## 4. Early Settlement Discount (Dynamic 2/10 Net 30)

The standard prompt-payment discount formula calculates the effective Annual Percentage Rate (APR) saved or offered:

$$\text{Effective APR} = \left( \frac{\text{Discount \%}}{100 - \text{Discount \%}} \right) \times \left( \frac{365}{\text{Credit Period} - \text{Discount Period}} \right)$$

For `2/10 Net 30`:
$$\text{Effective APR} = \left( \frac{2}{98} \right) \times \left( \frac{365}{30 - 10} \right) \approx 37.24\%$$

This mathematical framing provides immense leverage in negotiations: large enterprises with low cost of capital can earn a ~37% annualized return by paying in 10 days, while the SME recovers liquidity 20–50 days faster.
