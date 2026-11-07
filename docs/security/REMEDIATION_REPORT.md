# Remediation report

**Branch:** `hardening/production-ready` (local commits; not pushed)  
**Date:** 2026-11-07  
**Tip:** `b566e4e`

## Finding-by-finding

| ID | Status | Commit | Proof (test name) |
|---|---|---|---|
| QA-001 | Fixed | `e42457e` | Server suites load (`moduleNameMapper`) |
| SEC-001 | Fixed | `e488cc8` | `omits INTERNAL task titles from the client project JSON` |
| SEC-002 | Fixed | `e488cc8` (DTO) | `strips storageKey from admin document bundle` |
| SEC-003 | Fixed | `b077d50` | `hides payment totals from CONTENT_MANAGER` / `includes payment totals for ADMIN` |
| SEC-004 | Fixed | `f1ff84c` | `rejects mutating requests with a foreign Origin`; `does not reflect arbitrary origins` |
| SEC-005 | Fixed | `cc25b9e` | `requires a 32+ JWT_SECRET` |
| SEC-006 | Partial | `b5b8e99` | `npm audit --omit=dev --audit-level=high` exits 0. Remaining: moderate `qs` via Express 4 |
| SEC-007 | Fixed | `e32dd48` | webhook HMAC / replay / tamper tests in `hardening.test.js` |
| SEC-008 | Fixed | `a2f179a`, `4e985f1` | Hash-fragment tokens; `rejects expired and reused reset tokens` |
| SEC-009 | Fixed | `1d5f09d` | `rejects storage keys that escape the upload root` |
| SEC-010 | Fixed | `a2f179a` | `rejects another user confirming a token` |
| SEC-011 | Fixed | `9a762f8` | `scripts/check-security-headers.mjs` |
| SEC-013 | Fixed | `f2a5c23`, `3f8a986` | `increases delay after repeated failures`; `returns the same 401 message for unknown and known emails` |
| SEC-014 | Fixed | `996dbc7` | Vite `127.0.0.1`; README |
| QA-002 | Fixed | `8ff0ca7` | `rejects 8-character register passwords` |
| QA-003 | Fixed | `8ba40b6` | `eslint src --max-warnings 0` on client (no `exhaustive-deps` disables) |
| QA-004 | Fixed | `a2f179a` | `/reset-password#token=` |
| QA-005 | Fixed | `996dbc7` | Upload timeout + 401 handler |
| QA-006 | Fixed | `cc25b9e` | Default `CLIENT_URL` `http://127.0.0.1:5173` |
| QA-007 | Deferred | — | RTL `act()` warnings remain; tests pass |
| VG-001 | Needs owner | — | Render cold-start 503; see RUNBOOK |
| VG-002 | Partial | `b566e4e` | `node scripts/git-secret-scan.mjs` — no hits on full `git log -p --all`. Gitleaks Action is `continue-on-error` if the marketplace action is unavailable |
| VG-006 | Needs owner | — | Confirm Render `NODE_ENV=production` |
| Phase 4 | Fixed | `5871594` | `sweeps.test.js` (forbidden keys, IDOR, mass assignment, NoSQL, pagination, 100kb body, prod stack omit, seed) |
| IDOR notify | Fixed | `5871594` | Foreign notification read now 404 (`markNotificationRead`) |

## Metrics (this close-out)

| Check | Result |
|---|---|
| Server tests | **47 passed** (6 suites) |
| Client tests | **6 passed** |
| Lint | **0 warnings** (`--max-warnings 0` client + server) |
| Build | pass (Vite 6.4.5) |
| `npm audit --omit=dev --audit-level=high` | **pass** (0 high/critical). 2 moderate `qs` via Express 4 |
| Secret scan | pass — no high-confidence patterns in full history |
| eslint-plugin-security | enabled on server; object-injection / non-literal-fs / non-literal-regexp triaged off (false positives) |
| Semgrep `p/owasp-top-ten` | **Not verified** locally (Python Semgrep not installed). CI step is `continue-on-error` when install fails |
| Playwright | **Attempted.** `npx playwright install chromium` succeeded. `npm run test:e2e` — **6 failed**. Local `:5173` was already serving a different site (hero “Small Moments... Big Celebrations!”) because `reuseExistingServer` is on when `CI` is unset. Assertions also lag current copy. **Not verified** as a green suite |
| Live SEC-001 HAR | **Not verified** (no production two-client capture) |

## Remaining / accepted risks

- **Ephemeral uploads** on Render until S3/R2/Cloudinary (owner decision).
- **CSP `style-src 'unsafe-inline'`** for Vite CSS + Google Fonts.
- **Dev-only** Vitest/tinypool issues — do not expose Vite to the network.
- **In-memory login backoff** is per-process; multi-instance needs Redis/Mongo (RUNBOOK).
- **Express 4 / `qs` moderate** — Express 5 deferred.
- **Playwright** not green locally (port reuse + stale selectors).
- **Semgrep** not run locally.
- **depcheck** not run.

## Production-ready?

**Not fully.** Lint, build, unit/integration tests, runtime high+ audit, SPA header check, and the full-history pattern secret scan **pass**. Unqualified production-ready is blocked by:

1. Owner secrets, Atlas IP allowlist, SMTP, activity migration.
2. Persistent object storage.
3. Render keep-warm / paid instance.
4. Playwright e2e not green (and CI e2e will start its own Vite; selectors may still fail).
5. Semgrep not verified locally.
6. Moderate `qs` via Express 4.

## MANUAL STEPS FOR THE OWNER

1. Review `hardening/production-ready`; do not force-push. Push only when you intend to open a PR.
2. Rotate `JWT_SECRET` (≥32 random chars), Mongo password, SMTP, payment webhook secret if they ever leaked.
3. Render: `NODE_ENV=production`, `CLIENT_URL` = public HTTPS origin (comma-separated if multiple), SMTP, JWT.
4. Atlas: IP allowlist, least-privilege DB user, backups.
5. Vercel/Render 2FA; rotate platform tokens.
6. `node server/scripts/backfillActivityVisibility.js` against production Mongo.
7. Choose durable file storage (S3/R2/Cloudinary).
8. Branch protection requiring CI.
9. Uptime ping on `/api/health` to reduce free-tier sleep.
10. Leave `VITE_API_URL` empty in Vercel so the browser uses same-origin `/api` rewrites.
11. For shared login backoff across instances, add Redis/Mongo (see RUNBOOK).
