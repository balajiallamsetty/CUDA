# Documentation audit

**Branch:** `ui-docs-polish` from `hardening/production-ready`.  
**Method:** compare files on disk to current routes, `env.js`, and npm scripts. Do not invent LICENSE.

| Item | Starting status (evidence) | Action | After | Commit |
|------|----------------------------|--------|-------|--------|
| README | EXISTS+OUTDATED (title Vignak, `npm install`) | CUDA identity, Node ≥20, `npm ci`, real commands | UPDATED | `259711b` |
| Env | EXISTS+OUTDATED (`.env.example` vs `env.js`) | [`environment.md`](environment.md) table | UPDATED | `259711b` |
| API | EXISTS+OUTDATED (missing catalog/`me`/admin platform) | Rebuild from route files; OpenAPI marked stub | UPDATED | `259711b` |
| Architecture | EXISTS+OUTDATED | Rewrote [`architecture.md`](architecture.md) (Windows cannot keep a separate `ARCHITECTURE.md`) | UPDATED | `259711b` |
| Deploy | EXISTS | Vercel rewrite + empty `VITE_API_URL`, Render health, cookies Lax | UPDATED | `259711b` |
| Security | EXISTS | Runbook already matches CI (no continue-on-error) | CHECKED | `259711b` |
| Contributing | EXISTS+OUTDATED [`development.md`](development.md) | Branch/commit/test/lint | UPDATED | `259711b` |
| Scripts | MISSING | [`SCRIPTS.md`](SCRIPTS.md); seed/cleanup **dangerous** | ADDED | `259711b` |
| Changelog | MISSING | [`CHANGELOG.md`](../CHANGELOG.md) | ADDED | `259711b` |
| LICENSE | MISSING | Owner decision only | **Not verified / not added** | — |
| UI guide | MISSING | [`UI_GUIDE.md`](UI_GUIDE.md) | ADDED | `259711b` |
| JSDoc | sparse | Short comments on drawer hook only | MINIMAL | `3301970` |

README commands that this branch re-runs: `npm ci`, `npm run lint`, `npm run build`, `npm test`, `npm run test:e2e`. `npm run seed:*` / `db:cleanup-users` **Not verified** (dangerous; no production DB from this session).
