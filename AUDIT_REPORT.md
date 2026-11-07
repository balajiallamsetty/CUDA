# Software Audit Report

**Project:** Vignak / CUDA Solutions (npm workspaces modular monolith)  
**Repository path:** `c:\Users\balaj\OneDrive\Desktop\CUDA`  
**Branch / commit:** `main` / `5a5ac195adcbc26479772cad2924c71a122cb379`  
**Audit date:** 2026-11-07 (Asia/Kolkata)  
**Mode:** Read-only (Phase 0–5). No application code was changed. Fixes wait for an explicit `approved` reply.  
**Overall risk rating:** **High**  
**Production readiness:** **Not production-ready** (prototype/beta product with confirmed confidentiality and verification failures)

---

## 1. Executive summary

This repository is a **React 19 + Vite SPA** and **Express 4 + MongoDB** API for a public marketing site, student/client dashboard, and staff CRM/CMS. Authentication uses a JWT in an **HttpOnly** cookie (`vignak_token`). No third-party API keys were found in the client bundle.

**Counts (this pass, after de-duplication):**

| Class | Count |
|---|---:|
| Confirmed vulnerabilities | 8 |
| Confirmed functional/quality defects | 7 |
| Potential vulnerabilities / weaknesses | 6 |
| Unresolved verification gaps | 8 |

**Top 5 most urgent issues**

1. **SEC-001 (High)** — Client project bundle returns **all Activity rows**, including titles of **INTERNAL** staff tasks, while tasks/messages/documents are filtered. Visible in DevTools → Network on `GET /api/auth/me/work-projects/:id`.
2. **QA-001 (High, quality)** — `npm test` **fails**: Jest cannot resolve `@vignak/shared`. Existing IDOR/security tests did **not** execute in this environment.
3. **SEC-006 (High, supply chain)** — `npm audit`: **22** issues including **5 critical** (notably `proxy-addr` with `trust proxy` enabled, plus several **dev** toolchain CVEs).
4. **SEC-003 (Medium)** — Admin dashboard stats expose **global** overdue milestones/tasks and **all payment totals** to any staff role with `DASHBOARD_READ` (including `CONTENT_MANAGER`).
5. **SEC-002 (Medium)** — Admin work-project documents include filesystem `storageKey` in JSON.

**Highest-priority next steps (do not implement until approved):** filter client activity; DTO-strip `storageKey`; scope dashboard stats; fix Jest `moduleNameMapper`; `npm audit fix` for runtime packages (`express`/`proxy-addr`, `body-parser`, `multer`, `nodemailer`).

---

## 2. Architecture overview

**Style:** Modular monolith. Workspaces: `client/`, `server/`, `shared/`.

```
Browser SPA (Vite / Vercel)
  └─ same-origin /api  (dev: Vite proxy → 127.0.0.1:5000)
       └─ Vercel rewrite → https://cuda-v8ms.onrender.com  [OBSERVED: vercel.json]
            └─ Express createApp()
                 ├─ helmet, CORS(CLIENT_URL), cookie-parser, rate limit
                 ├─ public: health, ready, leads, contact, catalog, talks, payment webhook
                 ├─ /api/auth/*  cookie JWT
                 ├─ /api/admin/* authenticate + requireStaff + permission
                 └─ MongoDB via Mongoose
```

**Users / roles** (`shared/roles.js`): `SUPER_ADMIN`, `ADMIN`, `STAFF`, `CONTENT_MANAGER`, `SALES`, `USER`.

**Session:** JWT signed with `JWT_SECRET`, cookie `vignak_token`, httpOnly, `secure` + `sameSite: 'none'` in production (`server/src/middleware/auth.js` 9–16). JWT is **not** returned in login JSON (`server/src/controllers/authController.js` 20–27).

**Environment variable names (values not copied):**  
Server (`server/src/config/env.js`): `NODE_ENV`, `JWT_SECRET`, `MONGODB_URI`, `CLIENT_URL`, `PORT`, `JWT_EXPIRES_IN`, `UPLOAD_DIR`, `PAYMENT_PROVIDER`, `PAYMENT_WEBHOOK_SECRET`, `SMTP_*`.  
Ops/scripts (`.env.example`): `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_INITIAL_PASSWORD`, `ADMIN_NAME`, `ADMIN_RESET_PASSWORD`, `DB_CLEANUP_*`.  
Client: `VITE_API_URL` only (public).

