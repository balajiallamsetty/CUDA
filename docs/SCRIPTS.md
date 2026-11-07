# Scripts

Root `package.json` workspaces. Prefer `npm ci` over `npm install` when a lockfile exists.

## Safe / everyday

| Command | What it does |
|---------|----------------|
| `npm ci` | Clean install from lockfile |
| `npm run client` | Vite dev (`127.0.0.1`, default 5173) |
| `npm run server` | Express `--watch` |
| `npm run dev` | Concurrently both |
| `npm run build` | Vite production build → `client/dist` |
| `npm start` | Production API |
| `npm run lint` | Client + server ESLint, 0 warnings |
| `npm test` | Server Jest then client Vitest |
| `npm run test:e2e` | Playwright (port 5174, `reuseExistingServer: false`) |

Playwright audit capture (optional): `RESPONSIVE_AUDIT=1 RESPONSIVE_PHASE=before npx playwright test tests/e2e/responsiveAudit.spec.js --project=chromium`

## Dangerous (explicit, never on boot)

These mutate MongoDB. They are **not** wired to `npm start`.

| Command | Risk | Guard |
|---------|------|-------|
| `npm run seed:admin` | Creates/updates SUPER_ADMIN from `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Use only on empty/dev DB |
| `npm run seed:content` | Upserts sample projects/talks/services | Can overwrite CMS content |
| `npm run db:cleanup-users` | Deletes/repairs user records | `DB_CLEANUP_DRY_RUN`, `DB_CLEANUP_CONFIRM`, protected admin password |

Server-only:

| File | Notes |
|------|-------|
| `server/scripts/backfillActivityVisibility.js` | Idempotent Activity `visibility` backfill |
| `server/scripts/migrateLeadsToServiceRequests.js` | One-off data migration |
| `server/scripts/finalAuditHarness.js` | Local audit helper |

Repo:

| File | Notes |
|------|-------|
| `scripts/git-secret-scan.mjs` | Pattern scan of `git log -p --all` if gitleaks CLI missing |
| `scripts/check-security-headers.mjs` | Header check helper |

Vite e2e uses **5174** so a foreign app on **5173** is not killed or reused.
