# Security Policy

## Supported Versions

| Version | Supported          |
| ------- | ------------------ |
| 1.0.x   | :white_check_mark: |

---

## Reporting a Vulnerability

We take financial software security and API token isolation seriously.

If you discover a security vulnerability within PayTerms AI, please do not open a public issue. Instead, report it directly to the repository maintainers or via a private security advisory.

### Security Guarantees & Architecture
- **Server-Side API Key Isolation**: All Gemini API requests and secret environment variables are processed within the Node.js Express server layer and are never transmitted to client browsers.
- **Input Sanitization**: Inbound payload bodies are validated and size-limited.
- **CORS & Proxy Safety**: Production containers bind exclusively to port 3000 behind reverse proxy configurations.