**Trust boundaries:** Browser (untrusted) → static host → API → MongoDB/SMTP/local disk. Staff UI is not a security boundary; `/api/admin` is.

---

## 3. Checklist scorecard

| # | Item | Result | One-line evidence |
|---|---|---|---|
| 1 | hide-api-key | **PASS** | No `NEXT_PUBLIC_`/`REACT_APP_`; client only `VITE_API_URL`; production `client/dist` grep found no `mongodb+srv` / `JWT_SECRET` / `sk_live`. |
| 2 | check-env-variables | **FAIL** | `.env` ignored in root `.gitignore` 5–8; `client/.gitignore` has no `.env`; prod JWT hard-fail (`env.js` 15–18); **non-prod hardcoded JWT fallback** `env.js` 25–33; `.env.example` 38 contains a real-looking `ADMIN_EMAIL`. |
| 3 | protect-admin-roles | **PASS** | `/api/admin` uses `authenticate, requireStaff` (`adminRoutes.js` 33); per-route `authorizePermission`; register forces `ROLES.USER` (`authService.js` 44); `assertCanManageRole` (`userService.js` 8–17). |
| 4 | add-authentication | **PASS** | Protected `/api/auth/me*` and `/api/admin*` require JWT cookie; session invalidated on password change (`auth.js` 40–45). No refresh tokens. No CSRF tokens (see SEC-004). |
| 5 | check-user-access | **FAIL** | Customer tasks/messages/docs filtered; **activity is not** (`workProjectService.js` 173–182). Dashboard overdue/payments unscoped (`dashboardService.js` 67–88). IDOR tests exist but **did not run** (QA-001). |
| 6 | sanitize-forms | **PASS*** | `express-validator` + `assertScalar` NoSQL guard (`safeQuery.js` 4–10). Upload allowlist is **MIME-only** (`upload.js` 4–21) — see SEC-009. |
| 7 | protect-against-xss | **PASS** | No `dangerouslySetInnerHTML` / `innerHTML` / `eval` in `client/src`. API CSP only when `env.isProd` (`app.js` 28–42). SPA `index.html` has no CSP. |
| 8 | add-rate-limits | **PASS*** | Global 300/15m; auth 15/15m; reset 8/60m; forms 20/15m (`rateLimiters.js`). No per-account lockout (SEC-013). |
| 9 | secure-api-endpoints | **FAIL** | Over-fetch on client project + admin documents; dashboard over-disclosure; webhook HMAC uses `JSON.stringify` of parsed body (SEC-007). |
| 10 | check-cors-settings | **PASS** | `origin: env.clientUrl`, `credentials: true` (`app.js` 45–49). Not a wildcard. Mis-set `CLIENT_URL` would break or widen CORS. |
| 11 | add-security-headers | **FAIL** | API Helmet (frameguard deny, referrerPolicy, prod CSP). SPA has **no** CSP/HSTS/Permissions-Policy in `client/index.html`. Cookie flags: httpOnly yes; Secure only if `isProd`. |
| 12 | turn-off-debug-mode | **PASS*** | Swagger `/api/docs` if `!env.isProd` (`app.js` 60–62). Vite production sourcemaps not enabled. Relies on correct `NODE_ENV`. |
| 13 | update-dependencies | **FAIL** | `npm audit` exit 1: 22 vulns (5 critical, 7 high, 4 moderate, 6 low). See §8. |
| 14 | remove-unused-packages | **Unverified** | `depcheck` not installed; not run. `@eslint/js` listed under **server dependencies** (`server/package.json` 17). |
| 15 | check-exposed-files | **PASS*** | No committed `.env` via `git ls-files`; uploads not `express.static`; no `.map` in this build listing. `vercel.json` publishes Render hostname (not a secret). Live `/api/health` returned **503** (VG-001). |
| 16 | secure-database | **PASS*** | Mongoose models; query operators rejected (`safeQuery.js`). Atlas network ACL / DB user least privilege **not inspectable** here. |
| 17 | hash-passwords | **PASS** | `bcrypt.hash(..., 12)` (`User.js` 57–59); reset/verify tokens stored as SHA-256 (`authService.js` 131–132, `emailVerificationService.js` 15). |
| 18 | check-git-for-secrets | **Unverified** | gitleaks/trufflehog **not installed**. No `.env` in `git ls-files`. Full `git log -p` pattern scan was not completed (PowerShell quoting failure). |
| 19 | run-security-audit | **FAIL** | Manual OWASP review done. Semgrep **not installed**. Jest security suite **failed to load**. |
| 20 | make-no-mistakes | **PASS** | Findings below were re-checked against source. Live Network capture of an authenticated session was **not** obtained (API 503). |

