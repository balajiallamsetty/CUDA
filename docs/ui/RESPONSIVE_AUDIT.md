# Responsive audit

Generated from `tests/e2e/harness/captureAudit.mjs`. Inline `p a` links are exempt. Footer, nav, and buttons must be at least 44px, or 24px with 24px spacing (`justified`, omitted here).

**Before screenshots** in `docs/ui/before/` are the production build of merge-base `bb21881` (public routes), taken after the route chunk replaced the suspense fallback. The earlier post-polish set was replaced. Authenticated before-shots: **Not verified**.

## Follow-up (2026-11-12)

Source on `ui-docs-polish` now sets desktop primary nav links to `min-h-11` (44px) from `lg`, and `--text-xs` / Tailwind `text-xs` to 0.875rem (14px). Dashboard hints and portfolio tech chips use `text-xs`. A full `RESPONSIVE_AUDIT=1` screenshot recapture of the 604 detector rows was **Not verified**.

| Check | Result |
|------|--------|
| Chromium overflow + axe on every dashboard and admin route at 360 and 1280 (`tests/e2e/routeCoverage.spec.js`) | Passed (1.4m). Routes from `tests/e2e/routes.manifest.json` (12 user, 19 admin). |
| WebKit overflow + axe on `/dashboard`, `/dashboard/requests`, `/dashboard/projects/:id`, `/admin/dashboard`, `/admin/leads` at 360 and 1280 | Passed (36.9s). |
| Lazy-route Suspense / empty / error at 360 and 1280 (`tests/e2e/states.spec.js`, `forceState`) | Passed. |
| Session bootstrap timeout, retry, Retry button (`tests/e2e/sessionBootstrap.spec.js`) | Passed (API abort, 503, 30s delay, 401). |
| Desktop visual vs `docs/ui/before` top 844px (`tests/e2e/visual.spec.js`) | Passed. Ratios: home-1280 0.14%, contact-1280 0.22%, login-1280 0.34%, home-1440 0.12%, contact-1440 0.19%, login-1440 0.30%. All under the 2% ceiling. Intentional deltas: 44px desktop nav, 14px meta text, earlier footer/field/safe-area polish. |
| Detector recapture of the 604 12px / ~36px rows below | **Not verified** |

Summary of the 604 detector rows: 382 are 12px meta text (`text-xs` eyebrows, badges, and hints). 222 are desktop nav links at 1024, 1280, and 1440 measuring about 36px tall. Those links are the existing `lg` navigation, which this close-out leaves in place. No horizontal overflow rows were recorded. Mobile widths did not record tap-target failures. The table below is the original capture; do not treat those rows as re-measured after the 44px / 14px source change.

