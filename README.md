# CUDA Solutions

Public site, client dashboard, and staff operations UI for **CUDA Solutions**, plus an Express REST API. Package names still use `@vignak/shared` and the auth cookie is `vignak_token` — those identifiers are historical, not a second product.

**Node `>=20`**, **npm `>=10`**. npm workspaces: `client`, `server`, `shared`.

## Technology stack

| Layer | Technology |
|-------|------------|
| Frontend | React 19, Vite 6, Tailwind 3, CSS modules, `client/src/styles/tokens.css` |
| Backend | Node.js, Express 4, Mongoose 8 |
| Database | MongoDB Atlas |
| Auth | JWT in HttpOnly cookie `vignak_token`, SameSite=Lax |
| Testing | Jest + Supertest, Vitest + RTL, Playwright (port **5174**) |
| CI | GitHub Actions: lint, test, build, audit, e2e, Gitleaks, Semgrep |

## Repository layout

```
CUDA/
├── client/     # Public site, client dashboard, admin UI
├── server/     # Express REST API
├── shared/     # Enums + permission matrix (`@vignak/shared`)
├── docs/       # Architecture, API, security, UI, scripts
└── tests/e2e/  # Playwright
```

## Local setup

```bash
npm ci
Copy-Item .env.example server/.env
# edit MONGODB_URI, JWT_SECRET (32+ random chars), CLIENT_URL=http://127.0.0.1:5173
# Vite binds 127.0.0.1 — do not use localhost on Windows (IPv6 CORS/cookie mismatch)
```

Start in **two terminals** from the repo root:

```bash
npm run server
```

```bash
npm run client
```

- Client: http://127.0.0.1:5173
- API: http://127.0.0.1:5000 (`/api/health`, `/api/ready`)

Optional: `npm run seed:admin` / `npm run seed:content` — see [docs/SCRIPTS.md](docs/SCRIPTS.md) (dangerous on a shared DB).

Walkthrough: [docs/START.md](docs/START.md).

## Environment

Server variables: [`.env.example`](.env.example) vs [`server/src/config/env.js`](server/src/config/env.js). Full table: [docs/environment.md](docs/environment.md).

Client: **`VITE_API_URL` empty** (same-origin `/api`). Vercel rewrites `/api/*` to Render. Leave the Vite variable unset unless you split origins.

Production **hard-fails** without a 32+ `JWT_SECRET`, `MONGODB_URI`, and `CLIENT_URL`. Without SMTP in production, forgot-password does **not** create tokens.

## Commands

| Command | Description |
|---------|-------------|
| `npm ci` | Install from lockfile |
| `npm run server` | API only |
| `npm run client` | Vite only |
| `npm run dev` | Client + server together |
| `npm run build` | Client production build |
| `npm run lint` | ESLint, `--max-warnings 0` |
| `npm test` | Server Jest + client Vitest |
| `npm run test:e2e` | Playwright on 5174 |
| `npm start` | Production API (`npm start -w server`) |
| `npm run seed:admin` / `seed:content` | Seed helpers (**dangerous**) |
| `npm run db:cleanup-users` | User cleanup (**dangerous**) |

## Documentation

- [Start](docs/START.md)
- [Architecture](docs/architecture.md)
- [API](docs/api.md)
- [Environment](docs/environment.md)
- [Scripts](docs/SCRIPTS.md)
- [UI guide](docs/UI_GUIDE.md)
- [Docs audit](docs/DOCS_AUDIT.md)
- [Development](docs/development.md)
- [Deployment](docs/deployment.md)
- [Changelog](CHANGELOG.md)
- [Security](docs/security.md) · [Runbook](docs/security/RUNBOOK.md)
- [LICENSE](LICENSE) — **Not present.** Owner decision; do not invent a license.

## Phase scope

| Phase | Status |
|-------|--------|
| Public site, leads/contact, auth | Done |
| Admin CRM/CMS, RBAC, talks, SEO | Done |
| Production hardening (security, CI, sweeps) | Done on `hardening/production-ready` |
| UI polish + documentation | This branch (`ui-docs-polish`) |
| Joy Box / new products | **Not started** |
<!-- Production deployment update -->
