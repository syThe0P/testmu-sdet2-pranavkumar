# Test Strategy — TestMu AI SDET-2 Challenge

## Scope and Goals

This framework targets two surfaces:
- **UI layer** — OpenCart demo (`demo.opencart.com`) as a representative e-commerce SPA
- **API layer** — ReqRes (`reqres.in`) as a real, stable REST API for contract and CRUD coverage

The goal is not exhaustive feature coverage; it is to demonstrate a framework a team can trust, extend, and run in CI without hand-holding.

---

## Coverage Rationale

### What I chose to cover and why

**Login flow (UI)**  
Authentication is the highest-risk single point of failure in any web product. If login breaks, everything downstream breaks. Covered: valid path, invalid credentials, empty fields, navigation post-failure, forgotten password link.

**Homepage and search (UI)**  
Search is usually the highest-traffic journey in an e-commerce product. Data-driven search tests (parameterised via `test-data/products.json`) mean adding new edge cases requires no code changes.

**Registration form validation (UI)**  
Form validation is where bad UX most often originates. Tests cover empty submissions, mismatched passwords, missing privacy consent, and short passwords. Each maps directly to a user-facing error state.

**Users API — full CRUD (API)**  
GET, POST, PUT, PATCH, DELETE all tested with status code assertions, response-time guards (3 s threshold), schema validation via AJV, and error path coverage (404, 400). The schema tests act as contract tests — a silent API contract change will break the suite immediately.

**Integration: API + UI combined flows**  
The integration tests verify two things:
1. The API is healthy before the UI test runs (sequential dependency)
2. Data created via API appears in the expected shape when queried again (data integrity)

These run on Chromium only (integration project) to keep the matrix manageable.

---

## What I'd Cover Next

1. **Cart and checkout flow (UI)** — Add to cart, update quantity, remove item, guest checkout. High business value.
2. **Admin panel tests (UI)** — Create product via admin UI, verify it appears in storefront. True end-to-end.
3. **API rate limiting (API)** — Fire N requests in rapid succession, assert 429 is returned and retry-after header is present.
4. **Responsive/mobile tests (UI)** — iPhone 12 viewport in Playwright, assert nav collapses, search is reachable.
5. **Accessibility checks** — `@axe-core/playwright` on login and checkout pages as a CI gate.
6. **Performance smoke** — Playwright `request.timing()` aggregated over 10 runs to detect regressions in TTFB.

---

## Top 3 Risks I'd Flag to the Team

### Risk 1 — Selector brittleness on OpenCart demo
**What:** The demo app does not use `data-testid` attributes consistently. Several selectors fall back to text content or structural CSS. These break when copy changes or the UI is restructured.  
**Mitigation:** Ticket the front-end team to add `data-testid` to all interactive elements. Until then, prefer `role`-based and semantic locators over positional CSS.

### Risk 2 — Shared demo environment state
**What:** `demo.opencart.com` is a shared public instance. Other users can delete products, change prices, or exhaust stock between our test runs, causing false failures.  
**Mitigation:** Use a dedicated staging environment with seeded, isolated test data. For CI, wrap setup/teardown in `test.beforeAll` hooks that create and clean up the required data.

### Risk 3 — API test coupling to reqres.in availability
**What:** `reqres.in` is a free third-party service. If it goes down, all API tests fail in CI — a false negative that blocks PRs.  
**Mitigation:** Stand up a local mock server (e.g., `msw` or `json-server`) for API tests in CI. Use the real endpoint only for exploratory and staging runs.

---

## Test Prioritisation Matrix

| Test Area         | Business Impact | Failure Frequency | Run in CI |
|-------------------|-----------------|-------------------|-----------|
| Login flow        | Critical        | Medium            | Every push |
| Search            | High            | Low               | Every push |
| Form validation   | Medium          | Low               | Every push |
| API CRUD          | High            | Low               | Every push |
| Integration flows | High            | Medium            | Every push |
| Cart / checkout   | Critical        | Medium            | Every push (next sprint) |
| Admin panel       | Medium          | Low               | Nightly |

---

## AI Tool Log (see ai-usage-log.md)
