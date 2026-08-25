# Contributing to PayTerms AI

Thank you for your interest in contributing to **PayTerms AI**! We welcome contributions from developers, financial engineers, and designers.

---

## 1. Code of Conduct

Please maintain a collaborative, respectful, and professional environment across all issues and pull requests.

---

## 2. Getting Started

1. **Fork the Repository** on GitHub.
2. **Clone your fork**:
   ```bash
   git clone https://github.com/your-username/payterms-ai.git
   cd payterms-ai
   ```
3. **Install dependencies**:
   ```bash
   npm install
   ```
4. **Configure environment**:
   ```bash
   cp .env.example .env
   # Add your GEMINI_API_KEY if testing live cloud model generation
   ```
5. **Start local development server**:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` to access the application.

---

## 3. Development Guidelines

- **TypeScript Strictness**: Ensure all components and server endpoints are fully typed with no TypeScript errors (`npm run lint`).
- **Server-Side API Security**: Never introduce client-side secrets or API keys. All third-party services and AI SDKs must reside behind `/api/*` Express endpoints.
- **Styling Architecture**: Style components using Tailwind CSS v4 utility classes. Ensure compatibility with both Executive Light (`#faf5ee`) and Obsidian Dark (`#141210`) modes.
- **Failover Verification**: When modifying AI routes, always ensure deterministic fallback paths are preserved and tested.

---

## 4. Submitting a Pull Request

1. Create a descriptive feature branch:
   ```bash
   git checkout -b feature/dynamic-discount-calculator
   ```
2. Commit your changes with clear messages:
   ```bash
   git commit -m "feat(cashflow): add dynamic discount APR calculation"
   ```
3. Verify local build:
   ```bash
   npm run lint
   npm run build
   ```
4. Push your branch and open a Pull Request against `main`.
