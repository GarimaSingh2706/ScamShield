# ScamShield

A modern scam detection and awareness web application built with Angular. ScamShield helps users identify warning signs in suspicious messages and URLs through heuristic pattern analysis, providing clear risk indicators and actionable safety guidance.

## Important disclaimer

ScamShield provides **risk indicators, not definitive security verdicts**. A low-risk result does not prove that a message or URL is safe. Always verify suspicious content through independent, official channels.

## Features

- **Scanner** — Paste a suspicious SMS, email, social media message, or URL to receive an instant risk assessment with plain-language explanations of each warning sign detected.
- **Dashboard** — Overview of scan statistics, recent activity, and a daily safety tip.
- **Scan History** — Searchable, filterable history of past scans with safe summaries (no raw message text or full URLs stored).
- **Scan Details** — Full breakdown of a specific scan including risk score, findings, and recommendations.
- **Safety Guide** — Practical, educational content covering common scam tactics and how to verify messages independently.
- **Settings** — Theme preference, privacy information, data clearing, and app metadata.

## Technology stack

- **Angular 21** with standalone components, signals, and zoneless change detection
- **TypeScript** with strict mode
- **SCSS** with a custom design system
- **Angular Router** with lazy-loaded feature routes
- **Angular HttpClient** for future REST API integration
- **lucide-angular** for icons (rendered via a custom standalone wrapper component)

## Getting started

### Prerequisites

- Node.js 20+
- npm 10+

### Installation

```bash
npm install
```

### Development server

```bash
npm start
```

The app will be available at `http://localhost:4200`.

### Build

```bash
npm run build
```

Output is written to `dist/demo/browser/`.

### Tests

```bash
npm test
```

Unit tests cover the scan analyzer heuristic logic and the scanner component form validation.

## Project structure

```
src/
├── app/
│   ├── core/
│   │   ├── interceptors/       # HTTP error interceptor
│   │   ├── models/             # TypeScript interfaces and types
│   │   └── services/           # ScanService abstraction, mock + API implementations, analyzer
│   ├── shared/
│   │   └── components/         # Reusable UI: sidebar, mobile nav, risk badge, risk score, finding card, icon, loading/empty/error states, etc.
│   ├── features/
│   │   ├── dashboard/
│   │   ├── scanner/
│   │   ├── history/
│   │   ├── scan-details/
│   │   ├── safety-guide/
│   │   ├── settings/
│   │   └── not-found/
│   ├── app.component.ts
│   ├── app.config.ts           # Application providers (HTTP, router, zoneless, scan service)
│   └── app.routes.ts           # Lazy-loaded route definitions
├── environments/               # API base URL and mock flag
├── styles/
│   └── _theme.scss             # Design tokens (colors, spacing, typography, breakpoints)
├── global_styles.scss          # Global resets, utility classes, animations
├── index.html
└── main.ts
```

## Mock data and API integration

ScamShield uses an abstract `ScanService` with two implementations:

- **`MockScanService`** — Default. Runs heuristic analysis locally in the browser and stores scan summaries in `localStorage`. Seeds illustrative example scans on first load so the dashboard and history pages have content.
- **`ApiScanService`** — Calls the Spring Boot REST backend via Angular HttpClient.

Switch between them in `src/environments/environment.ts`:

```typescript
export const environment = {
  production: false,
  apiBaseUrl: 'http://localhost:8080/api/v1',
  useMockApi: true,  // Set to false when the backend is ready
};
```

The provider in `src/app/core/services/scan-service.provider.ts` selects the implementation based on `useMockApi`. Page components inject the `SCAN_SERVICE` token and are unaware of which implementation is active — no component changes are needed when switching.

### Expected backend API

The Java 21 Spring Boot backend (implemented separately) should expose:

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/scans` | Submit a scan request |
| GET | `/api/v1/scans/{id}` | Retrieve a specific scan |
| GET | `/api/v1/scans/stats` | Aggregate statistics |
| GET | `/health` | Application health check |

**POST `/scans` request:**

```json
{
  "type": "MESSAGE",
  "content": "Example suspicious message"
}
```

Allowed `type` values: `MESSAGE` or `URL`.

**POST `/scans` response:**

```json
{
  "scanId": "example-id",
  "riskScore": 65,
  "riskLevel": "HIGH",
  "findings": [
    {
      "ruleCode": "URGENT_LANGUAGE",
      "title": "Urgent language detected",
      "severity": "MEDIUM",
      "description": "The message pressures the recipient to act quickly."
    }
  ],
  "recommendation": "Verify through the organization's official channel."
}
```

The TypeScript models in `src/app/core/models/scan.models.ts` define these interfaces and can be adjusted if the final backend response differs.

### Heuristic analysis rules

The mock analyzer (`src/app/core/services/scan-analyzer.ts`) checks for:

- **Urgent language** — pressure tactics like "urgent", "act now", "expires"
- **Credential requests** — OTP, password, PIN, CVV requests
- **Financial references** — payments, prizes, fees, gift cards, crypto
- **Impersonation** — references to banks, delivery services, government agencies
- **Job scam patterns** — upfront fees, work-from-home offers, registration fees
- **False trust signals** — flattery, "selected", "guaranteed"
- **Embedded links** — URLs within messages
- **Lookalike domains** — misspelled brand names (amazom, paypai, g00gle, etc.)
- **URL shorteners** — bit.ly, tinyurl, t.me, etc.
- **No HTTPS** — unencrypted URLs
- **IP address URLs** — raw IP instead of domain name
- **Excessive subdomains** — deep subdomain chains
- **Suspicious TLDs** — .tk, .xyz, .cc, .top, .gq, .ml, .cf

Each finding contributes to a weighted risk score (0-100) mapped to four levels: LOW, MEDIUM, HIGH, VERY_HIGH.

## Security and privacy

- Submitted content is never sent to third-party services.
- Original message text and full URLs are not stored in browser storage — only safe summaries (hostnames or truncated previews).
- The app never opens, visits, fetches, or previews submitted URLs.
- No submitted content is logged to the console.
- Inputs are validated and oversized submissions are rejected.
- No unsafe HTML rendering or direct DOM manipulation of user content.
- HTTPS is not treated as proof of safety.
- Heuristic risk scores are explicitly described as non-calibrated probabilities.

## Design system

The visual design follows a premium cybersecurity SaaS aesthetic:

- **Background**: deep midnight navy (`#101827`)
- **Primary accent**: cosmic cyan (`#86C4DA`)
- **Secondary accent**: teal (`#4FD1C5`)
- **Risk colors**: restrained red (high), amber (medium), teal (low)
- **Typography**: Inter font family
- **Spacing**: 8px-based system
- **Responsive**: sidebar on desktop, bottom navigation on mobile

All design tokens are defined in `src/styles/_theme.scss`.

## Deployment

The project includes `netlify.toml` configured for Netlify deployment:

```toml
[build]
command = "npx ng build"
publish = "dist/demo/browser"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

The SPA redirect ensures all routes resolve to `index.html` for client-side routing.

## License

This project is intended as a portfolio demonstration of frontend engineering for a security-awareness product.