\*PASS with documented residual risk.

**OWASP editions used:** OWASP Top 10:2021; OWASP API Security Top 10:2023. (Authoritative pages were not re-fetched in this pass; identifiers below match those editions.)

---

## 4. Detailed findings

### SEC-001 — Client activity API leaks internal staff task titles

| | |
|---|---|
| **Severity** | High |
| **Category** | OWASP A01:2021 Broken Access Control; API3:2023 Broken Object Property Level Authorization; CWE-200 |
| **Location** | `server/src/services/workProjectService.js:169-182` (read), `:355-360` (write); UI `client/src/pages/dashboard/MyProjectDetailPage.jsx:190-197` |
| **Evidence** | Tasks query uses `visibility: TASK_VISIBILITY.CLIENT` (line 173). Activity query is `Activity.find({ workProject: id })` with **no** visibility field (line 182). `upsertTask` always writes `message: \`Task “${task.title}” updated\`` before the client-visibility notification check (355–361). |
| **Impact** | Any authenticated **client** who can open their project sees staff-only task names (and “Internal note added”) in Network JSON and the Activity tab. |
| **Exploit scenario** | Staff creates INTERNAL task titled e.g. “Escalate unpaid invoice / legal”. Client opens `/dashboard/projects/:id`, inspects `GET /api/auth/me/work-projects/:id` → `data.activity[].message`. |
| **Recommended fix** | Store `visibility` on Activity (or omit INTERNAL events from client DTO). Example: `Activity.find({ workProject: id, visibility: { $ne: 'INTERNAL' } })` **and** do not put internal task titles in client-visible messages. |
| **Effort** | Small (hours) |

### SEC-002 — Admin document JSON includes `storageKey`

| | |
|---|---|
| **Severity** | Medium |
| **Category** | API3:2023 BOPLA; CWE-200 |
| **Location** | `server/src/services/workProjectService.js:230-235` vs client path `:174-176` |
| **Evidence** | Client download DTO uses `.select('-storageKey')`. Admin bundle `Document.find(...).lean()` returns full documents including `storageKey` (`Document.js:10`). |
| **Impact** | Staff browsers/Network tab and any XSS in admin UI learn on-disk paths. Combined with a future path bug this aids file disclosure. Not a public unauthenticated leak. |
| **Exploit scenario** | Authenticated staff opens a work project; DevTools shows `"storageKey":"docs/…filename"`. |
| **Recommended fix** | `.select('-storageKey')` on admin list too; download stays server-side via `getDocumentForDownload`. |
| **Effort** | Trivial |

### SEC-003 — Dashboard stats ignore payment permission and project scope

| | |
|---|---|
| **Severity** | Medium |
| **Category** | API1:2023 BOLA / A01 Broken Access Control; CWE-863 |
| **Location** | `server/src/services/dashboardService.js:67-88`; route `adminRoutes.js:36` (`DASHBOARD_READ` only) |
| **Evidence** | STAFF filters leads/requests/projects (17–21) but `Milestone.countDocuments` / `Task.countDocuments` (67–74) and `Payment.aggregate` (84–88) have **no** role/permission filter. `CONTENT_MANAGER` has `DASHBOARD_READ` (`shared/permissions.js` 119–130) but not `PAYMENTS_READ`. |
| **Impact** | Content managers (and other dashboard readers) see org-wide overdue counts and **payment amounts**. |
| **Recommended fix** | Gate `paymentsTotals` on `PAYMENTS_READ`; scope milestone/task counts through the same `projectFilter` IDs. |
| **Effort** | Small |

