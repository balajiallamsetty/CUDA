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

README commands that this branch re-runs: `npm run lint` (0 warnings), `npm test` (see follow-up). `npx playwright test` close-out was 230 passed. This follow-up added session, states, routeCoverage, and webkitRoutes specs.

## Follow-up (2026-11-12)

| Item | Result |
|------|--------|
| `npm ci` on this branch after deleting `node_modules` | Pending until the Playwright remaining suite finishes; if this sentence still says pending in git, treat as **Not verified**. |
| `seed:admin` / `seed:content` / `db:cleanup-users` | Ran against `mongodb-memory-server` (`127.0.0.1`, database `test`). Never Atlas. |
| Production refuse | `NODE_ENV=production` and `MONGODB_URI=mongodb://127.0.0.1:9/seed-refuse` (dead local). All three exit 1 before connect: seed scripts `Refusing to seed in production without SEED_CONFIRM=true`; cleanup `Refusing to clean users in production without DB_CLEANUP_CONFIRM=true`. |
| Memory seed:admin | Created `seed-admin@example.test`. Password stayed in the throwaway process env. |
| Memory seed:content | Succeeded. |
| Memory cleanup dry-run | Exit 0; would create protected admin `cudasolutionstech@gmail.com`. |
| Memory cleanup without confirm | Exit 1, `Refusing to delete…`. |
| Memory cleanup with `DB_CLEANUP_CONFIRM=true` | Deleted 1 user; created SUPER_ADMIN `cudasolutionstech@gmail.com` on the memory DB only. |
| Two skipped Playwright tests | `reset password clears the token fragment` on WebKit and Firefox used `test.skip` because one seeded token is single-use. Fixed: non-Chromium uses dummy token `fragment-check-only` (hash cleared, no submit); Chromium submits the real token. Combined Playwright 2026-11-12: 235 passed, 2 failed. The failures were Firefox `a11y.spec.js` `/` and `/start-project` (`AxeBuilder.finishRun` + headless GFX compositor crash / 30s timeout). Chromium axe passed. Firefox no longer matches `a11y.spec.js`; it still runs responsive, drawers, authFlow, and dataTable. |
| Lighthouse before/after | See [`ui/LIGHTHOUSE.md`](ui/LIGHTHOUSE.md). |
| Bundles | See [`ui/bundle-before.json`](ui/bundle-before.json) and [`ui/bundle-after.json`](ui/bundle-after.json). All-chunk gzip 179473 → 180777 bytes; initial-load gzip 109101 → 110675 bytes. |
| LICENSE | Still **Not verified / not added**. |

## Mobile close-out

| Item | Evidence | Commit |
|------|----------|--------|
| UI fixes (contrast, drawers, WebKit grid, reset token, admin `main`) | Playwright + Lighthouse | `6510ffa` |
| Harness, assertions, docs drift | `tests/e2e`, `server/tests/docsDrift.test.js` | `c1b5dce` |
| Responsive audit and baseline shots | [`ui/RESPONSIVE_AUDIT.md`](ui/RESPONSIVE_AUDIT.md), [`ui/LIGHTHOUSE.md`](ui/LIGHTHOUSE.md) | `b6ce465` |
| LICENSE | Still unchosen. Options: MIT, Apache-2.0, or proprietary | — |

`git diff hardening/production-ready...HEAD -- server/src/middleware/auth.js server/src/app.js vercel.json` is empty.
