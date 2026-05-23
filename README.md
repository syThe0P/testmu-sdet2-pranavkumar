# testmu-sdet2-pranav

**TestMu AI — SDET-2 Quality Engineering Challenge**  
Stack: Playwright · TypeScript · GitHub Actions  
UI Target: [SauceDemo](https://www.saucedemo.com) — purpose-built automation demo app  
API Target: [ReqRes](https://reqres.in) — stable REST API sandbox

---

## Architecture Overview

```
testmu-sdet2-pranav/
├── pages/                    # Page Object Model layer
│   ├── BasePage.ts           # Shared waits, retries, assertions
│   ├── LoginPage.ts          # data-test attribute selectors
│   ├── InventoryPage.ts      # Product listing, cart, sort
│   ├── CartPage.ts           # Cart review, remove, checkout
│   └── SearchResultsPage.ts
├── tests/
│   ├── ui/                   # Browser UI tests (Chromium/Firefox/WebKit)
│   │   ├── login.spec.ts     # Login flow + data-driven invalid scenarios
│   │   ├── homepage.spec.ts  # Inventory, cart, sort
│   │   └── formValidation.spec.ts  # Checkout form validation
│   ├── api/                  # API tests — no browser launched
│   │   └── users.spec.ts     # CRUD, auth, schema, response-time
│   └── integration/          # UI + API combined E2E flows
│       └── apiUiFlow.spec.ts
├── utils/
│   ├── apiClient.ts          # Typed HTTP client with timing
│   ├── assertions.ts         # Custom semantic assertions
│   ├── schemaValidator.ts    # AJV JSON schema validation
│   ├── testHelpers.ts        # Data generators
│   └── globalSetup.ts        # Creates report dirs before run
├── config/
│   └── env.config.ts         # Env switching, credentials, timeouts
├── test-data/
│   ├── users.json            # Parameterised user datasets
│   ├── products.json         # Search/product datasets
│   └── schemas.json          # JSON Schema definitions
└── .github/workflows/
    └── playwright.yml        # CI: lint → API tests → sharded UI → report
```

### Key Design Decisions

**Page Object Model** — every page extends `BasePage` which centralises navigation, retry logic, waits, and assertions. No raw selectors in test files.

**`data-test` selectors** — SauceDemo exposes `data-test` attributes on all interactive elements. These are used exclusively, making the suite resilient to CSS/layout changes.

**Separate Playwright projects** — `api` project skips browser launch entirely (faster CI). UI projects each target one browser.

**Data-driven tests** — datasets in `/test-data/*.json`. Adding a new scenario never requires touching test code, only data.

**Schema validation** — AJV validates every API response. Silent contract changes fail loudly with field-level messages.

---

## Prerequisites

- Node.js ≥ 18
- npm ≥ 9

## Setup

```bash
git clone https://github.com/<your-username>/testmu-sdet2-pranav.git
cd testmu-sdet2-pranav
npm install
npx playwright install --with-deps
```

## Running Tests

```bash
# All tests (UI on Chromium/Firefox/WebKit + API)
npm test

# UI tests only
npm run test:ui

# API tests only
npm run test:api

# Integration tests only
npm run test:integration

# Headed mode (watch the browser)
npm run test:headed

# Single browser
npx playwright test --project=firefox

# Open HTML report after a run
npm run test:report
```

## Environment Switching

```bash
ENV=staging npm test
BASE_URL=https://your-own-app.com npm test
```

## CI — GitHub Actions

`.github/workflows/playwright.yml` runs on every push/PR:

1. **Lint** — ESLint TypeScript
2. **API Tests** — single job, Chromium only
3. **UI Tests** — sharded across 3 parallel workers
4. **Merge + upload** — combined HTML report as artifact
5. **Slack alert** — fires on failure if `SLACK_WEBHOOK_URL` secret is set

## What I'd Build Next

- Visual regression (Percy or Playwright snapshots)
- Performance gate — Lighthouse scores in CI
- Contract testing — Pact consumer/provider
- Test tagging (`@smoke`, `@regression`) for selective runs
- Allure report with trend history