### SEC-004 — Production cookies `SameSite=None` without CSRF tokens

| | |
|---|---|
| **Severity** | Medium (potential) |
| **Category** | A01 CSRF; CWE-352 |
| **Location** | `server/src/middleware/auth.js:12-13` |
| **Evidence** | Production `sameSite: 'none'` + `credentials: true` CORS. JSON + preflight reduces classic CSRF; `express.urlencoded` is enabled (`app.js:52`), so urlencoded POSTs to mutating routes are a residual risk. **Not exploited in this audit.** |
| **Recommended fix** | Double-submit or `Origin`/`Referer` allowlist on mutating `/api/auth` and `/api/admin` routes; keep `SameSite=None` only if Vercel and Render stay on different sites. |
| **Effort** | Medium |

### SEC-005 — Insecure JWT fallback when not production

| | |
|---|---|
| **Severity** | Medium (config) |
| **Category** | A02:2021 Cryptographic Failures; CWE-798 |
| **Location** | `server/src/config/env.js:25-33` |
| **Evidence** | If `JWT_SECRET` is empty and `NODE_ENV !== 'production'` and not test, a **fixed** development secret is used (value not repeated here). Production throws if secret missing or `< 32` chars. |
| **Impact** | Any mis-deployed staging with `NODE_ENV=development` forges sessions. |
| **Recommended fix** | Fail closed whenever secret is missing, including development. |
| **Effort** | Trivial |

### SEC-006 — Vulnerable runtime and toolchain dependencies

| | |
|---|---|
| **Severity** | High (aggregate); individual exploitability varies |
| **Category** | A06:2021 Vulnerable Components |
| **Location** | `npm audit` at repo root, 2026-11-07, exit code 1 |
| **Evidence** | See §8. Production-relevant: `proxy-addr` (critical, IP spoofing; app sets `trust proxy` in `app.js:23`), `body-parser` DoS, `multer` DoS, `nodemailer` DoS/address parsing, `qs`, `morgan`. Dev: `vitest`/`tinypool`/`shell-quote`/`concurrently`/`vite`. |
| **Recommended fix** | `npm audit fix` for non-breaking runtime bumps; upgrade Vite/Vitest on a branch; do **not** force-downgrade Jest to 25. |
| **Effort** | Medium |

### SEC-007 — Payment webhook HMAC not bound to original bytes

| | |
|---|---|
| **Severity** | Medium |
| **Category** | A08 Software Integrity; CWE-347 |
| **Location** | `server/src/app.js:51` then `paymentRoutes.js:8-18`; `ecosystemController.js:159-166`; `paymentService.js:117-123` |
| **Evidence** | Global `express.json()` consumes the body first. Route tries `req.rawBody` then `JSON.stringify(req.body)`. Canonical JSON may not match provider signatures. When provider unset, endpoint returns 503 (`paymentService.js:110-111`). |
| **Impact** | Webhooks will fail when enabled; worse, HMAC over re-serialized JSON is not a substitute for raw-body verification. |
| **Recommended fix** | `express.raw({ type: 'application/json' })` **only** on `/api/payments/webhook/:provider` **before** JSON parser, or `verify` on a dedicated parser mounted first. |
| **Effort** | Small |

### SEC-008 — Password-reset and email-verify tokens in URLs

| | |
|---|---|
| **Severity** | Medium |
| **Category** | CWE-598 |
| **Location** | `authService.js:170`; `emailVerificationService.js:22`; `ResetPasswordPage.jsx:14`; `ProfilePage` query `verify` |
| **Evidence** | Raw tokens placed in query strings (`?token=`, `?verify=`). Appear in browser history, Referer, and DevTools. Server stores hashes only. |
| **Recommended fix** | Fragment (`#token=`) or one-time POST landing page; `Referrer-Policy: no-referrer` on those routes. |
| **Effort** | Small |

### SEC-009 — Uploads trust client `mimetype`

| | |
|---|---|
| **Severity** | Medium |
| **Category** | A04 Insecure Design; CWE-434 |
| **Location** | `server/src/middleware/upload.js:4-21` |
| **Evidence** | `fileFilter` uses `file.mimetype` only; 10MB memory storage. Filename sanitized in `storageService.js:26-28`; path traversal guarded `:41-44`. |
| **Recommended fix** | Magic-byte check (e.g. `file-type`); store outside web root (already not statically served). |
| **Effort** | Small |

