# Lighthouse

Ran with `npx lighthouse` 13.6.0, categories performance and accessibility only, HeadlessChrome 150. Memory API. Merge-base client served from the `bb21881` worktree dist at `C:\Users\balaj\AppData\Local\Temp\cuda-lh-before` on `http://127.0.0.1:5274`. Current client served from `tests/e2e/harness/previewServer.mjs` on `http://127.0.0.1:5174`. Authenticated jobs logged in over `/api/auth/login` and passed `vignak_token` via `--extra-headers`. Scores are one run each; performance was recorded, not chased.

| URL | Form | Before (`bb21881`) Perf | Before A11y | After (this branch) Perf | After A11y |
|---|---|---:|---:|---:|---:|
| `/` | mobile | 82 | 96 | 88 | 100 |
| `/` | desktop | 97 | 96 | 91 | 100 |
| `/dashboard` (USER session) | mobile | 83 | 100 | 88 | 100 |
| `/dashboard` (USER session) | desktop | 98 | 100 | 99 | 100 |
| `/admin/leads` | mobile | 80 | 98 | 79 | 100 |
| `/admin/leads` | desktop | 97 | 98 | 98 | 100 |

JSON for this pair of runs lived under `%TEMP%\cuda-lh-before-reports` and `%TEMP%\cuda-lh-after-reports` (not committed). Accessibility 100 on after is from the current tree (admin `main` landmark and later UI fixes). Home desktop performance dropped 97 → 91 on this hardware; that was not investigated further.

An earlier close-out table (home mobile 92 / desktop 98, dashboard 92 / 99, admin 90 / 99 then a11y 100) was a previous after-only run on this branch and is superseded by the before/after pair above.
