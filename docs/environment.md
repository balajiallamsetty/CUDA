# Environment variables

Source of truth for the **server** is [`server/src/config/env.js`](../server/src/config/env.js) plus [`.env.example`](../.env.example). The **client** only reads `import.meta.env.VITE_API_URL` in [`client/src/services/api.js`](../client/src/services/api.js).

Never commit real secrets. Placeholders below are not credentials.

| Name | Required | Placeholder | Purpose | Local | Render (API) | Vercel (SPA) |
|------|----------|-------------|---------|-------|--------------|--------------|
| `NODE_ENV` | Yes in prod | `development` | Mode (`development` / `test` / `production`) | `development` | `production` | build-time only |
| `PORT` | No | `5000` | API listen port | `5000` | set by Render | n/a |
| `MONGODB_URI` | Prod yes | `mongodb+srv://<username>:<password>@<cluster>.mongodb.net/vignak?...` | Atlas connection | required for real data | required | n/a |
| `JWT_SECRET` | Yes (32+) | `change_me_to_a_long_random_secret_at_least_32_chars` | Sign JWT cookie | required | required | n/a |
| `JWT_EXPIRES_IN` | No | `7d` | Token lifetime | optional | optional | n/a |
| `CLIENT_URL` | Prod yes | `http://127.0.0.1:5173` | CORS allowlist + cookie context (comma-separated origins allowed in parser) | Vite origin | SPA origin (`https://…vercel.app` or custom) | n/a on Vercel |
| `EMAIL_PROVIDER`, `BREVO_API_KEY`, `BREVO_FROM_EMAIL`, `BREVO_FROM_NAME`, `RESEND_API_KEY`, `EMAIL_FROM` | Prod for mail on Render free tier | `brevo` / placeholder / verified Gmail / `CUDA Solutions` | Transactional HTTPS email API (port 443) — works on Render free tier where SMTP ports are blocked; `BREVO_FROM_EMAIL` accepts a verified Gmail sender without DNS changes | optional | required (`EMAIL_PROVIDER=brevo`, `BREVO_API_KEY`, `BREVO_FROM_EMAIL`) | n/a |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | Paid SMTP fallback | empty / `587` / empty | SMTP mail delivery (blocked on Render free tier) | optional (dev logs links) | paid tier only | n/a |
| `UPLOAD_DIR` | No | empty | Local private uploads (ephemeral on Render) | optional | optional / unused if object storage later | n/a |
| `PAYMENT_PROVIDER` | No | empty | Payment provider name | empty | when wired | n/a |
| `PAYMENT_WEBHOOK_SECRET` | For webhooks | empty | HMAC for `/api/payments/webhook/:provider` | empty | when wired | n/a |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` / `ADMIN_NAME` | Seed only | `admin@example.com` | `npm run seed:admin` | optional | **do not use in prod seed** | n/a |
| `SEED_CONFIRM` / `ADMIN_RESET_PASSWORD` / `ADMIN_INITIAL_PASSWORD` | Cleanup/seed | empty | Seed/cleanup guards | explicit | never on boot | n/a |
| `DB_CLEANUP_DRY_RUN` / `DB_CLEANUP_CONFIRM` | Cleanup only | `true` / empty | `npm run db:cleanup-users` | explicit | never on boot | n/a |
| `VITE_API_URL` | No | **empty** | Client API prefix. Empty = same-origin `/api` | empty (Vite proxy) | n/a | **leave empty** with `vercel.json` rewrite |

`S3_*` keys in `.env.example` are commented; storage is still local/`storageService` swap-ready. Owner picks a vendor; this file does not.

Loaded from `server/.env` (and repo-root `.env` as a fallback in `env.js`).