### SEC-010 — Email verification not bound to session user

| | |
|---|---|
| **Severity** | Low |
| **Category** | CWE-345 |
| **Location** | `authRoutes.js:80-86`; `emailVerificationService.js:46-73` |
| **Evidence** | Route requires `authenticate` but `confirmEmailVerification` looks up token only; does not compare `req.user._id` to `record.user`. |
| **Impact** | Holder of a stolen verify link plus **any** login can mark the **token owner** verified. |
| **Recommended fix** | Require `String(record.user) === String(req.user._id)`. |
| **Effort** | Trivial |

### SEC-011 — SPA missing security headers

| | |
|---|---|
| **Severity** | Medium |
| **Category** | A05 Security Misconfiguration |
| **Location** | `client/index.html` (no CSP/HSTS meta); Helmet only on API (`app.js:24-43`) |
| **Evidence** | Production static site is Vercel (`vercel.json`). API CSP does not cover `cudasolutions.org` HTML. |
| **Recommended fix** | Vercel/security headers for CSP, HSTS, `X-Content-Type-Options`, `Permissions-Policy`. |
| **Effort** | Small |

### SEC-013 — No account lockout beyond IP rate limit

| | |
|---|---|
| **Severity** | Low |
| **Category** | A07 Identification Failures |
| **Location** | `rateLimiters.js:19-24`; `auth.js` trust proxy |
| **Evidence** | 15 logins / 15 minutes / IP. Combined with SEC-006 `proxy-addr`, rate-limit identity may be spoofable. |
| **Recommended fix** | Progressive delay / lockout by email after N failures; keep generic login errors (already generic at `authService.js:76`). |
| **Effort** | Medium |

### SEC-014 — `vite.config.js` `server.fs.allow` parent directory (dev)

| | |
|---|---|
| **Severity** | Low (dev-only unless Vite is exposed) |
| **Category** | CWE-22; GHSA-rq7h-c2jc-7f22 (Vite ≤6.4.3 also in audit) |
| **Location** | `client/vite.config.js:40-41` |
| **Evidence** | `fs.allow` includes repo root so `@vignak/shared` resolves. Vite is bound to `127.0.0.1:5173`. |
| **Recommended fix** | Keep host loopback; upgrade Vite; avoid exposing `--host 0.0.0.0`. |
| **Effort** | Small |

---

## 5. Network tab leak report (Phase 2)

**Live capture status:** `GET https://cuda-v8ms.onrender.com/api/health` returned **HTTP 503** (tool fetch). Authenticated DevTools capture against production was **not** performed. Analysis is from the **client API map** + **server serializers**.

### How the browser talks to the API

All first-party calls go through `client/src/services/api.js`: `fetch(API_BASE + path, { credentials: 'include' })`. `API_BASE = import.meta.env.VITE_API_URL || ''` (line 1). Intended production: empty base + Vercel rewrite so the browser shows **same-origin** `/api/...` (not the Render host). `client/.env.example` documents this.

**No client-side third-party secret calls** were found (no Stripe.js keys, no Mongo URI). Google Fonts CSS is loaded from `client/src/styles/global.css`.

### Requests the SPA makes (inventory)

Public: `POST /api/leads`, `POST /api/contact`, `GET /api/projects`, `GET /api/projects/:slug`, `GET /api/talks`, `GET /api/talks/:slug`, `POST /api/talks/:id/register`, `GET /api/services`, `GET /api/catalog/services`, `GET /api/health`.

Auth (cookie): register/login/logout, `/api/auth/me`, profile, leads, overview, service-requests, work-projects (+ messages), notifications, documents download, quotations, payments, deliverables, verify-email, forgot/reset/change password.

Admin (cookie + staff): `/api/admin/*` as listed in `api.js` 178–498 (users, leads, inquiries, CMS, work projects, documents **multipart**, quotations, payments, settings, audit logs).

### What DevTools will show (classified)

