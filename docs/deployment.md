# Deployment

## Environments

| Env | Purpose | Notes |
|-----|---------|-------|
| `development` | Local machine | Reset URLs logged if SMTP unset |
| `test` | Jest / CI | In-memory MongoDB; no real SMTP |
| `staging` | Pre-prod | Same artifacts as production; staging secrets + DB only |
| `production` | Live | Strong `JWT_SECRET` (32+), `MONGODB_URI`, `CLIENT_URL`; HTTPS email API (`RESEND_API_KEY` or `BREVO_API_KEY`) or non-blocked SMTP required for verification & password-reset delivery |

Never point a laptop at the production database.

## Required production env

See [`environment.md`](environment.md) and [`.env.example`](../.env.example).

## Build & run

```bash
npm ci
npm run lint
npm run build
npm test
NODE_ENV=production npm start
```

## Vercel (SPA) + Render (API)

Current shape: **same-origin `/api`**.

1. **Vercel** — `installCommand` `npm ci`, `buildCommand` `npm run build`, `outputDirectory` `client/dist`. [`vercel.json`](../vercel.json) rewrites `/api/:path*` to `https://cuda-v8ms.onrender.com/api/:path*` and SPA fallback to `index.html`. **Leave `VITE_API_URL` empty** so `fetch('/api/...')` stays on the Vercel origin.
2. **Render Web Service** — root of the monorepo (never `server/`). Build `npm ci && npm run build`, start `npm start`, Node 20. Set `CLIENT_URL` to the Vercel origin. Health: `GET /api/health`. Readiness: `GET /api/ready` (needs Atlas).
3. **Atlas** — production `MONGODB_URI`. Owner-only.

Free Render dynos **sleep** and **block outbound SMTP ports (25, 465, 587)**. Use an HTTPS transactional email API (`EMAIL_PROVIDER=resend` + `RESEND_API_KEY` or `EMAIL_PROVIDER=brevo` + `BREVO_API_KEY`) on port 443 for production email verification and password reset, or upgrade Render if raw SMTP is required. `/api/health` may 503 until boot and reports `service: "cuda-api"` with safe release metadata (`version`, short `commit`, `buildTimestamp`, `environment`). See [RUNBOOK](security/RUNBOOK.md).

Split origins (static site + API host) would need a non-empty `VITE_API_URL` and cookie `SameSite=None`. That is **not** the current Vercel rewrite.

## Cookies & HTTPS

Code in `getAuthCookieOptions`: HttpOnly, `sameSite: 'lax'`, `secure` in production. Lax is correct for the rewrite. Serve both over HTTPS.

## Staging gate

1. Same commit to staging secrets.
2. Smoke `/api/health`, `/api/ready`, login, one write.
3. CI does **not** auto-deploy.

## Images

URL-only (no upload/CDN pipeline). Local `UPLOAD_DIR` on Render is ephemeral.
