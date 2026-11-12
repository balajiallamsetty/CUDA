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

README commands that this branch re-runs: `npm run lint` (0 warnings), `npm test` (51 server + 6 client), `npx playwright test` (230 passed, then the Firefox admin contrast failure was fixed and the affected specs passed). `npm ci` was run in the `bb21881` worktree, not as a fresh clone of this branch. `npm run seed:*` / `db:cleanup-users` **Not verified**.

## Mobile close-out

| Item | Evidence | Commit |
|------|----------|--------|
| UI fixes (contrast, drawers, WebKit grid, reset token, admin `main`) | Playwright + Lighthouse | `6510ffa` |
| Harness, assertions, docs drift | `tests/e2e`, `server/tests/docsDrift.test.js` | `c1b5dce` |
| Responsive audit and baseline shots | [`ui/RESPONSIVE_AUDIT.md`](ui/RESPONSIVE_AUDIT.md), [`ui/LIGHTHOUSE.md`](ui/LIGHTHOUSE.md) | this docs commit |
| LICENSE | Still unchosen. Options: MIT, Apache-2.0, or proprietary | — |

`git diff hardening/production-ready...HEAD -- server/src/middleware/auth.js server/src/app.js vercel.json` is empty.
