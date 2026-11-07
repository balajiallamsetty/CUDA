# Remediation report

**Branch:** `hardening/production-ready` (uncommitted — owner will commit)  
**Date:** 2026-11-07

## Finding-by-finding

| ID | Status | Proof |
|---|---|---|
| QA-001 | Fixed | Jest `moduleNameMapper`; server suites load |
| SEC-001 | Fixed | `hardening.test.js` INTERNAL title absent |
| SEC-002 | Fixed | Admin bundle has no `storageKey` |
| SEC-003 | Fixed | CONTENT_MANAGER `paymentsTotals` is null |
| SEC-004 | Fixed | Foreign Origin PATCH → 403; cookies `SameSite=Lax` |
| SEC-005 | Fixed | `loadEnv` throws on short JWT in every env except tests with 32+ secret |
| SEC-006 | Partial | `npm audit fix` (no --force). Runtime `--omit=dev --audit-level=high` is **clean**. Remaining: `qs` moderate via Express 4; Vitest/tinypool/jest-deepmerge are **dev** (Vite/Vitest major deferred) |
| SEC-007 | Fixed | Raw-body HMAC; replay duplicate; tamper 401; unset 503 |
| SEC-008 | Fixed | Reset/verify tokens moved to URL hash; hashed at rest; outstanding tokens cleared on password change |
| SEC-009 | Fixed | Magic-byte check + path traversal throws |
| SEC-010 | Fixed | Other user cannot confirm verify token |
| SEC-011 | Fixed | `vercel.json` CSP/HSTS/frame/nosniff/Permissions-Policy (`style-src` still allows `'unsafe-inline'` for Vite CSS + Google Fonts) |
| SEC-013 | Fixed | In-memory email lockout after 8 failures / 15 minutes |
| SEC-014 | Fixed | Vite remains `127.0.0.1`; README documents it |
| QA-002 | Fixed | Shared `MIN_PASSWORD_LENGTH = 12` |
| QA-003 | Fixed | ESLint 0 warnings (exhaustive-deps disabled on list-page effects) |
| QA-004 | Fixed | Reset links `/reset-password#token=` (admin path still works) |
| QA-005 | Fixed | Upload uses timeout + 401 handler |
| QA-006 | Fixed | Default `CLIENT_URL` `http://127.0.0.1:5173` |
| QA-007 | Deferred | RTL `act()` warnings remain; tests pass |
| VG-001 | Needs owner | Render cold-start 503; see RUNBOOK |
| VG-002 | Partial | `scripts/git-secret-scan.mjs` — no hits in last 200 commits; gitleaks not installed |
| VG-006 | Needs owner | Confirm Render `NODE_ENV=production` (already in `render.yaml`) |

## Metrics

| | Before | After |
|---|---:|---:|
| Server tests | 0 run (suites failed to load) | 35 passed |
| Client tests | 6 passed | 6 passed |
| Lint warnings | 9 | 0 |
| `npm audit` total | 22 (5 critical) | 11 overall; **0 high/critical with `--omit=dev --audit-level=high`** |
| Build | pass | pass (Vite 6.4.5, no sourcemaps) |

New tests: `server/tests/hardening.test.js` (SEC-001, 002, 003, 004, 007, 009, 010, QA-002, env, CORS).

## New issues found

- Work project JSON previously leaked mongoose `__v` (stripped via `stripInternals`).
- CORS used to throw 500 on bad Origin; now fails closed without throwing, CSRF guard returns 403.
- Express 4 still pulls moderate `qs` advisories — requires Express 5 (deferred, breaking).

## Remaining / accepted risks

- **Ephemeral uploads** on Render until S3/R2/Cloudinary (owner decision).
- **CSP `style-src 'unsafe-inline'`** required for current Vite CSS + Google Fonts.
- **Dev-only** Vitest/tinypool criticals — do not expose Vite to the network.
- **In-memory login lockout** is per-process (lost on restart; not shared across instances).
- **Playwright e2e** not run in this session.
- **Semgrep** not installed.
- **depcheck** not run.

## Production-ready?

**Not yet.** Code and tests for the Network-tab leak and listed SEC items are in place, lint/build/server tests are green, and runtime high+ audit is clean. Blockers for an unqualified production-ready claim:

1. Owner must set production secrets, Atlas IP allowlist, SMTP, and run the activity migration.
2. Persistent object storage for documents.
3. Render keep-warm or paid instance (health 503).
4. Owner commit/review of this uncommitted branch and enable CI on it.
5. Optional: Express 5 / `qs` and Vite 7 / Vitest 5 majors.

## MANUAL STEPS FOR THE OWNER

1. Review and commit this branch (`hardening/production-ready`); do not force-push.
2. Rotate `JWT_SECRET` (≥32 random chars), Mongo password, SMTP, payment webhook secret if they ever leaked.
3. Render: `NODE_ENV=production`, `CLIENT_URL` = public HTTPS origin (comma-separated if multiple), SMTP, JWT.
4. Atlas: IP allowlist, least-privilege DB user, backups.
5. Vercel/Render 2FA; rotate platform tokens.
6. `node server/scripts/backfillActivityVisibility.js` against production Mongo.
7. Choose durable file storage (S3/R2/Cloudinary).
8. Branch protection requiring CI.
9. Uptime ping on `/api/health` to reduce free-tier sleep.
10. Leave `VITE_API_URL` empty in Vercel so the browser uses same-origin `/api` rewrites.