| Page | Width | Issue | Selector | Shot | Severity | Status |
|---|---:|---|---|---|---|---|
| / | 320 | text 12px < 14px | `a[a]` | -320.png | low | open |
| / | 320 | text 12px < 14px | `a[a]` | -320.png | low | open |
| / | 320 | text 12px < 14px | `a[a]` | -320.png | low | open |
| / | 320 | text 12px < 14px | `a[a]` | -320.png | low | open |
| / | 320 | text 12px < 14px | `a[a]` | -320.png | low | open |
| / | 320 | text 12px < 14px | `a[a]` | -320.png | low | open |
| / | 320 | text 12px < 14px | `a[a]` | -320.png | low | open |
| / | 320 | text 12px < 14px | `a[a]` | -320.png | low | open |
| / | 320 | text 12px < 14px | `a[a]` | -320.png | low | open |
| / | 320 | text 12px < 14px | `a[a]` | -320.png | low | open |
| / | 320 | text 12px < 14px | `a[a]` | -320.png | low | open |
| / | 320 | text 12px < 14px | `a[a]` | -320.png | low | open |
| / | 360 | text 12px < 14px | `a[a]` | -360.png | low | open |
| / | 360 | text 12px < 14px | `a[a]` | -360.png | low | open |
| / | 360 | text 12px < 14px | `a[a]` | -360.png | low | open |
| / | 360 | text 12px < 14px | `a[a]` | -360.png | low | open |
| / | 360 | text 12px < 14px | `a[a]` | -360.png | low | open |
| / | 360 | text 12px < 14px | `a[a]` | -360.png | low | open |
| / | 360 | text 12px < 14px | `a[a]` | -360.png | low | open |
| / | 360 | text 12px < 14px | `a[a]` | -360.png | low | open |
| / | 360 | text 12px < 14px | `a[a]` | -360.png | low | open |
| / | 360 | text 12px < 14px | `a[a]` | -360.png | low | open |
| / | 360 | text 12px < 14px | `a[a]` | -360.png | low | open |
| / | 360 | text 12px < 14px | `a[a]` | -360.png | low | open |
| / | 375 | text 12px < 14px | `a[a]` | -375.png | low | open |
| / | 375 | text 12px < 14px | `a[a]` | -375.png | low | open |
| / | 375 | text 12px < 14px | `a[a]` | -375.png | low | open |
| / | 375 | text 12px < 14px | `a[a]` | -375.png | low | open |
| / | 375 | text 12px < 14px | `a[a]` | -375.png | low | open |
| / | 375 | text 12px < 14px | `a[a]` | -375.png | low | open |
| / | 375 | text 12px < 14px | `a[a]` | -375.png | low | open |
| / | 375 | text 12px < 14px | `a[a]` | -375.png | low | open |
| / | 375 | text 12px < 14px | `a[a]` | -375.png | low | open |
| / | 375 | text 12px < 14px | `a[a]` | -375.png | low | open |
| / | 375 | text 12px < 14px | `a[a]` | -375.png | low | open |
| / | 375 | text 12px < 14px | `a[a]` | -375.png | low | open |
| / | 390 | text 12px < 14px | `a[a]` | -390.png | low | open |
| / | 390 | text 12px < 14px | `a[a]` | -390.png | low | open |
| / | 390 | text 12px < 14px | `a[a]` | -390.png | low | open |
| / | 390 | text 12px < 14px | `a[a]` | -390.png | low | open |
| / | 390 | text 12px < 14px | `a[a]` | -390.png | low | open |
| / | 390 | text 12px < 14px | `a[a]` | -390.png | low | open |
| / | 390 | text 12px < 14px | `a[a]` | -390.png | low | open |
| / | 390 | text 12px < 14px | `a[a]` | -390.png | low | open |
| / | 390 | text 12px < 14px | `a[a]` | -390.png | low | open |
| / | 390 | text 12px < 14px | `a[a]` | -390.png | low | open |
| / | 390 | text 12px < 14px | `a[a]` | -390.png | low | open |
| / | 390 | text 12px < 14px | `a[a]` | -390.png | low | open |
| / | 414 | text 12px < 14px | `a[a]` | -414.png | low | open |
| / | 414 | text 12px < 14px | `a[a]` | -414.png | low | open |
| / | 414 | text 12px < 14px | `a[a]` | -414.png | low | open |
| / | 414 | text 12px < 14px | `a[a]` | -414.png | low | open |
| / | 414 | text 12px < 14px | `a[a]` | -414.png | low | open |
| / | 414 | text 12px < 14px | `a[a]` | -414.png | low | open |
| / | 414 | text 12px < 14px | `a[a]` | -414.png | low | open |
| / | 414 | text 12px < 14px | `a[a]` | -414.png | low | open |
| / | 414 | text 12px < 14px | `a[a]` | -414.png | low | open |
| / | 414 | text 12px < 14px | `a[a]` | -414.png | low | open |
| / | 414 | text 12px < 14px | `a[a]` | -414.png | low | open |
| / | 414 | text 12px < 14px | `a[a]` | -414.png | low | open |
| / | 768 | text 12px < 14px | `a[a]` | -768.png | low | open |
| / | 768 | text 12px < 14px | `a[a]` | -768.png | low | open |
| / | 768 | text 12px < 14px | `a[a]` | -768.png | low | open |
| / | 768 | text 12px < 14px | `a[a]` | -768.png | low | open |
| / | 768 | text 12px < 14px | `a[a]` | -768.png | low | open |
| / | 768 | text 12px < 14px | `a[a]` | -768.png | low | open |
| / | 768 | text 12px < 14px | `a[a]` | -768.png | low | open |
| / | 768 | text 12px < 14px | `a[a]` | -768.png | low | open |
| / | 768 | text 12px < 14px | `a[a]` | -768.png | low | open |
| / | 768 | text 12px < 14px | `a[a]` | -768.png | low | open |
| / | 768 | text 12px < 14px | `a[a]` | -768.png | low | open |
| / | 768 | text 12px < 14px | `a[a]` | -768.png | low | open |
| / | 1024 | text 12px < 14px | `a[a]` | -1024.png | low | open |
| / | 1024 | text 12px < 14px | `a[a]` | -1024.png | low | open |
| / | 1024 | text 12px < 14px | `a[a]` | -1024.png | low | open |
| / | 1024 | text 12px < 14px | `a[a]` | -1024.png | low | open |
| / | 1024 | text 12px < 14px | `a[a]` | -1024.png | low | open |
| / | 1024 | text 12px < 14px | `a[a]` | -1024.png | low | open |
| / | 1024 | text 12px < 14px | `a[a]` | -1024.png | low | open |
| / | 1024 | text 12px < 14px | `a[a]` | -1024.png | low | open |
| / | 1024 | text 12px < 14px | `a[a]` | -1024.png | low | open |
| / | 1024 | text 12px < 14px | `a[a]` | -1024.png | low | open |
| / | 1024 | text 12px < 14px | `a[a]` | -1024.png | low | open |
| / | 1024 | text 12px < 14px | `a[a]` | -1024.png | low | open |
| / | 1280 | text 12px < 14px | `a[a]` | -1280.png | low | open |
| / | 1280 | text 12px < 14px | `a[a]` | -1280.png | low | open |
| / | 1280 | text 12px < 14px | `a[a]` | -1280.png | low | open |
| / | 1280 | text 12px < 14px | `a[a]` | -1280.png | low | open |
| / | 1280 | text 12px < 14px | `a[a]` | -1280.png | low | open |
| / | 1280 | text 12px < 14px | `a[a]` | -1280.png | low | open |
| / | 1280 | text 12px < 14px | `a[a]` | -1280.png | low | open |
| / | 1280 | text 12px < 14px | `a[a]` | -1280.png | low | open |
| / | 1280 | text 12px < 14px | `a[a]` | -1280.png | low | open |
| / | 1280 | text 12px < 14px | `a[a]` | -1280.png | low | open |
| / | 1280 | text 12px < 14px | `a[a]` | -1280.png | low | open |
| / | 1280 | text 12px < 14px | `a[a]` | -1280.png | low | open |
| / | 1440 | text 12px < 14px | `a[a]` | -1440.png | low | open |
| / | 1440 | text 12px < 14px | `a[a]` | -1440.png | low | open |
| / | 1440 | text 12px < 14px | `a[a]` | -1440.png | low | open |
| / | 1440 | text 12px < 14px | `a[a]` | -1440.png | low | open |
| / | 1440 | text 12px < 14px | `a[a]` | -1440.png | low | open |
| / | 1440 | text 12px < 14px | `a[a]` | -1440.png | low | open |
| / | 1440 | text 12px < 14px | `a[a]` | -1440.png | low | open |
| / | 1440 | text 12px < 14px | `a[a]` | -1440.png | low | open |
| / | 1440 | text 12px < 14px | `a[a]` | -1440.png | low | open |
| / | 1440 | text 12px < 14px | `a[a]` | -1440.png | low | open |
| / | 1440 | text 12px < 14px | `a[a]` | -1440.png | low | open |
| / | 1440 | text 12px < 14px | `a[a]` | -1440.png | low | open |
| /project-assistance | 360 | text 12px < 14px | `p[p]` | project_assistance-360.png | low | open |
| /project-assistance | 360 | text 12px < 14px | `p[p]` | project_assistance-360.png | low | open |
| /project-assistance | 360 | text 12px < 14px | `p[p]` | project_assistance-360.png | low | open |
| /project-assistance | 375 | text 12px < 14px | `p[p]` | project_assistance-375.png | low | open |
| /project-assistance | 375 | text 12px < 14px | `p[p]` | project_assistance-375.png | low | open |
| /project-assistance | 375 | text 12px < 14px | `p[p]` | project_assistance-375.png | low | open |
| /project-assistance | 390 | text 12px < 14px | `p[p]` | project_assistance-390.png | low | open |
| /project-assistance | 390 | text 12px < 14px | `p[p]` | project_assistance-390.png | low | open |
| /project-assistance | 390 | text 12px < 14px | `p[p]` | project_assistance-390.png | low | open |
| /project-assistance | 414 | text 12px < 14px | `p[p]` | project_assistance-414.png | low | open |
| /project-assistance | 414 | text 12px < 14px | `p[p]` | project_assistance-414.png | low | open |
| /project-assistance | 414 | text 12px < 14px | `p[p]` | project_assistance-414.png | low | open |
| /project-assistance | 768 | text 12px < 14px | `p[p]` | project_assistance-768.png | low | open |
| /project-assistance | 768 | text 12px < 14px | `p[p]` | project_assistance-768.png | low | open |
| /project-assistance | 768 | text 12px < 14px | `p[p]` | project_assistance-768.png | low | open |
| /project-assistance | 1024 | text 12px < 14px | `p[p]` | project_assistance-1024.png | low | open |
| /project-assistance | 1024 | text 12px < 14px | `p[p]` | project_assistance-1024.png | low | open |
| /project-assistance | 1024 | text 12px < 14px | `p[p]` | project_assistance-1024.png | low | open |
| /project-assistance | 1024 | tap target 59x36 < 44px | `a[a]` | project_assistance-1024.png | medium | open |
| /project-assistance | 1024 | tap target 146x36 < 44px | `a[a]` | project_assistance-1024.png | medium | open |
| /project-assistance | 1024 | tap target 76x36 < 44px | `a[a]` | project_assistance-1024.png | medium | open |
| /project-assistance | 1024 | tap target 76x36 < 44px | `a[a]` | project_assistance-1024.png | medium | open |
| /project-assistance | 1024 | tap target 52x36 < 44px | `a[a]` | project_assistance-1024.png | medium | open |
| /project-assistance | 1024 | tap target 61x36 < 44px | `a[a]` | project_assistance-1024.png | medium | open |
| /project-assistance | 1280 | text 12px < 14px | `p[p]` | project_assistance-1280.png | low | open |
| /project-assistance | 1280 | text 12px < 14px | `p[p]` | project_assistance-1280.png | low | open |
| /project-assistance | 1280 | text 12px < 14px | `p[p]` | project_assistance-1280.png | low | open |
| /project-assistance | 1280 | tap target 59x36 < 44px | `a[a]` | project_assistance-1280.png | medium | open |
| /project-assistance | 1280 | tap target 146x36 < 44px | `a[a]` | project_assistance-1280.png | medium | open |
| /project-assistance | 1280 | tap target 76x36 < 44px | `a[a]` | project_assistance-1280.png | medium | open |
| /project-assistance | 1280 | tap target 76x36 < 44px | `a[a]` | project_assistance-1280.png | medium | open |
| /project-assistance | 1280 | tap target 52x36 < 44px | `a[a]` | project_assistance-1280.png | medium | open |
| /project-assistance | 1280 | tap target 61x36 < 44px | `a[a]` | project_assistance-1280.png | medium | open |
| /project-assistance | 1440 | text 12px < 14px | `p[p]` | project_assistance-1440.png | low | open |
| /project-assistance | 1440 | text 12px < 14px | `p[p]` | project_assistance-1440.png | low | open |
| /project-assistance | 1440 | text 12px < 14px | `p[p]` | project_assistance-1440.png | low | open |
| /project-assistance | 1440 | tap target 59x36 < 44px | `a[a]` | project_assistance-1440.png | medium | open |
| /project-assistance | 1440 | tap target 146x36 < 44px | `a[a]` | project_assistance-1440.png | medium | open |
| /project-assistance | 1440 | tap target 76x36 < 44px | `a[a]` | project_assistance-1440.png | medium | open |
| /project-assistance | 1440 | tap target 76x36 < 44px | `a[a]` | project_assistance-1440.png | medium | open |
| /project-assistance | 1440 | tap target 52x36 < 44px | `a[a]` | project_assistance-1440.png | medium | open |
| /project-assistance | 1440 | tap target 61x36 < 44px | `a[a]` | project_assistance-1440.png | medium | open |
| /project-assistance/domains/web | 320 | text 12px < 14px | `p[p]` | project_assistance_domains_web-320.png | low | open |
| /project-assistance/domains/web | 320 | text 12px < 14px | `p[p]` | project_assistance_domains_web-320.png | low | open |
| /project-assistance/domains/web | 320 | text 12px < 14px | `p[p]` | project_assistance_domains_web-320.png | low | open |
| /project-assistance/domains/web | 320 | text 12px < 14px | `a[a]` | project_assistance_domains_web-320.png | low | open |
| /project-assistance/domains/web | 320 | text 12px < 14px | `a[a]` | project_assistance_domains_web-320.png | low | open |
| /project-assistance/domains/web | 320 | text 12px < 14px | `a[a]` | project_assistance_domains_web-320.png | low | open |
| /project-assistance/domains/web | 320 | text 12px < 14px | `a[a]` | project_assistance_domains_web-320.png | low | open |
| /project-assistance/domains/web | 320 | text 12px < 14px | `a[a]` | project_assistance_domains_web-320.png | low | open |
| /project-assistance/domains/web | 320 | text 12px < 14px | `a[a]` | project_assistance_domains_web-320.png | low | open |
| /project-assistance/domains/web | 320 | text 12px < 14px | `a[a]` | project_assistance_domains_web-320.png | low | open |
| /project-assistance/domains/web | 320 | text 12px < 14px | `a[a]` | project_assistance_domains_web-320.png | low | open |
| /project-assistance/domains/web | 320 | text 12px < 14px | `a[a]` | project_assistance_domains_web-320.png | low | open |
| /project-assistance/domains/web | 360 | text 12px < 14px | `p[p]` | project_assistance_domains_web-360.png | low | open |
| /project-assistance/domains/web | 360 | text 12px < 14px | `p[p]` | project_assistance_domains_web-360.png | low | open |
| /project-assistance/domains/web | 360 | text 12px < 14px | `p[p]` | project_assistance_domains_web-360.png | low | open |
| /project-assistance/domains/web | 360 | text 12px < 14px | `a[a]` | project_assistance_domains_web-360.png | low | open |
| /project-assistance/domains/web | 360 | text 12px < 14px | `a[a]` | project_assistance_domains_web-360.png | low | open |
| /project-assistance/domains/web | 360 | text 12px < 14px | `a[a]` | project_assistance_domains_web-360.png | low | open |
| /project-assistance/domains/web | 360 | text 12px < 14px | `a[a]` | project_assistance_domains_web-360.png | low | open |
| /project-assistance/domains/web | 360 | text 12px < 14px | `a[a]` | project_assistance_domains_web-360.png | low | open |
| /project-assistance/domains/web | 360 | text 12px < 14px | `a[a]` | project_assistance_domains_web-360.png | low | open |
| /project-assistance/domains/web | 360 | text 12px < 14px | `a[a]` | project_assistance_domains_web-360.png | low | open |
| /project-assistance/domains/web | 360 | text 12px < 14px | `a[a]` | project_assistance_domains_web-360.png | low | open |
| /project-assistance/domains/web | 360 | text 12px < 14px | `a[a]` | project_assistance_domains_web-360.png | low | open |
| /project-assistance/domains/web | 375 | text 12px < 14px | `p[p]` | project_assistance_domains_web-375.png | low | open |
| /project-assistance/domains/web | 375 | text 12px < 14px | `p[p]` | project_assistance_domains_web-375.png | low | open |
| /project-assistance/domains/web | 375 | text 12px < 14px | `p[p]` | project_assistance_domains_web-375.png | low | open |
| /project-assistance/domains/web | 375 | text 12px < 14px | `a[a]` | project_assistance_domains_web-375.png | low | open |
| /project-assistance/domains/web | 375 | text 12px < 14px | `a[a]` | project_assistance_domains_web-375.png | low | open |
| /project-assistance/domains/web | 375 | text 12px < 14px | `a[a]` | project_assistance_domains_web-375.png | low | open |
| /project-assistance/domains/web | 375 | text 12px < 14px | `a[a]` | project_assistance_domains_web-375.png | low | open |
| /project-assistance/domains/web | 375 | text 12px < 14px | `a[a]` | project_assistance_domains_web-375.png | low | open |
| /project-assistance/domains/web | 375 | text 12px < 14px | `a[a]` | project_assistance_domains_web-375.png | low | open |
| /project-assistance/domains/web | 375 | text 12px < 14px | `a[a]` | project_assistance_domains_web-375.png | low | open |
| /project-assistance/domains/web | 375 | text 12px < 14px | `a[a]` | project_assistance_domains_web-375.png | low | open |
| /project-assistance/domains/web | 375 | text 12px < 14px | `a[a]` | project_assistance_domains_web-375.png | low | open |
| /project-assistance/domains/web | 390 | text 12px < 14px | `p[p]` | project_assistance_domains_web-390.png | low | open |
| /project-assistance/domains/web | 390 | text 12px < 14px | `p[p]` | project_assistance_domains_web-390.png | low | open |
| /project-assistance/domains/web | 390 | text 12px < 14px | `p[p]` | project_assistance_domains_web-390.png | low | open |
| /project-assistance/domains/web | 390 | text 12px < 14px | `a[a]` | project_assistance_domains_web-390.png | low | open |
| /project-assistance/domains/web | 390 | text 12px < 14px | `a[a]` | project_assistance_domains_web-390.png | low | open |
| /project-assistance/domains/web | 390 | text 12px < 14px | `a[a]` | project_assistance_domains_web-390.png | low | open |
| /project-assistance/domains/web | 390 | text 12px < 14px | `a[a]` | project_assistance_domains_web-390.png | low | open |
| /project-assistance/domains/web | 390 | text 12px < 14px | `a[a]` | project_assistance_domains_web-390.png | low | open |
| /project-assistance/domains/web | 390 | text 12px < 14px | `a[a]` | project_assistance_domains_web-390.png | low | open |
| /project-assistance/domains/web | 390 | text 12px < 14px | `a[a]` | project_assistance_domains_web-390.png | low | open |
| /project-assistance/domains/web | 390 | text 12px < 14px | `a[a]` | project_assistance_domains_web-390.png | low | open |
| /project-assistance/domains/web | 390 | text 12px < 14px | `a[a]` | project_assistance_domains_web-390.png | low | open |
| /project-assistance/domains/web | 414 | text 12px < 14px | `p[p]` | project_assistance_domains_web-414.png | low | open |
| /project-assistance/domains/web | 414 | text 12px < 14px | `p[p]` | project_assistance_domains_web-414.png | low | open |
| /project-assistance/domains/web | 414 | text 12px < 14px | `p[p]` | project_assistance_domains_web-414.png | low | open |
| /project-assistance/domains/web | 414 | text 12px < 14px | `a[a]` | project_assistance_domains_web-414.png | low | open |
| /project-assistance/domains/web | 414 | text 12px < 14px | `a[a]` | project_assistance_domains_web-414.png | low | open |
| /project-assistance/domains/web | 414 | text 12px < 14px | `a[a]` | project_assistance_domains_web-414.png | low | open |
| /project-assistance/domains/web | 414 | text 12px < 14px | `a[a]` | project_assistance_domains_web-414.png | low | open |
| /project-assistance/domains/web | 414 | text 12px < 14px | `a[a]` | project_assistance_domains_web-414.png | low | open |
| /project-assistance/domains/web | 414 | text 12px < 14px | `a[a]` | project_assistance_domains_web-414.png | low | open |
| /project-assistance/domains/web | 414 | text 12px < 14px | `a[a]` | project_assistance_domains_web-414.png | low | open |
| /project-assistance/domains/web | 414 | text 12px < 14px | `a[a]` | project_assistance_domains_web-414.png | low | open |
| /project-assistance/domains/web | 414 | text 12px < 14px | `a[a]` | project_assistance_domains_web-414.png | low | open |
| /project-assistance/domains/web | 768 | text 12px < 14px | `p[p]` | project_assistance_domains_web-768.png | low | open |
| /project-assistance/domains/web | 768 | text 12px < 14px | `p[p]` | project_assistance_domains_web-768.png | low | open |
| /project-assistance/domains/web | 768 | text 12px < 14px | `p[p]` | project_assistance_domains_web-768.png | low | open |
| /project-assistance/domains/web | 768 | text 12px < 14px | `a[a]` | project_assistance_domains_web-768.png | low | open |
| /project-assistance/domains/web | 768 | text 12px < 14px | `a[a]` | project_assistance_domains_web-768.png | low | open |
| /project-assistance/domains/web | 768 | text 12px < 14px | `a[a]` | project_assistance_domains_web-768.png | low | open |
| /project-assistance/domains/web | 768 | text 12px < 14px | `a[a]` | project_assistance_domains_web-768.png | low | open |
| /project-assistance/domains/web | 768 | text 12px < 14px | `a[a]` | project_assistance_domains_web-768.png | low | open |
| /project-assistance/domains/web | 768 | text 12px < 14px | `a[a]` | project_assistance_domains_web-768.png | low | open |
| /project-assistance/domains/web | 768 | text 12px < 14px | `a[a]` | project_assistance_domains_web-768.png | low | open |
| /project-assistance/domains/web | 768 | text 12px < 14px | `a[a]` | project_assistance_domains_web-768.png | low | open |
| /project-assistance/domains/web | 768 | text 12px < 14px | `a[a]` | project_assistance_domains_web-768.png | low | open |
| /project-assistance/domains/web | 1024 | text 12px < 14px | `p[p]` | project_assistance_domains_web-1024.png | low | open |
| /project-assistance/domains/web | 1024 | text 12px < 14px | `p[p]` | project_assistance_domains_web-1024.png | low | open |
| /project-assistance/domains/web | 1024 | text 12px < 14px | `p[p]` | project_assistance_domains_web-1024.png | low | open |
| /project-assistance/domains/web | 1024 | text 12px < 14px | `a[a]` | project_assistance_domains_web-1024.png | low | open |
| /project-assistance/domains/web | 1024 | text 12px < 14px | `a[a]` | project_assistance_domains_web-1024.png | low | open |
| /project-assistance/domains/web | 1024 | text 12px < 14px | `a[a]` | project_assistance_domains_web-1024.png | low | open |
| /project-assistance/domains/web | 1024 | text 12px < 14px | `a[a]` | project_assistance_domains_web-1024.png | low | open |
| /project-assistance/domains/web | 1024 | text 12px < 14px | `a[a]` | project_assistance_domains_web-1024.png | low | open |
| /project-assistance/domains/web | 1024 | text 12px < 14px | `a[a]` | project_assistance_domains_web-1024.png | low | open |
| /project-assistance/domains/web | 1024 | text 12px < 14px | `a[a]` | project_assistance_domains_web-1024.png | low | open |
| /project-assistance/domains/web | 1024 | text 12px < 14px | `a[a]` | project_assistance_domains_web-1024.png | low | open |
| /project-assistance/domains/web | 1024 | text 12px < 14px | `a[a]` | project_assistance_domains_web-1024.png | low | open |
| /project-assistance/domains/web | 1280 | text 12px < 14px | `p[p]` | project_assistance_domains_web-1280.png | low | open |
| /project-assistance/domains/web | 1280 | text 12px < 14px | `p[p]` | project_assistance_domains_web-1280.png | low | open |
| /project-assistance/domains/web | 1280 | text 12px < 14px | `p[p]` | project_assistance_domains_web-1280.png | low | open |
| /project-assistance/domains/web | 1280 | text 12px < 14px | `a[a]` | project_assistance_domains_web-1280.png | low | open |
| /project-assistance/domains/web | 1280 | text 12px < 14px | `a[a]` | project_assistance_domains_web-1280.png | low | open |
| /project-assistance/domains/web | 1280 | text 12px < 14px | `a[a]` | project_assistance_domains_web-1280.png | low | open |
| /project-assistance/domains/web | 1280 | text 12px < 14px | `a[a]` | project_assistance_domains_web-1280.png | low | open |
| /project-assistance/domains/web | 1280 | text 12px < 14px | `a[a]` | project_assistance_domains_web-1280.png | low | open |
| /project-assistance/domains/web | 1280 | text 12px < 14px | `a[a]` | project_assistance_domains_web-1280.png | low | open |
| /project-assistance/domains/web | 1280 | text 12px < 14px | `a[a]` | project_assistance_domains_web-1280.png | low | open |
| /project-assistance/domains/web | 1280 | text 12px < 14px | `a[a]` | project_assistance_domains_web-1280.png | low | open |
| /project-assistance/domains/web | 1280 | text 12px < 14px | `a[a]` | project_assistance_domains_web-1280.png | low | open |
| /project-assistance/domains/web | 1440 | text 12px < 14px | `p[p]` | project_assistance_domains_web-1440.png | low | open |
| /project-assistance/domains/web | 1440 | text 12px < 14px | `p[p]` | project_assistance_domains_web-1440.png | low | open |
| /project-assistance/domains/web | 1440 | text 12px < 14px | `p[p]` | project_assistance_domains_web-1440.png | low | open |
| /project-assistance/domains/web | 1440 | text 12px < 14px | `a[a]` | project_assistance_domains_web-1440.png | low | open |
| /project-assistance/domains/web | 1440 | text 12px < 14px | `a[a]` | project_assistance_domains_web-1440.png | low | open |
| /project-assistance/domains/web | 1440 | text 12px < 14px | `a[a]` | project_assistance_domains_web-1440.png | low | open |
| /project-assistance/domains/web | 1440 | text 12px < 14px | `a[a]` | project_assistance_domains_web-1440.png | low | open |
| /project-assistance/domains/web | 1440 | text 12px < 14px | `a[a]` | project_assistance_domains_web-1440.png | low | open |
| /project-assistance/domains/web | 1440 | text 12px < 14px | `a[a]` | project_assistance_domains_web-1440.png | low | open |
| /project-assistance/domains/web | 1440 | text 12px < 14px | `a[a]` | project_assistance_domains_web-1440.png | low | open |
| /project-assistance/domains/web | 1440 | text 12px < 14px | `a[a]` | project_assistance_domains_web-1440.png | low | open |
| /project-assistance/domains/web | 1440 | text 12px < 14px | `a[a]` | project_assistance_domains_web-1440.png | low | open |
| /about | 1024 | tap target 59x36 < 44px | `a[a]` | about-1024.png | medium | open |
| /about | 1024 | tap target 146x36 < 44px | `a[a]` | about-1024.png | medium | open |
| /about | 1024 | tap target 76x36 < 44px | `a[a]` | about-1024.png | medium | open |
| /about | 1024 | tap target 76x36 < 44px | `a[a]` | about-1024.png | medium | open |
| /about | 1024 | tap target 52x36 < 44px | `a[a]` | about-1024.png | medium | open |
| /about | 1024 | tap target 61x36 < 44px | `a[a]` | about-1024.png | medium | open |
| /about | 1280 | tap target 59x36 < 44px | `a[a]` | about-1280.png | medium | open |
| /about | 1280 | tap target 146x36 < 44px | `a[a]` | about-1280.png | medium | open |
| /about | 1280 | tap target 76x36 < 44px | `a[a]` | about-1280.png | medium | open |
| /about | 1280 | tap target 76x36 < 44px | `a[a]` | about-1280.png | medium | open |
| /about | 1280 | tap target 52x36 < 44px | `a[a]` | about-1280.png | medium | open |
| /about | 1280 | tap target 61x36 < 44px | `a[a]` | about-1280.png | medium | open |
| /about | 1440 | tap target 59x36 < 44px | `a[a]` | about-1440.png | medium | open |
| /about | 1440 | tap target 146x36 < 44px | `a[a]` | about-1440.png | medium | open |
| /about | 1440 | tap target 76x36 < 44px | `a[a]` | about-1440.png | medium | open |
| /about | 1440 | tap target 76x36 < 44px | `a[a]` | about-1440.png | medium | open |
| /about | 1440 | tap target 52x36 < 44px | `a[a]` | about-1440.png | medium | open |
| /about | 1440 | tap target 61x36 < 44px | `a[a]` | about-1440.png | medium | open |
| /services | 375 | text 12px < 14px | `p[p]` | services-375.png | low | open |
| /services | 375 | text 12px < 14px | `p[p]` | services-375.png | low | open |
| /services | 375 | text 12px < 14px | `p[p]` | services-375.png | low | open |
| /services | 375 | text 12px < 14px | `p[p]` | services-375.png | low | open |
| /services | 375 | text 12px < 14px | `p[p]` | services-375.png | low | open |
| /services | 375 | text 12px < 14px | `p[p]` | services-375.png | low | open |
| /services | 375 | text 12px < 14px | `p[p]` | services-375.png | low | open |
| /services | 375 | text 12px < 14px | `p[p]` | services-375.png | low | open |
| /services | 375 | text 12px < 14px | `p[p]` | services-375.png | low | open |
| /services | 375 | text 12px < 14px | `p[p]` | services-375.png | low | open |
| /services | 375 | text 12px < 14px | `p[p]` | services-375.png | low | open |
| /services | 375 | text 12px < 14px | `p[p]` | services-375.png | low | open |
| /services | 390 | text 12px < 14px | `p[p]` | services-390.png | low | open |
| /services | 390 | text 12px < 14px | `p[p]` | services-390.png | low | open |
| /services | 390 | text 12px < 14px | `p[p]` | services-390.png | low | open |
| /services | 390 | text 12px < 14px | `p[p]` | services-390.png | low | open |
| /services | 390 | text 12px < 14px | `p[p]` | services-390.png | low | open |
| /services | 390 | text 12px < 14px | `p[p]` | services-390.png | low | open |
| /services | 390 | text 12px < 14px | `p[p]` | services-390.png | low | open |
| /services | 390 | text 12px < 14px | `p[p]` | services-390.png | low | open |
| /services | 390 | text 12px < 14px | `p[p]` | services-390.png | low | open |
| /services | 390 | text 12px < 14px | `p[p]` | services-390.png | low | open |
| /services | 390 | text 12px < 14px | `p[p]` | services-390.png | low | open |
| /services | 390 | text 12px < 14px | `p[p]` | services-390.png | low | open |
| /services | 414 | text 12px < 14px | `p[p]` | services-414.png | low | open |
| /services | 414 | text 12px < 14px | `p[p]` | services-414.png | low | open |
| /services | 414 | text 12px < 14px | `p[p]` | services-414.png | low | open |
| /services | 414 | text 12px < 14px | `p[p]` | services-414.png | low | open |
| /services | 414 | text 12px < 14px | `p[p]` | services-414.png | low | open |
| /services | 414 | text 12px < 14px | `p[p]` | services-414.png | low | open |
| /services | 414 | text 12px < 14px | `p[p]` | services-414.png | low | open |
| /services | 414 | text 12px < 14px | `p[p]` | services-414.png | low | open |
| /services | 414 | text 12px < 14px | `p[p]` | services-414.png | low | open |
| /services | 414 | text 12px < 14px | `p[p]` | services-414.png | low | open |
| /services | 414 | text 12px < 14px | `p[p]` | services-414.png | low | open |
| /services | 414 | text 12px < 14px | `p[p]` | services-414.png | low | open |
| /services | 768 | text 12px < 14px | `p[p]` | services-768.png | low | open |
| /services | 768 | text 12px < 14px | `p[p]` | services-768.png | low | open |
| /services | 768 | text 12px < 14px | `p[p]` | services-768.png | low | open |
| /services | 768 | text 12px < 14px | `p[p]` | services-768.png | low | open |
| /services | 768 | text 12px < 14px | `p[p]` | services-768.png | low | open |
| /services | 768 | text 12px < 14px | `p[p]` | services-768.png | low | open |
| /services | 768 | text 12px < 14px | `p[p]` | services-768.png | low | open |
| /services | 768 | text 12px < 14px | `p[p]` | services-768.png | low | open |
| /services | 768 | text 12px < 14px | `p[p]` | services-768.png | low | open |
| /services | 768 | text 12px < 14px | `p[p]` | services-768.png | low | open |
| /services | 768 | text 12px < 14px | `p[p]` | services-768.png | low | open |
| /services | 768 | text 12px < 14px | `p[p]` | services-768.png | low | open |
| /services | 1024 | text 12px < 14px | `p[p]` | services-1024.png | low | open |
| /services | 1024 | text 12px < 14px | `p[p]` | services-1024.png | low | open |
| /services | 1024 | text 12px < 14px | `p[p]` | services-1024.png | low | open |
| /services | 1024 | text 12px < 14px | `p[p]` | services-1024.png | low | open |
| /services | 1024 | text 12px < 14px | `p[p]` | services-1024.png | low | open |
| /services | 1024 | text 12px < 14px | `p[p]` | services-1024.png | low | open |
| /services | 1024 | text 12px < 14px | `p[p]` | services-1024.png | low | open |
| /services | 1024 | text 12px < 14px | `p[p]` | services-1024.png | low | open |
| /services | 1024 | text 12px < 14px | `p[p]` | services-1024.png | low | open |
| /services | 1024 | text 12px < 14px | `p[p]` | services-1024.png | low | open |
| /services | 1024 | text 12px < 14px | `p[p]` | services-1024.png | low | open |
| /services | 1024 | text 12px < 14px | `p[p]` | services-1024.png | low | open |
| /services | 1280 | text 12px < 14px | `p[p]` | services-1280.png | low | open |
| /services | 1280 | text 12px < 14px | `p[p]` | services-1280.png | low | open |
| /services | 1280 | text 12px < 14px | `p[p]` | services-1280.png | low | open |
| /services | 1280 | text 12px < 14px | `p[p]` | services-1280.png | low | open |
| /services | 1280 | text 12px < 14px | `p[p]` | services-1280.png | low | open |
| /services | 1280 | text 12px < 14px | `p[p]` | services-1280.png | low | open |
| /services | 1280 | text 12px < 14px | `p[p]` | services-1280.png | low | open |
| /services | 1280 | text 12px < 14px | `p[p]` | services-1280.png | low | open |
| /services | 1280 | text 12px < 14px | `p[p]` | services-1280.png | low | open |
| /services | 1280 | text 12px < 14px | `p[p]` | services-1280.png | low | open |
| /services | 1280 | text 12px < 14px | `p[p]` | services-1280.png | low | open |
| /services | 1280 | text 12px < 14px | `p[p]` | services-1280.png | low | open |
| /services | 1440 | text 12px < 14px | `p[p]` | services-1440.png | low | open |
| /services | 1440 | text 12px < 14px | `p[p]` | services-1440.png | low | open |
| /services | 1440 | text 12px < 14px | `p[p]` | services-1440.png | low | open |
| /services | 1440 | text 12px < 14px | `p[p]` | services-1440.png | low | open |
| /services | 1440 | text 12px < 14px | `p[p]` | services-1440.png | low | open |
| /services | 1440 | text 12px < 14px | `p[p]` | services-1440.png | low | open |
| /services | 1440 | text 12px < 14px | `p[p]` | services-1440.png | low | open |
| /services | 1440 | text 12px < 14px | `p[p]` | services-1440.png | low | open |
| /services | 1440 | text 12px < 14px | `p[p]` | services-1440.png | low | open |
| /services | 1440 | text 12px < 14px | `p[p]` | services-1440.png | low | open |
| /services | 1440 | text 12px < 14px | `p[p]` | services-1440.png | low | open |
| /services | 1440 | text 12px < 14px | `p[p]` | services-1440.png | low | open |
| /services/coming-soon | 1024 | tap target 59x36 < 44px | `a[a]` | services_coming_soon-1024.png | medium | open |
| /services/coming-soon | 1024 | tap target 146x36 < 44px | `a[a]` | services_coming_soon-1024.png | medium | open |
| /services/coming-soon | 1024 | tap target 76x36 < 44px | `a[a]` | services_coming_soon-1024.png | medium | open |
| /services/coming-soon | 1024 | tap target 76x36 < 44px | `a[a]` | services_coming_soon-1024.png | medium | open |
| /services/coming-soon | 1024 | tap target 52x36 < 44px | `a[a]` | services_coming_soon-1024.png | medium | open |
| /services/coming-soon | 1024 | tap target 61x36 < 44px | `a[a]` | services_coming_soon-1024.png | medium | open |
| /services/coming-soon | 1280 | tap target 59x36 < 44px | `a[a]` | services_coming_soon-1280.png | medium | open |
| /services/coming-soon | 1280 | tap target 146x36 < 44px | `a[a]` | services_coming_soon-1280.png | medium | open |
| /services/coming-soon | 1280 | tap target 76x36 < 44px | `a[a]` | services_coming_soon-1280.png | medium | open |
| /services/coming-soon | 1280 | tap target 76x36 < 44px | `a[a]` | services_coming_soon-1280.png | medium | open |
| /services/coming-soon | 1280 | tap target 52x36 < 44px | `a[a]` | services_coming_soon-1280.png | medium | open |
| /services/coming-soon | 1280 | tap target 61x36 < 44px | `a[a]` | services_coming_soon-1280.png | medium | open |
| /services/coming-soon | 1440 | tap target 59x36 < 44px | `a[a]` | services_coming_soon-1440.png | medium | open |
| /services/coming-soon | 1440 | tap target 146x36 < 44px | `a[a]` | services_coming_soon-1440.png | medium | open |
| /services/coming-soon | 1440 | tap target 76x36 < 44px | `a[a]` | services_coming_soon-1440.png | medium | open |
| /services/coming-soon | 1440 | tap target 76x36 < 44px | `a[a]` | services_coming_soon-1440.png | medium | open |
| /services/coming-soon | 1440 | tap target 52x36 < 44px | `a[a]` | services_coming_soon-1440.png | medium | open |
| /services/coming-soon | 1440 | tap target 61x36 < 44px | `a[a]` | services_coming_soon-1440.png | medium | open |
| /services/web-development | 1024 | tap target 59x36 < 44px | `a[a]` | services_web_development-1024.png | medium | open |
| /services/web-development | 1024 | tap target 146x36 < 44px | `a[a]` | services_web_development-1024.png | medium | open |
| /services/web-development | 1024 | tap target 76x36 < 44px | `a[a]` | services_web_development-1024.png | medium | open |
| /services/web-development | 1024 | tap target 76x36 < 44px | `a[a]` | services_web_development-1024.png | medium | open |
| /services/web-development | 1024 | tap target 52x36 < 44px | `a[a]` | services_web_development-1024.png | medium | open |
| /services/web-development | 1024 | tap target 61x36 < 44px | `a[a]` | services_web_development-1024.png | medium | open |
| /services/web-development | 1280 | tap target 59x36 < 44px | `a[a]` | services_web_development-1280.png | medium | open |
| /services/web-development | 1280 | tap target 146x36 < 44px | `a[a]` | services_web_development-1280.png | medium | open |
| /services/web-development | 1280 | tap target 76x36 < 44px | `a[a]` | services_web_development-1280.png | medium | open |
| /services/web-development | 1280 | tap target 76x36 < 44px | `a[a]` | services_web_development-1280.png | medium | open |
| /services/web-development | 1280 | tap target 52x36 < 44px | `a[a]` | services_web_development-1280.png | medium | open |
| /services/web-development | 1280 | tap target 61x36 < 44px | `a[a]` | services_web_development-1280.png | medium | open |
| /services/web-development | 1440 | tap target 59x36 < 44px | `a[a]` | services_web_development-1440.png | medium | open |
| /services/web-development | 1440 | tap target 146x36 < 44px | `a[a]` | services_web_development-1440.png | medium | open |
| /services/web-development | 1440 | tap target 76x36 < 44px | `a[a]` | services_web_development-1440.png | medium | open |
| /services/web-development | 1440 | tap target 76x36 < 44px | `a[a]` | services_web_development-1440.png | medium | open |
| /services/web-development | 1440 | tap target 52x36 < 44px | `a[a]` | services_web_development-1440.png | medium | open |
| /services/web-development | 1440 | tap target 61x36 < 44px | `a[a]` | services_web_development-1440.png | medium | open |
| /talks | 320 | text 12px < 14px | `span[span]` | talks-320.png | low | open |
| /talks | 390 | text 12px < 14px | `span[span]` | talks-390.png | low | open |
| /talks | 414 | text 12px < 14px | `span[span]` | talks-414.png | low | open |
| /talks | 768 | text 12px < 14px | `span[span]` | talks-768.png | low | open |
| /talks | 1440 | text 12px < 14px | `span[span]` | talks-1440.png | low | open |
| /talks | 1440 | tap target 59x36 < 44px | `a[a]` | talks-1440.png | medium | open |
| /talks | 1440 | tap target 146x36 < 44px | `a[a]` | talks-1440.png | medium | open |
| /talks | 1440 | tap target 76x36 < 44px | `a[a]` | talks-1440.png | medium | open |
| /talks | 1440 | tap target 76x36 < 44px | `a[a]` | talks-1440.png | medium | open |
| /talks | 1440 | tap target 52x36 < 44px | `a[a]` | talks-1440.png | medium | open |
| /talks | 1440 | tap target 61x36 < 44px | `a[a]` | talks-1440.png | medium | open |
| /talks/welcome-session | 414 | text 12px < 14px | `span[span]` | talks_welcome_session-414.png | low | open |
| /talks/welcome-session | 1024 | text 12px < 14px | `span[span]` | talks_welcome_session-1024.png | low | open |
| /talks/welcome-session | 1024 | tap target 59x36 < 44px | `a[a]` | talks_welcome_session-1024.png | medium | open |
| /talks/welcome-session | 1024 | tap target 146x36 < 44px | `a[a]` | talks_welcome_session-1024.png | medium | open |
| /talks/welcome-session | 1024 | tap target 76x36 < 44px | `a[a]` | talks_welcome_session-1024.png | medium | open |
| /talks/welcome-session | 1024 | tap target 76x36 < 44px | `a[a]` | talks_welcome_session-1024.png | medium | open |
| /talks/welcome-session | 1024 | tap target 52x36 < 44px | `a[a]` | talks_welcome_session-1024.png | medium | open |
| /talks/welcome-session | 1024 | tap target 61x36 < 44px | `a[a]` | talks_welcome_session-1024.png | medium | open |
| /talks/welcome-session | 1280 | text 12px < 14px | `span[span]` | talks_welcome_session-1280.png | low | open |
| /talks/welcome-session | 1280 | tap target 59x36 < 44px | `a[a]` | talks_welcome_session-1280.png | medium | open |
| /talks/welcome-session | 1280 | tap target 146x36 < 44px | `a[a]` | talks_welcome_session-1280.png | medium | open |
| /talks/welcome-session | 1280 | tap target 76x36 < 44px | `a[a]` | talks_welcome_session-1280.png | medium | open |
| /talks/welcome-session | 1280 | tap target 76x36 < 44px | `a[a]` | talks_welcome_session-1280.png | medium | open |
| /talks/welcome-session | 1280 | tap target 52x36 < 44px | `a[a]` | talks_welcome_session-1280.png | medium | open |
| /talks/welcome-session | 1280 | tap target 61x36 < 44px | `a[a]` | talks_welcome_session-1280.png | medium | open |
| /talks/welcome-session | 1440 | text 12px < 14px | `span[span]` | talks_welcome_session-1440.png | low | open |
| /talks/welcome-session | 1440 | tap target 59x36 < 44px | `a[a]` | talks_welcome_session-1440.png | medium | open |
| /talks/welcome-session | 1440 | tap target 146x36 < 44px | `a[a]` | talks_welcome_session-1440.png | medium | open |
| /talks/welcome-session | 1440 | tap target 76x36 < 44px | `a[a]` | talks_welcome_session-1440.png | medium | open |
| /talks/welcome-session | 1440 | tap target 76x36 < 44px | `a[a]` | talks_welcome_session-1440.png | medium | open |
| /talks/welcome-session | 1440 | tap target 52x36 < 44px | `a[a]` | talks_welcome_session-1440.png | medium | open |
| /talks/welcome-session | 1440 | tap target 61x36 < 44px | `a[a]` | talks_welcome_session-1440.png | medium | open |
| /portfolio | 320 | text 12px < 14px | `p[p]` | portfolio-320.png | low | open |
| /portfolio | 360 | text 12px < 14px | `p[p]` | portfolio-360.png | low | open |
| /portfolio | 375 | text 12px < 14px | `p[p]` | portfolio-375.png | low | open |
| /portfolio | 390 | text 12px < 14px | `p[p]` | portfolio-390.png | low | open |
| /portfolio | 414 | text 12px < 14px | `p[p]` | portfolio-414.png | low | open |
| /portfolio | 768 | text 12px < 14px | `p[p]` | portfolio-768.png | low | open |
| /portfolio | 1024 | text 12px < 14px | `p[p]` | portfolio-1024.png | low | open |
| /portfolio | 1024 | tap target 59x36 < 44px | `a[a]` | portfolio-1024.png | medium | open |
| /portfolio | 1024 | tap target 146x36 < 44px | `a[a]` | portfolio-1024.png | medium | open |
| /portfolio | 1024 | tap target 76x36 < 44px | `a[a]` | portfolio-1024.png | medium | open |
| /portfolio | 1024 | tap target 76x36 < 44px | `a[a]` | portfolio-1024.png | medium | open |
| /portfolio | 1024 | tap target 52x36 < 44px | `a[a]` | portfolio-1024.png | medium | open |
| /portfolio | 1024 | tap target 61x36 < 44px | `a[a]` | portfolio-1024.png | medium | open |
| /portfolio | 1280 | text 12px < 14px | `p[p]` | portfolio-1280.png | low | open |
| /portfolio | 1280 | tap target 59x36 < 44px | `a[a]` | portfolio-1280.png | medium | open |
| /portfolio | 1280 | tap target 146x36 < 44px | `a[a]` | portfolio-1280.png | medium | open |
| /portfolio | 1280 | tap target 76x36 < 44px | `a[a]` | portfolio-1280.png | medium | open |
| /portfolio | 1280 | tap target 76x36 < 44px | `a[a]` | portfolio-1280.png | medium | open |
| /portfolio | 1280 | tap target 52x36 < 44px | `a[a]` | portfolio-1280.png | medium | open |
| /portfolio | 1280 | tap target 61x36 < 44px | `a[a]` | portfolio-1280.png | medium | open |
| /portfolio | 1440 | text 12px < 14px | `p[p]` | portfolio-1440.png | low | open |
| /portfolio | 1440 | tap target 59x36 < 44px | `a[a]` | portfolio-1440.png | medium | open |
| /portfolio | 1440 | tap target 146x36 < 44px | `a[a]` | portfolio-1440.png | medium | open |
| /portfolio | 1440 | tap target 76x36 < 44px | `a[a]` | portfolio-1440.png | medium | open |
| /portfolio | 1440 | tap target 76x36 < 44px | `a[a]` | portfolio-1440.png | medium | open |
| /portfolio | 1440 | tap target 52x36 < 44px | `a[a]` | portfolio-1440.png | medium | open |
| /portfolio | 1440 | tap target 61x36 < 44px | `a[a]` | portfolio-1440.png | medium | open |
| /portfolio/campus-portal-demo | 1024 | tap target 59x36 < 44px | `a[a]` | portfolio_campus_portal_demo-1024.png | medium | open |
| /portfolio/campus-portal-demo | 1024 | tap target 146x36 < 44px | `a[a]` | portfolio_campus_portal_demo-1024.png | medium | open |
| /portfolio/campus-portal-demo | 1024 | tap target 76x36 < 44px | `a[a]` | portfolio_campus_portal_demo-1024.png | medium | open |
| /portfolio/campus-portal-demo | 1024 | tap target 76x36 < 44px | `a[a]` | portfolio_campus_portal_demo-1024.png | medium | open |
| /portfolio/campus-portal-demo | 1024 | tap target 52x36 < 44px | `a[a]` | portfolio_campus_portal_demo-1024.png | medium | open |
| /portfolio/campus-portal-demo | 1024 | tap target 61x36 < 44px | `a[a]` | portfolio_campus_portal_demo-1024.png | medium | open |
| /portfolio/campus-portal-demo | 1280 | tap target 59x36 < 44px | `a[a]` | portfolio_campus_portal_demo-1280.png | medium | open |
| /portfolio/campus-portal-demo | 1280 | tap target 146x36 < 44px | `a[a]` | portfolio_campus_portal_demo-1280.png | medium | open |
| /portfolio/campus-portal-demo | 1280 | tap target 76x36 < 44px | `a[a]` | portfolio_campus_portal_demo-1280.png | medium | open |
| /portfolio/campus-portal-demo | 1280 | tap target 76x36 < 44px | `a[a]` | portfolio_campus_portal_demo-1280.png | medium | open |
| /portfolio/campus-portal-demo | 1280 | tap target 52x36 < 44px | `a[a]` | portfolio_campus_portal_demo-1280.png | medium | open |
| /portfolio/campus-portal-demo | 1280 | tap target 61x36 < 44px | `a[a]` | portfolio_campus_portal_demo-1280.png | medium | open |
| /portfolio/campus-portal-demo | 1440 | tap target 59x36 < 44px | `a[a]` | portfolio_campus_portal_demo-1440.png | medium | open |
| /portfolio/campus-portal-demo | 1440 | tap target 146x36 < 44px | `a[a]` | portfolio_campus_portal_demo-1440.png | medium | open |
| /portfolio/campus-portal-demo | 1440 | tap target 76x36 < 44px | `a[a]` | portfolio_campus_portal_demo-1440.png | medium | open |
| /portfolio/campus-portal-demo | 1440 | tap target 76x36 < 44px | `a[a]` | portfolio_campus_portal_demo-1440.png | medium | open |
| /portfolio/campus-portal-demo | 1440 | tap target 52x36 < 44px | `a[a]` | portfolio_campus_portal_demo-1440.png | medium | open |
| /portfolio/campus-portal-demo | 1440 | tap target 61x36 < 44px | `a[a]` | portfolio_campus_portal_demo-1440.png | medium | open |
| /contact | 1024 | tap target 59x36 < 44px | `a[a]` | contact-1024.png | medium | open |
| /contact | 1024 | tap target 146x36 < 44px | `a[a]` | contact-1024.png | medium | open |
| /contact | 1024 | tap target 76x36 < 44px | `a[a]` | contact-1024.png | medium | open |
| /contact | 1024 | tap target 76x36 < 44px | `a[a]` | contact-1024.png | medium | open |
| /contact | 1024 | tap target 52x36 < 44px | `a[a]` | contact-1024.png | medium | open |
| /contact | 1024 | tap target 61x36 < 44px | `a[a]` | contact-1024.png | medium | open |
| /contact | 1280 | tap target 59x36 < 44px | `a[a]` | contact-1280.png | medium | open |
| /contact | 1280 | tap target 146x36 < 44px | `a[a]` | contact-1280.png | medium | open |
| /contact | 1280 | tap target 76x36 < 44px | `a[a]` | contact-1280.png | medium | open |
| /contact | 1280 | tap target 76x36 < 44px | `a[a]` | contact-1280.png | medium | open |
| /contact | 1280 | tap target 52x36 < 44px | `a[a]` | contact-1280.png | medium | open |
| /contact | 1280 | tap target 61x36 < 44px | `a[a]` | contact-1280.png | medium | open |
| /contact | 1440 | tap target 59x36 < 44px | `a[a]` | contact-1440.png | medium | open |
| /contact | 1440 | tap target 146x36 < 44px | `a[a]` | contact-1440.png | medium | open |
| /contact | 1440 | tap target 76x36 < 44px | `a[a]` | contact-1440.png | medium | open |
| /contact | 1440 | tap target 76x36 < 44px | `a[a]` | contact-1440.png | medium | open |
| /contact | 1440 | tap target 52x36 < 44px | `a[a]` | contact-1440.png | medium | open |
| /contact | 1440 | tap target 61x36 < 44px | `a[a]` | contact-1440.png | medium | open |
| /start-project | 1024 | tap target 59x36 < 44px | `a[a]` | start_project-1024.png | medium | open |
| /start-project | 1024 | tap target 146x36 < 44px | `a[a]` | start_project-1024.png | medium | open |
| /start-project | 1024 | tap target 76x36 < 44px | `a[a]` | start_project-1024.png | medium | open |
| /start-project | 1024 | tap target 76x36 < 44px | `a[a]` | start_project-1024.png | medium | open |
| /start-project | 1024 | tap target 52x36 < 44px | `a[a]` | start_project-1024.png | medium | open |
| /start-project | 1024 | tap target 61x36 < 44px | `a[a]` | start_project-1024.png | medium | open |
| /start-project | 1280 | tap target 59x36 < 44px | `a[a]` | start_project-1280.png | medium | open |
| /start-project | 1280 | tap target 146x36 < 44px | `a[a]` | start_project-1280.png | medium | open |
| /start-project | 1280 | tap target 76x36 < 44px | `a[a]` | start_project-1280.png | medium | open |
| /start-project | 1280 | tap target 76x36 < 44px | `a[a]` | start_project-1280.png | medium | open |
| /start-project | 1280 | tap target 52x36 < 44px | `a[a]` | start_project-1280.png | medium | open |
| /start-project | 1280 | tap target 61x36 < 44px | `a[a]` | start_project-1280.png | medium | open |
| /start-project | 1440 | tap target 59x36 < 44px | `a[a]` | start_project-1440.png | medium | open |
| /start-project | 1440 | tap target 146x36 < 44px | `a[a]` | start_project-1440.png | medium | open |
| /start-project | 1440 | tap target 76x36 < 44px | `a[a]` | start_project-1440.png | medium | open |
| /start-project | 1440 | tap target 76x36 < 44px | `a[a]` | start_project-1440.png | medium | open |
| /start-project | 1440 | tap target 52x36 < 44px | `a[a]` | start_project-1440.png | medium | open |
| /start-project | 1440 | tap target 61x36 < 44px | `a[a]` | start_project-1440.png | medium | open |
| /privacy | 1024 | tap target 59x36 < 44px | `a[a]` | privacy-1024.png | medium | open |
| /privacy | 1024 | tap target 146x36 < 44px | `a[a]` | privacy-1024.png | medium | open |
| /privacy | 1024 | tap target 76x36 < 44px | `a[a]` | privacy-1024.png | medium | open |
| /privacy | 1024 | tap target 76x36 < 44px | `a[a]` | privacy-1024.png | medium | open |
| /privacy | 1024 | tap target 52x36 < 44px | `a[a]` | privacy-1024.png | medium | open |
| /privacy | 1024 | tap target 61x36 < 44px | `a[a]` | privacy-1024.png | medium | open |
| /privacy | 1280 | tap target 59x36 < 44px | `a[a]` | privacy-1280.png | medium | open |
| /privacy | 1280 | tap target 146x36 < 44px | `a[a]` | privacy-1280.png | medium | open |
| /privacy | 1280 | tap target 76x36 < 44px | `a[a]` | privacy-1280.png | medium | open |
| /privacy | 1280 | tap target 76x36 < 44px | `a[a]` | privacy-1280.png | medium | open |
| /privacy | 1280 | tap target 52x36 < 44px | `a[a]` | privacy-1280.png | medium | open |
| /privacy | 1280 | tap target 61x36 < 44px | `a[a]` | privacy-1280.png | medium | open |
| /privacy | 1440 | tap target 59x36 < 44px | `a[a]` | privacy-1440.png | medium | open |
| /privacy | 1440 | tap target 146x36 < 44px | `a[a]` | privacy-1440.png | medium | open |
| /privacy | 1440 | tap target 76x36 < 44px | `a[a]` | privacy-1440.png | medium | open |
| /privacy | 1440 | tap target 76x36 < 44px | `a[a]` | privacy-1440.png | medium | open |
| /privacy | 1440 | tap target 52x36 < 44px | `a[a]` | privacy-1440.png | medium | open |
| /privacy | 1440 | tap target 61x36 < 44px | `a[a]` | privacy-1440.png | medium | open |
| /terms | 1024 | tap target 59x36 < 44px | `a[a]` | terms-1024.png | medium | open |
| /terms | 1024 | tap target 146x36 < 44px | `a[a]` | terms-1024.png | medium | open |
| /terms | 1024 | tap target 76x36 < 44px | `a[a]` | terms-1024.png | medium | open |
| /terms | 1024 | tap target 76x36 < 44px | `a[a]` | terms-1024.png | medium | open |
| /terms | 1024 | tap target 52x36 < 44px | `a[a]` | terms-1024.png | medium | open |
| /terms | 1024 | tap target 61x36 < 44px | `a[a]` | terms-1024.png | medium | open |
| /terms | 1280 | tap target 59x36 < 44px | `a[a]` | terms-1280.png | medium | open |
| /terms | 1280 | tap target 146x36 < 44px | `a[a]` | terms-1280.png | medium | open |
| /terms | 1280 | tap target 76x36 < 44px | `a[a]` | terms-1280.png | medium | open |
| /terms | 1280 | tap target 76x36 < 44px | `a[a]` | terms-1280.png | medium | open |
| /terms | 1280 | tap target 52x36 < 44px | `a[a]` | terms-1280.png | medium | open |
| /terms | 1280 | tap target 61x36 < 44px | `a[a]` | terms-1280.png | medium | open |
| /terms | 1440 | tap target 59x36 < 44px | `a[a]` | terms-1440.png | medium | open |
| /terms | 1440 | tap target 146x36 < 44px | `a[a]` | terms-1440.png | medium | open |
| /terms | 1440 | tap target 76x36 < 44px | `a[a]` | terms-1440.png | medium | open |
| /terms | 1440 | tap target 76x36 < 44px | `a[a]` | terms-1440.png | medium | open |
| /terms | 1440 | tap target 52x36 < 44px | `a[a]` | terms-1440.png | medium | open |
| /terms | 1440 | tap target 61x36 < 44px | `a[a]` | terms-1440.png | medium | open |
| /register | 360 | text 12px < 14px | `li[li]` | register-360.png | low | open |
| /register | 360 | text 12px < 14px | `li[li]` | register-360.png | low | open |
| /register | 360 | text 12px < 14px | `li[li]` | register-360.png | low | open |
| /register | 360 | text 12px < 14px | `li[li]` | register-360.png | low | open |
| /register | 360 | text 12px < 14px | `li[li]` | register-360.png | low | open |
| /register | 375 | text 12px < 14px | `li[li]` | register-375.png | low | open |
| /register | 375 | text 12px < 14px | `li[li]` | register-375.png | low | open |
| /register | 375 | text 12px < 14px | `li[li]` | register-375.png | low | open |
| /register | 375 | text 12px < 14px | `li[li]` | register-375.png | low | open |
| /register | 375 | text 12px < 14px | `li[li]` | register-375.png | low | open |
| /register | 390 | text 12px < 14px | `li[li]` | register-390.png | low | open |
| /register | 390 | text 12px < 14px | `li[li]` | register-390.png | low | open |
| /register | 390 | text 12px < 14px | `li[li]` | register-390.png | low | open |
| /register | 390 | text 12px < 14px | `li[li]` | register-390.png | low | open |
| /register | 390 | text 12px < 14px | `li[li]` | register-390.png | low | open |
| /register | 414 | text 12px < 14px | `li[li]` | register-414.png | low | open |
| /register | 414 | text 12px < 14px | `li[li]` | register-414.png | low | open |
| /register | 414 | text 12px < 14px | `li[li]` | register-414.png | low | open |
| /register | 414 | text 12px < 14px | `li[li]` | register-414.png | low | open |
| /register | 414 | text 12px < 14px | `li[li]` | register-414.png | low | open |
| /register | 768 | text 12px < 14px | `li[li]` | register-768.png | low | open |
| /register | 768 | text 12px < 14px | `li[li]` | register-768.png | low | open |
| /register | 768 | text 12px < 14px | `li[li]` | register-768.png | low | open |
| /register | 768 | text 12px < 14px | `li[li]` | register-768.png | low | open |
| /register | 768 | text 12px < 14px | `li[li]` | register-768.png | low | open |
| /register | 1024 | text 12px < 14px | `li[li]` | register-1024.png | low | open |
| /register | 1024 | text 12px < 14px | `li[li]` | register-1024.png | low | open |
| /register | 1024 | text 12px < 14px | `li[li]` | register-1024.png | low | open |
| /register | 1024 | text 12px < 14px | `li[li]` | register-1024.png | low | open |
| /register | 1024 | text 12px < 14px | `li[li]` | register-1024.png | low | open |
| /register | 1280 | text 12px < 14px | `li[li]` | register-1280.png | low | open |
| /register | 1280 | text 12px < 14px | `li[li]` | register-1280.png | low | open |
| /register | 1280 | text 12px < 14px | `li[li]` | register-1280.png | low | open |
| /register | 1280 | text 12px < 14px | `li[li]` | register-1280.png | low | open |
| /register | 1280 | text 12px < 14px | `li[li]` | register-1280.png | low | open |
| /register | 1440 | text 12px < 14px | `li[li]` | register-1440.png | low | open |
| /register | 1440 | text 12px < 14px | `li[li]` | register-1440.png | low | open |
| /register | 1440 | text 12px < 14px | `li[li]` | register-1440.png | low | open |
| /register | 1440 | text 12px < 14px | `li[li]` | register-1440.png | low | open |
| /register | 1440 | text 12px < 14px | `li[li]` | register-1440.png | low | open |
| /this-page-does-not-exist | 1024 | tap target 59x36 < 44px | `a[a]` | this_page_does_not_exist-1024.png | medium | open |
| /this-page-does-not-exist | 1024 | tap target 146x36 < 44px | `a[a]` | this_page_does_not_exist-1024.png | medium | open |
| /this-page-does-not-exist | 1024 | tap target 76x36 < 44px | `a[a]` | this_page_does_not_exist-1024.png | medium | open |
| /this-page-does-not-exist | 1024 | tap target 76x36 < 44px | `a[a]` | this_page_does_not_exist-1024.png | medium | open |
| /this-page-does-not-exist | 1024 | tap target 52x36 < 44px | `a[a]` | this_page_does_not_exist-1024.png | medium | open |
| /this-page-does-not-exist | 1024 | tap target 61x36 < 44px | `a[a]` | this_page_does_not_exist-1024.png | medium | open |
| /this-page-does-not-exist | 1280 | tap target 59x36 < 44px | `a[a]` | this_page_does_not_exist-1280.png | medium | open |
| /this-page-does-not-exist | 1280 | tap target 146x36 < 44px | `a[a]` | this_page_does_not_exist-1280.png | medium | open |
| /this-page-does-not-exist | 1280 | tap target 76x36 < 44px | `a[a]` | this_page_does_not_exist-1280.png | medium | open |
| /this-page-does-not-exist | 1280 | tap target 76x36 < 44px | `a[a]` | this_page_does_not_exist-1280.png | medium | open |
| /this-page-does-not-exist | 1280 | tap target 52x36 < 44px | `a[a]` | this_page_does_not_exist-1280.png | medium | open |
| /this-page-does-not-exist | 1280 | tap target 61x36 < 44px | `a[a]` | this_page_does_not_exist-1280.png | medium | open |
| /this-page-does-not-exist | 1440 | tap target 59x36 < 44px | `a[a]` | this_page_does_not_exist-1440.png | medium | open |
| /this-page-does-not-exist | 1440 | tap target 146x36 < 44px | `a[a]` | this_page_does_not_exist-1440.png | medium | open |
| /this-page-does-not-exist | 1440 | tap target 76x36 < 44px | `a[a]` | this_page_does_not_exist-1440.png | medium | open |
| /this-page-does-not-exist | 1440 | tap target 76x36 < 44px | `a[a]` | this_page_does_not_exist-1440.png | medium | open |
| /this-page-does-not-exist | 1440 | tap target 52x36 < 44px | `a[a]` | this_page_does_not_exist-1440.png | medium | open |
| /this-page-does-not-exist | 1440 | tap target 61x36 < 44px | `a[a]` | this_page_does_not_exist-1440.png | medium | open |



