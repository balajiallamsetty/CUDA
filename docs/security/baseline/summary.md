# Baseline (Phase 0)

Branch: `hardening/production-ready`  
Date: 2026-11-07  
`npm ci`: not re-run (lockfile + `node_modules` already present)

| Command | Exit | Notes |
|---|---:|---|
| `npm run lint` | 0 | 9 warnings (8 react-hooks, 1 unused import) |
| `npm test` | 1 | 4/4 server suites fail: `Cannot find module '@vignak/shared'` |
| `npm run build` | (prior pass) | Vite build succeeded in audit session |
| `npm audit` | 1 | 22 vulns (5 critical) |

## Finding re-verification

| ID | Status | Evidence |
|---|---|---|
| SEC-001 | CONFIRMED | `workProjectService.js:182` unfiltered Activity; model has no visibility |
| SEC-002 | CONFIRMED | Admin bundle `Document.find` without `-storageKey` (~235) |
| SEC-003 | CONFIRMED | `dashboardService.js:67-88` unscoped overdue + all payments |
| SEC-004 | CONFIRMED | `auth.js` `sameSite: none` in prod; `urlencoded` enabled |
| SEC-005 | CONFIRMED | `env.js:25-33` hardcoded JWT fallback |
| SEC-006 | CONFIRMED | npm audit 22 issues |
| SEC-007 | CONFIRMED | HMAC over `JSON.stringify(req.body)` |
| SEC-008 | CONFIRMED | Reset/verify tokens in query strings |
| SEC-009 | CONFIRMED | MIME-only upload filter |
| SEC-010 | CONFIRMED | `confirmEmailVerification` ignores session user |
| SEC-011 | CONFIRMED | No SPA headers in `vercel.json` / `index.html` |
| SEC-013 | CONFIRMED | IP limiter only |
| SEC-014 | CONFIRMED | Vite already `127.0.0.1` — keep + document |
| QA-001 | CONFIRMED | `server/jest.config.js` no mapper |
| QA-002 | CONFIRMED | register validator min 8 vs service 12 |
| QA-003 | CONFIRMED | 8 useEffect warnings |
| QA-004 | CONFIRMED | reset URL `/admin/reset-password` |
| QA-005 | CONFIRMED | upload fetch bypasses 401 handler |
| QA-006 | CONFIRMED | CLIENT_URL localhost vs Vite 127.0.0.1 |
| QA-007 | CONFIRMED | RTL act() warnings |
