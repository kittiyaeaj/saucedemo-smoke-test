# saucedemo-smoke-test

[![Playwright Tests](https://github.com/kittiyaeaj/saucedemo-smoke-test/actions/workflows/playwright.yml/badge.svg)](https://github.com/kittiyaeaj/saucedemo-smoke-test/actions/workflows/playwright.yml)
[![k6 Performance Smoke](https://github.com/kittiyaeaj/saucedemo-smoke-test/actions/workflows/k6.yml/badge.svg)](https://github.com/kittiyaeaj/saucedemo-smoke-test/actions/workflows/k6.yml)

Authentication smoke test suite covering three layers — **UI**, **API**, and **performance** — running automatically on GitHub Actions.

| Layer | Target | Tool |
|---|---|---|
| UI | [SauceDemo](https://www.saucedemo.com) login / logout | Playwright + TypeScript (Chromium, Firefox, WebKit) |
| API | [DummyJSON](https://dummyjson.com) `POST /auth/login` | Playwright `request` |
| Performance | DummyJSON `POST /auth/login` | k6 |

> Both target sites are public practice applications.

---

## What is tested

### UI — `tests/ui/auth.spec.ts` (8 cases × 3 browsers)

| ID | Scenario | Tag |
|---|---|---|
| TC-UI-AUTH-01 | Login with valid user → Products page | `@smoke` |
| TC-UI-AUTH-02 | Locked-out user → error message | `@smoke` |
| TC-UI-AUTH-03 | Wrong password → error message | `@regression` |
| TC-UI-AUTH-04 | Empty username → "Username is required" | `@regression` |
| TC-UI-AUTH-05 | Empty password → "Password is required" | `@regression` |
| TC-UI-AUTH-06 | Logout → back to login page | `@smoke` |
| TC-UI-AUTH-07 | Open `/inventory.html` without login → blocked | `@regression` |
| TC-UI-AUTH-08 | Slow user (`performance_glitch_user`) still logs in | `@regression` |

### API — `tests/api/auth.spec.ts`

| ID | Scenario | Checks |
|---|---|---|
| TC-API-AUTH-01 | Valid credentials | `200`, username matches, `accessToken` + `refreshToken` returned |
| TC-API-AUTH-02 | Wrong password | `400`, `"Invalid credentials"`, **no** `accessToken` |

### Performance — `k6/smoke-login.js`

5 virtual users for 15 seconds, each calling login then pausing 1s.

| Threshold | Meaning |
|---|---|
| `http_req_failed: rate==0` | no failed requests |
| `checks: rate==1` | every response is `200` **and** contains `accessToken` |
| `http_req_duration: p(95) < P95_MS` | 95% of requests faster than the limit |

The p95 limit is configurable because results depend on where the test runs:

| Where | Measured p95 (baseline) | Limit used |
|---|---|---|
| Local (Bangkok) | ~630–710 ms | 1000 ms (default) |
| GitHub Actions | ~258 ms | 500 ms (`P95_MS=500`) |

Full test case list: [`docs/test-cases.md`](docs/test-cases.md)

---

## Project structure

```
.
├─ .github/workflows/
│  ├─ playwright.yml     # UI + API tests on CI
│  └─ k6.yml             # performance smoke on CI
├─ k6/
│  └─ smoke-login.js     # k6 script (run by k6, not Playwright)
├─ tests/
│  ├─ ui/                # Playwright UI tests
│  ├─ api/               # Playwright API tests
│  └─ utils/env.ts       # reads env vars, fails fast if missing
├─ docs/test-cases.md
├─ .env.example          # list of required variables (no real values)
└─ playwright.config.ts
```

---

## Getting started

**Requirements:** Node.js (LTS), [k6](https://grafana.com/docs/k6/latest/set-up/install-k6/)

```bash
git clone https://github.com/kittiyaeaj/saucedemo-smoke-test.git
cd saucedemo-smoke-test
npm ci
npx playwright install
```

Create `.env` from the example and fill in the values:

```bash
cp .env.example .env
```

| Variable | Used by |
|---|---|
| `SAUCE_PASSWORD` | UI tests |
| `DUMMYJSON_USERNAME` | API tests, k6 |
| `DUMMYJSON_PASSWORD` | API tests, k6 |

`.env` is git-ignored. If a variable is missing, tests stop immediately with a message naming it.

---

## How to run

```bash
npx playwright test                       # all UI + API tests (26)
npx playwright test --project=api         # API only
npx playwright test --project=chromium    # UI on Chromium only
npx playwright test --grep @smoke         # smoke cases only
npx playwright show-report                # open HTML report

npm run perf:smoke                        # k6 (loads .env first)
```

> Run k6 with `npm run perf:smoke`, not `k6 run` directly — k6 does not read `.env` files itself.

---

## CI (GitHub Actions)

| Trigger | Playwright | k6 |
|---|---|---|
| Pull request to `main` | ✅ | ✅ |
| Push to `main` | ✅ | ✅ |
| Daily 08:00 (Bangkok) | ✅ | ✅ |
| Manual (**Run workflow** button) | ✅ | ✅ |

Credentials come from **GitHub Secrets** (`SAUCE_PASSWORD`, `DUMMYJSON_USERNAME`, `DUMMYJSON_PASSWORD`), passed to each job as environment variables. The Playwright HTML report is uploaded as an artifact on every run.

---

## Design decisions

- **Separate `api` project** in `playwright.config.ts` — API tests don't need a browser, so they run once instead of three times.
- **`k6/` outside `tests/`** — folders are split by the tool that runs them, so it's clear `npx playwright test` does not run k6.
- **Only secrets move to `.env`** — passwords are secrets; test-data usernames like `locked_out_user` stay in the code because they explain what each case tests.
- **`checks` as a threshold** — a `200` response is not proof of a successful login; without this, k6 could pass while measuring error responses.
- **p95 instead of average** — averages hide slow outliers; p95 shows what 95% of users actually experience.
- **Per-case timeout for the slow user** — only TC-UI-AUTH-08 waits longer; raising the global timeout would hide real slowdowns elsewhere.

---

## Next steps

- API deep dive (CRUD, chained requests, schema checks) — separate project
- Load / stress / spike testing with k6 — separate project
- Remaining UI modules (Inventory, Cart, Checkout) with Page Object Model