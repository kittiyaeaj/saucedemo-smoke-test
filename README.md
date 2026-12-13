# saucedemo-smoke-test
 
[![Playwright Tests](https://github.com/kittiyaeaj/saucedemo-smoke-test/actions/workflows/playwright.yml/badge.svg)](https://github.com/kittiyaeaj/saucedemo-smoke-test/actions/workflows/playwright.yml)
[![k6 Performance Smoke](https://github.com/kittiyaeaj/saucedemo-smoke-test/actions/workflows/k6.yml/badge.svg)](https://github.com/kittiyaeaj/saucedemo-smoke-test/actions/workflows/k6.yml)
 
Automated tests for [SauceDemo](https://www.saucedemo.com) (UI) and [DummyJSON](https://dummyjson.com) (API and performance). Both are public practice sites.
 
- UI: Playwright + TypeScript, runs on Chromium, Firefox and WebKit
- API: Playwright request
- Performance: k6
 
## Test coverage
 
| Area | Cases | File |
|---|---|---|
| Login / logout | 8 | `tests/ui/auth.spec.ts` |
| Product list and sorting | 5 | `tests/ui/inv.spec.ts` |
| Cart | 4 | `tests/ui/cart.spec.ts` |
| Checkout | 7 | `tests/ui/chk.spec.ts` |
| Login API | 2 | `tests/api/auth.spec.ts` |
| Login API load (k6) | 1 | `k6/smoke-login.js` |
 
Full list with steps and expected results: [docs/test-cases.md](docs/test-cases.md)
 
## Setup
 
Requires Node.js and [k6](https://grafana.com/docs/k6/latest/set-up/install-k6/).
 
```bash
npm ci
npx playwright install
cp .env.example .env
```
 
Fill in `.env`:
 
```
SAUCE_PASSWORD=
DUMMYJSON_USERNAME=
DUMMYJSON_PASSWORD=
```
 
## Run
 
```bash
npx playwright test                      # all UI and API tests
npx playwright test --project=chromium   # UI on Chromium only
npx playwright test --project=api        # API only
npx playwright test --grep @smoke        # smoke cases only
npx playwright show-report
 
npm run perf:smoke                       # k6, loads .env first
```
 
k6 doesn't read `.env` by itself, so use `npm run perf:smoke` instead of `k6 run`.
 
## CI
 
Both workflows run on pull requests to `main`, on push to `main`, every day at 08:00 (Bangkok time), and manually from the Actions tab. Credentials are stored as GitHub Secrets.
 
The k6 p95 limit is set by `P95_MS`. Default is 1000 ms (baseline from my machine in Bangkok was around 630-710 ms). CI uses 500 ms because GitHub runners are closer to the server (around 260 ms).
 
## Notes
 
- Sorting tests compare the page with a list sorted in the test, and the checkout total is calculated from the item price (8% tax), so they don't depend on specific products or prices.
- After opening a product page, the test waits for "Back to products" before checking the name. The list page uses the same test id, and on CI it sometimes checked too early and found 6 names.
- Checkout tests check that First Name still has its value before clicking Continue. On WebKit the value was cleared once while running all tests in parallel.
- UI tests use the Page Object Model. Locators and page actions live in `tests/pages`, so if a test id changes I only fix it in one place.

 ## Structure

```
tests/
  pages/       page objects (Login, Inventory, Cart, Checkout)
  fixtures.ts  gives each test the page objects it asks for
  ui/          UI tests
  api/         API tests
  utils/       env helper
```