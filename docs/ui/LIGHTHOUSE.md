# Lighthouse

Ran with `npx lighthouse` against the same-origin preview on `http://127.0.0.1:5174` (production client build, memory API). Performance is reported, not chased. Accessibility failures were fixed.

| URL | Form | Performance | Accessibility |
|---|---|---:|---:|
| `/` | mobile | 92 | 100 |
| `/` | desktop | 98 | 100 |
| `/dashboard` (USER session) | mobile | 92 | 100 |
| `/dashboard` (USER session) | desktop | 99 | 100 |
| `/admin/leads` | mobile | 90 | 100 |
| `/admin/leads` | desktop | 99 | 100 |

`/admin/leads` first scored accessibility 98 because the admin shell had no `main` landmark. After the outlet was wrapped in `<main id="main-content">`, mobile and desktop accessibility were remeasured at 100. The performance numbers for admin are from the run before that one-element change.

Phase 0 Lighthouse on the merge-base preview was **Not verified**.
