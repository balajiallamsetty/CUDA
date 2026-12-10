# Operations & Recovery Runbook

## Local development

1. Copy `.env.example` to `server/.env`.
2. Set `JWT_SECRET` (32+ random characters), `MONGODB_URI`, `CLIENT_URL=http://127.0.0.1:5173`.
3. `npm ci` then `npm run server` and `npm run client` (two terminals). Keep Vite on `127.0.0.1` on Windows to avoid IPv6 cookie mismatches.

## Render API cold start and email delivery

- Free Render instances sleep after inactivity; `/api/health` may return 503 during cold boot. Use an uptime monitor ping or upgrade to a paid Render instance if constant availability is needed.
- **Email delivery on Render free tier:** Render blocks outbound SMTP ports 25, 465, and 587 on free web services. Configure `EMAIL_PROVIDER=resend` (with `RESEND_API_KEY`) or `EMAIL_PROVIDER=brevo` (with `BREVO_API_KEY`) and `EMAIL_FROM` to send verification and password-reset emails over HTTPS port 443. Paid Render instances also support `SMTP_HOST`/`SMTP_PORT`.

## Activity visibility migration

```bash
node server/scripts/backfillActivityVisibility.js
```

Idempotent. Defaults missing `visibility` to `INTERNAL`; promotes `PROJECT_CREATED` and `MILESTONE_UPDATED` to `CLIENT`.

## File storage

Local disk on Render is ephemeral. `storageService` is swap-ready for S3/R2 object storage before relying on persistent uploads in production.

## Backup and recovery

- **Primary datastore:** MongoDB Atlas daily continuous backups / snapshots (retain 7–30 days; take a manual snapshot before schema migrations).
- **Restore drill:** Restore Atlas snapshot to a **new** database, point staging `MONGODB_URI` to it, verify `/api/ready` and admin reads, then promote.
- **Short-lived tokens:** Password-reset and email-verification tokens are hashed and short-lived (1h / 24h); after a restore, users simply request a fresh link.

## Rotate secrets & incident response

1. Disable compromised accounts (`isActive: false` — sessions are immediately rejected via `credentialsChangedAt`).
2. Review `/api/admin/audit-logs`.
3. Rotate `JWT_SECRET` (32+ chars) in Render to invalidate all active JWT cookies immediately.
4. Rotate `MONGODB_URI` password, `RESEND_API_KEY`/`BREVO_API_KEY`/`SMTP_PASS`, and `PAYMENT_WEBHOOK_SECRET` if exposed.
5. If git history ever contained a secret, rotate immediately and seek owner authorization before rewriting history.

## Login backoff and CI gates

- Failed logins apply progressive in-process backoff per email plus IP `authLimiter`. Multi-instance production should move backoff state to Redis or MongoDB.
- CI runs `lint`, Jest/Vitest, `build`, `check-security-headers.mjs`, `git-secret-scan.mjs`, Gitleaks (`fetch-depth: 0`), Semgrep (`p/owasp-top-ten`), `npm audit --omit=dev --audit-level=high`, and Playwright E2E across Chromium, Firefox, WebKit, and mobile viewports without `continue-on-error`.