| Traffic | Exposed in Network | Who can see | Severity | Kind |
|---|---|---|---|---|
| Login/register JSON | `toSafeObject()` user (email, phone, role, institution, …). **No** `passwordHash`, **no** JWT string | The logged-in user | Info | Authorized PII |
| `Set-Cookie: vignak_token=` | JWT **is** visible in response headers (HttpOnly blocks JS, not DevTools) | Browser owner | Info | Inherent to cookies |
| `GET /api/auth/me/work-projects/:id` | Full `activity[]` including **internal task titles**; client-visible tasks/docs/messages only | Project client | **High** | **Over-fetch / IDOR-by-property** — **SEC-001** |
| Same URL `documents[]` | No `storageKey` (stripped) | Client | OK | Minimum fields |
| `GET /api/admin/work-projects/:id` | Documents **with** `storageKey`; client phone; full `serviceRequest` populate | Staff | Medium | **SEC-002** |
| `GET /api/admin/users` | All users’ `toSafeObject()` | `USERS_READ` (Admin+) | Info | Authorized for role |
| `GET /api/admin/dashboard/stats` | Global payment totals, overdue counts | Any `DASHBOARD_READ` | Medium | **SEC-003** |
| `GET /api/admin/audit-logs` | IP, userAgent, metadata | `AUDIT_READ` | Info | Staff |
| Reset/verify URLs | Raw token query string | Anyone with the link / history | Medium | **SEC-008** |
| `VITE_API_URL` / Render host | Hostname in `vercel.json` | Anyone with the repo | Info | Not a secret |

**Honest limit:** Anything required to render the dashboard (project title, client-visible files, the user’s own email) **cannot** be hidden from DevTools. The defect is returning **staff-internal** strings in a **client** endpoint.

**Fix design (do not implement until approved)**

1. Add `visibility` (or `clientVisible`) on `Activity`; write INTERNAL events only for staff; client query `{ clientVisible: true }` / `{ visibility: 'CLIENT' }`.
2. Never interpolate INTERNAL `task.title` into a client-visible activity message.
3. Admin document DTO: `{ id, title, category, originalName, mimeType, size, clientVisible, createdAt }` — no `storageKey`.
4. Dashboard: split payment stats behind `PAYMENTS_READ`; scope operational counts.
5. Rotate secrets **only if** they ever appeared in a client bundle or git history (none confirmed this pass).

---

## 6. Bug list (non-security / quality)

| ID | Severity | Location | Evidence | Impact |
|---|---|---|---|---|
| **QA-001** | High | `server/jest.config.js`; tests import `@vignak/shared` | `npm test` (root): 4/4 server suites fail `Cannot find module '@vignak/shared'`. Client Vitest: **6/6 pass**. | Security/IDOR tests never ran here. |
| **QA-002** | Medium | `validators/index.js:55-59` vs `authService.js:23-25` | Register validator min password **8**; service requires **12**. | Confusing 400s; policy drift. |
| **QA-003** | Low | 8 client `useEffect` missing `load`; `adminInquiryService.js:5` unused import | `npm run lint`: 0 errors, 9 warnings. | Noise, stale closures. |
| **QA-004** | Medium | `authService.js:170` | Reset link is `${clientUrl}/admin/reset-password?token=` | Student users land on admin reset UI. |
| **QA-005** | Low | `api.js:235-244` | Upload `fetch` skips shared 401 handler and timeout. | Admin session expiry UX gap. |
| **QA-006** | Medium | `env.js:35` vs `vite.config.js:43` | Default `CLIENT_URL` `http://localhost:5173`; Vite binds `127.0.0.1`. | CORS/cookie mismatch on some Windows setups. |
| **QA-007** | Info | Vitest RTL | `act(...)` warnings on AuthProvider. | Tests still passed. |

**Also observed:** `createLead` spreads `payload` (`leadService.js:4-6`) but the controller allowlists fields first (`leadController.js:7-42`) — latent mass-assignment if the service is reused.

**Build:** `npm run build` **succeeded** (Vite 6.4.3, `client/dist` written). No production sourcemap files listed in the build output.

---

## 7. Secrets that must be rotated immediately

**None confirmed leaked into git or the client bundle in this pass.**

Rotate **if** any of the following is true in your operators’ knowledge (this audit could not prove them):