## Key-page conditions

Keyboard drawers are covered by `tests/e2e/drawers.spec.js`. Loading, empty, and error states use route mocks in `tests/e2e/harness/auth.mjs` (`forceState`).

| Page | Condition | Open detector issues |
|---|---|---:|
| / | landscape 667x375 | 0 |
| / | prefers-reduced-motion | 0 |
| / | 200% root font | 1 |
| /start-project | landscape 667x375 | 0 |
| /start-project | prefers-reduced-motion | 0 |
| /start-project | 200% root font | 1 |
| /contact | landscape 667x375 | 0 |
| /contact | prefers-reduced-motion | 0 |
| /contact | 200% root font | 2 |
| /login | landscape 667x375 | 0 |
| /login | prefers-reduced-motion | 0 |
| /login | 200% root font | 0 |
| /dashboard | landscape 667x375 | 0 |
| /dashboard | prefers-reduced-motion | 0 |
| /dashboard | 200% root font | 0 |
| /dashboard/projects/6af5f82e69599ea17388faba | landscape 667x375 | 0 |
| /dashboard/projects/6af5f82e69599ea17388faba | prefers-reduced-motion | 0 |
| /dashboard/projects/6af5f82e69599ea17388faba | 200% root font | 0 |
| /admin/leads | landscape 667x375 | 0 |
| /admin/leads | prefers-reduced-motion | 0 |
| /admin/leads | 200% root font | 0 |
| /admin/settings | landscape 667x375 | 0 |
| /admin/settings | prefers-reduced-motion | 0 |
| /admin/settings | 200% root font | 0 |
