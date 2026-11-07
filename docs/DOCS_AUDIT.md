# Documentation audit

**Branch:** `ui-docs-polish` from `hardening/production-ready`.  
**Method:** compare files on disk to current routes, `env.js`, and npm scripts. Do not invent LICENSE.

| Item | Starting status (evidence) | Action | After | Commit |
|------|----------------------------|--------|-------|--------|
| README | EXISTS+OUTDATED (title Vignak, `npm install`) | CUDA identity, Node ≥20, `npm ci`, real commands | UPDATED | *(filled after commit)* |
| Env | EXISTS+OUTDATED (`.env.example` vs `env.js`) | [`environment.md`](environment.md) table | UPDATED | |
| API | EXISTS+OUTDATED (missing catalog/`me`/admin platform) | Rebuild from route files; OpenAPI marked stub | UPDATED | |
| Architecture | EXISTS+OUTDATED | Rewrote [`architecture.md`](architecture.md) (Windows cannot keep a separate `ARCHITECTURE.md`) | UPDATED | |
| Deploy | EXISTS | Vercel rewrite + empty `VITE_API_URL`, Render health, cookies Lax | UPDATED | |
| Security | EXISTS | Runbook already matches CI (no continue-on-error) | CHECKED | |
| Contributing | EXISTS+OUTDATED [`development.md`](development.md) | Branch/commit/test/lint | UPDATED | |
| Scripts | MISSING | [`SCRIPTS.md`](SCRIPTS.md); seed/cleanup **dangerous** | ADDED | |
| Changelog | MISSING | [`CHANGELOG.md`](../CHANGELOG.md) | ADDED | |
| LICENSE | MISSING | Owner decision only | **Not verified / not added** | — |
| UI guide | MISSING | [`UI_GUIDE.md`](UI_GUIDE.md) | ADDED | |
| JSDoc | sparse | Short comments on drawer hook only | MINIMAL | |

README commands that this branch re-runs: `npm ci`, `npm run lint`, `npm run build`, `npm test`, `npm run test:e2e`. `npm run seed:*` / `db:cleanup-users` **Not verified** (dangerous; no production DB from this session).