| Secret | When to rotate | Notes |
|---|---|---|
| `JWT_SECRET` | If staging ever ran with the hardcoded **development fallback**, or the secret was pasted into a ticket/chat | Prod code path rejects short/missing secrets. |
| `MONGODB_URI` | If it ever appeared in a commit, screenshot, or client Network tab | Not found in tracked source (placeholders only in `.env.example`). |
| `SMTP_PASS`, `PAYMENT_WEBHOOK_SECRET` | If logged or committed | Not found in client. |
| Render/Vercel tokens | If in git history | Not scanned with gitleaks. |

`.env.example` line 38 `ADMIN_EMAIL=cudasolutionstech@gmail.com` is an **operational mailbox**, also in `client/src/constants/site.js:18`. Treat as public contact, not a password.

**Do not** treat the Render hostname in `vercel.json` as a credential.

---

## 8. Dependency report

**Command:** `npm audit`  
**CWD:** repo root  
**Exit:** 1  
**Summary:** 22 vulnerabilities (6 low, 4 moderate, 7 high, 5 critical); 846 dependency nodes.

| Package | Severity | Advisory | Fix (from audit) | Runtime vs dev |
|---|---|---|---|---|
| `proxy-addr` 1.1.0–2.0.7 | Critical | GHSA-jqcg-44mw-7w3h IPv4-mapped IPv6 trust | `npm audit fix` | **Runtime** (Express) |
| `shell-quote` via `concurrently` | Critical | GHSA-pqg4-j6r4-53mv | audit fix | Dev (`npm run dev`) |
| `tinypool` via `vitest` | Critical | GHSA-5gmw-xhrv-c9v3 / GHSA-85c8-ppgw-ccpr | vitest 5.x (major) | Dev |
| `vitest` / `@vitest/mocker` | Critical/Moderate | GHSA-82fw-gwwq-j7x9, GHSA-qxg6-89mg-rqv8 | vitest 5.1.0 major | Dev |
| `body-parser` &lt;1.20.9 | High | GHSA-27r3-jxmh-p828 compressed-body DoS | audit fix | **Runtime** |
| `brace-expansion` | High | multiple DoS GHSA | audit fix | Transitive |
| `follow-redirects` | High | credential/header issues | audit fix | Transitive |
| `multer` 2.0.0–2.4.0 | High | GHSA-3pph-fpjx-jg34, GHSA-q7qp-rjg7-q26m | audit fix (memory storage reduces disk GHSA) | **Runtime** |
| `nodemailer` ≤10.1.3 | High | multiple parser/DoS GHSA | audit fix | **Runtime** |
| `source-map-js` | High | event-loop DoS | audit fix | Build |
| `vite` ≤6.4.3 | High | several GHSA including fs.allow | audit fix | Dev/build |
| `morgan` | Moderate | GHSA-9f6g-j8ch-79g4 log injection | audit fix | **Runtime** |
| `qs` | Moderate | array-limit / DoS | audit fix | **Runtime** |
| `postcss-selector-parser` | Moderate | CPU exhaustion | audit fix | Build |
| `jest` / `deepmerge` | Low | audit suggests **jest@25** (do not take that major downgrade) | ignore force-fix | Dev |

CI (`.github/workflows/ci.yml:37-39`) runs `npm audit --audit-level=high` and **fails the job** on high+ — consistent with this local FAIL.

---

## 9. Prioritized remediation roadmap

### Fix now (after `approved`)

| Action | Findings | Change |
|---|---|---|
| Filter client activity + stop leaking internal task titles | SEC-001 | Activity visibility + DTO |
| Strip `storageKey` from admin document JSON | SEC-002 | `.select('-storageKey')` |
| Align register password min length to 12 | QA-002 | validators |
| Bind email verify to `req.user` | SEC-010 | one comparison |
| Fail closed if `JWT_SECRET` missing in all environments | SEC-005 | `env.js` |

### This week

| Action | Findings |
|---|---|
| Jest `moduleNameMapper` / workspace resolve for `@vignak/shared`; re-run `npm test` | QA-001 |
| Scope dashboard stats; gate payments | SEC-003 |
| `npm audit fix` runtime (proxy-addr/body-parser/multer/nodemailer/morgan) | SEC-006 |
| Webhook raw-body HMAC | SEC-007 |
| Reset link for students not only `/admin/reset-password` | QA-004 |
| Vercel security headers + token-in-query hardening | SEC-011, SEC-008 |

