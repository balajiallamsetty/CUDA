# CUDA Solutions

Public site, client portal, and staff operations platform for **CUDA Solutions** (*Where Ideas Become Excellence.*).

> Internal workspace package identifiers (`@vignak/shared`, auth cookie `vignak_token`) are preserved for backward compatibility across workspaces and existing sessions.

**Requirements:** Node `>=20`, npm `>=10`.

## Technology stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite 6, Tailwind CSS 3, CSS modules, `client/src/styles/tokens.css` |
| Backend | Node.js, Express 4, Mongoose 8/9 |
| Database | MongoDB Atlas |
| Auth | JWT in HttpOnly cookie `vignak_token` (`SameSite=Lax`, `Secure` in production) |
| Testing | Jest + Supertest + `mongodb-memory-server`, Vitest + Testing Library, Playwright |
| Hosting | Vercel (SPA + `/api/*` rewrite) and Render (Express API) |

## Repository layout

```text
CUDA/
├── client/     # React + Vite SPA (marketing site, customer dashboard, admin shell)
├── server/     # Express REST API and Mongoose models/services
├── shared/     # Shared enums, workflow templates, and RBAC matrix (@vignak/shared)
├── scripts/    # Crawler generation, 404 fallback, security header & secret checks
├── docs/       # Architecture, API, environment, deployment, security, testing, UI guide
└── tests/e2e/  # Playwright cross-browser, responsive, security, and a11y suite
```

## Quick start

```bash
npm ci
Copy-Item .env.example server/.env
# Configure MONGODB_URI, JWT_SECRET (32+ random chars), and CLIENT_URL=http://127.0.0.1:5173
```

Start API and frontend in two terminals from the repository root:

```bash
npm run server
npm run client
```

- Frontend: `http://127.0.0.1:5173`
- API health & readiness: `http://127.0.0.1:5000/api/health`, `http://127.0.0.1:5000/api/ready`

## Commands

| Command | Description |
|---|---|
| `npm ci` | Install exact dependencies from `package-lock.json` |
| `npm run dev` | Run client and server concurrently |
| `npm run build` | Generate `robots.txt`/`sitemap.xml`, build `client/dist`, generate `404.html` |
| `npm run lint` | ESLint across client and server (`--max-warnings 0`) |
| `npm test` | Run server Jest tests and client Vitest tests |
| `npm run test:e2e` | Run Playwright E2E suite on `127.0.0.1:5174` |
| `npm start` | Start production Express server |
| `npm run seed:admin` | Create initial `SUPER_ADMIN` (explicit CLI only; guarded in production) |
| `npm run db:cleanup-users` | Maintenance user cleanup (`DB_CLEANUP_DRY_RUN=true` first) |

## Documentation

- [Architecture](docs/architecture.md)
- [API Reference](docs/api.md)
- [Environment Variables](docs/environment.md)
- [Deployment](docs/deployment.md)
- [Security](docs/security.md) · [Operations & Recovery Runbook](docs/security/RUNBOOK.md)
- [Testing](docs/testing.md)
- [UI Guide](docs/UI_GUIDE.md)
- [Scripts Reference](docs/SCRIPTS.md)
- [Changelog](CHANGELOG.md)
