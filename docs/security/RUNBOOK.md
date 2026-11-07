# Operations runbook

## Local

1. Copy `.env.example` to `server/.env`.
2. Set `JWT_SECRET` (≥32 random characters), `MONGODB_URI`, `CLIENT_URL=http://127.0.0.1:5173`.
3. `npm install` then `npm run server` and `npm run client` (two terminals). Do not bind Vite to `0.0.0.0`.

## Render API cold start (VG-001)

Free Render dynos sleep. `/api/health` may return 503 until the process boots. Keep-warm with an external uptime ping every 5 minutes, or use a paid instance.

## Activity visibility migration

```bash
node server/scripts/backfillActivityVisibility.js
```

Idempotent. Defaults missing `visibility` to INTERNAL; promotes `PROJECT_CREATED` and `MILESTONE_UPDATED` to CLIENT.

## File storage

Local disk on Render is **ephemeral**. `storageService` is swap-ready; choose S3/R2/Cloudinary before relying on uploads in production.

## Rotate secrets

1. Generate a new `JWT_SECRET` (≥32 chars) in Render. All sessions will expire.
2. Rotate `MONGODB_URI` password, `SMTP_PASS`, `PAYMENT_WEBHOOK_SECRET`.
3. If git history ever contained a secret, rotate it and consider BFG/`git filter-repo` (do not rewrite history without owner approval).

## Login backoff (SEC-013)

Failed logins apply a **progressive delay** keyed by email (in-process memory) plus the existing IP `authLimiter`. Unknown and known emails share the same 401 message. This does **not** hard-lock a victim inbox.

Multi-instance production (more than one Render/API process) must share this state via **Redis or Mongo**; the in-memory map is per process and resets on deploy.

CI runs Gitleaks and Semgrep **without** `continue-on-error`. Findings or a failed Semgrep install fail the job. Checkout uses `fetch-depth: 0`. Action tags are pinned to commit SHAs. Local gates: `scripts/git-secret-scan.mjs` (gitleaks CLI was not installed on the close-out machine), `semgrep --config p/owasp-top-ten`, and `eslint-plugin-security` on the server.

Gitleaks Action on a private repo may require a Gitleaks license; that is an expected CI failure until licensed.

## Incident basics

1. Disable compromised users (`isActive: false`) — sessions die via `credentialsChangedAt`.
2. Check `/api/admin/audit-logs`.
3. Rotate JWT and cookie-clear by changing `JWT_SECRET`.