### Later

| Action | Findings |
|---|---|
| CSRF tokens if split-site cookies remain | SEC-004 |
| Account lockout; magic-byte uploads | SEC-013, SEC-009 |
| Vite/Vitest major upgrades | SEC-006, SEC-014 |
| gitleaks in CI; depcheck | VG-002, item 14 |
| Origin allowlist for CORS as array if multiple frontends | CORS |

**Phase 6 (code changes + commits) starts only after you reply `approved`.**

---

## 10. Items that could not be verified, and why

| ID | Item | Why |
|---|---|---|
| VG-001 | Live Network tab on production | Render `GET /api/health` → **503**. No authenticated browser session was captured. |
| VG-002 | Full git history secret scan | gitleaks/trufflehog absent; a `git log -p` pattern command failed in PowerShell. |
| VG-003 | Server unit/integration/security tests | Jest module resolution failure (QA-001). Tests were **not** treated as passing. |
| VG-004 | Playwright e2e | `npm run test:e2e` **not run** (needs browsers; not required to mutate the repo). |
| VG-005 | MongoDB Atlas IP allowlist / user privileges / encryption at rest | Hosting console not in repo. |
| VG-006 | Whether production `NODE_ENV` is actually `production` | Would need Render dashboard. If not, Swagger (`app.js:60-62`) and JWT fallback become live risks. |
| VG-007 | Unused dependency accuracy | `depcheck` not installed. |
| VG-008 | Semgrep / OWASP ZAP | Tools not installed; active scans against production were out of scope. |

---

## Appendix A — Commands actually executed

| Command | CWD | Exit | Result |
|---|---|---:|---|
| `npm test` | repo root | 1 | Server Jest: 4 suites failed to load (`@vignak/shared`). Client tests not reached. |
| `npm run test -w client` | repo root (via lint/build script chain) | 0 | Vitest 5 files / 6 tests passed |
| `npm run lint` | repo root | 0 | 9 ESLint warnings, 0 errors |
| `npm run build` | repo root | 0 | Vite production build OK |
| `npm audit` | repo root | 1 | 22 vulnerabilities |
| `git rev-parse` / `git ls-files` `.env` | repo root | 0 | Branch `main`, commit `5a5ac19`; no tracked `.env` |
| `node -v` / `npm -v` | repo root | 0 | Node v24.8.0, npm 11.6.2 |
| Fetch `https://cuda-v8ms.onrender.com/api/health` | n/a | 503 | BLOCKED live API |
| gitleaks / trufflehog / semgrep | n/a | n/a | **NOT RUN** (not on PATH) |
| `npm run test:e2e` | n/a | n/a | **NOT RUN** |
| `depcheck` | n/a | n/a | **NOT RUN** |

---

## Appendix B — Verification matrix (selected)

| Finding | Question | Procedure | Expected | Actual | Status |
|---|---|---|---|---|---|
| SEC-001 | Does client bundle omit internal activity? | Code review `getMyWorkProjectBundle` | Filter by visibility | Unfiltered `Activity.find` | **FAIL** (code) |
| SEC-002 | Is storageKey stripped for admin? | Code review line 235 | Omitted | Included | **FAIL** (code) |
| hide-api-key | Secrets in dist? | Grep `client/dist` | None | No mongodb/JWT/sk_live | **PASS** |
| QA-001 | Do security tests pass? | `npm test` | Pass | Cannot load module | **FAIL** |
| SEC-006 | Clean audit? | `npm audit` | 0 high+ | 22 vulns | **FAIL** |
| VG-001 | API live? | GET health | 200 | 503 | **BLOCKED** |
| IDOR tests | Student B blocked from A’s request? | `platform.test.js` | 404 | Suite did not run | **NOT RUN** |

---

## Appendix C — Glossary

- **HttpOnly cookie:** JavaScript cannot read it; DevTools Network still can.
- **BOPLA:** Broken Object Property Level Authorization (API3:2023) — extra fields in an otherwise authorized object.
- **DTO:** Allowlisted response shape.

---

*End of report. Application source was not modified. Reply `approved` to start Phase 6 fixes.*
