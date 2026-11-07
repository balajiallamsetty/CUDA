# Remediation report

**Branch:** `hardening/production-ready` (local commits; not pushed)  
**Date:** 2026-11-07  
**Tip:** run `git log -1` after the close-out commits on this branch.

## Verification (this session)

| Check | Result |
|---|---|
| `git status` (start) | Clean on `hardening/production-ready` @ `a5a92e2`. No `.env`, `node_modules`, `dist`, or `uploads` to commit |
| `npm ci` | Pass (792 packages) |
| `npm run lint` | Pass — 0 warnings (`eslint src --max-warnings 0`; `react-hooks/recommended` includes exhaustive-deps; no disables) |
| `npm run build` | Pass (Vite 6.4.5) |
| `npm test` | **Server 48 passed / 6 suites.** **Client 6 passed / 5 files** |
| `npm audit --omit=dev --audit-level=high` | Pass (exit 0). Remaining: 2 **moderate** `qs` via Express 4 |
| Secret scan | **gitleaks CLI not installed.** Used `node scripts/git-secret-scan.mjs` (`git log -p --all`). Output: `No high-confidence secret patterns in full git log -p --all.` |
| Semgrep `p/owasp-top-ten` | **Ran** (semgrep 1.184.0). After pinning Actions SHAs and `min-release-age=7`: **0 findings** |
| Playwright | **6 passed** on dedicated port **5174**, `reuseExistingServer: false` |
| Port 5173 | `netstat` showed `0.0.0.0:5173 LISTENING` PID **36936**. Process was gone on `tasklist` (stale/TIME_WAIT). **Not killed** (could not confirm it was this repo’s Vite). E2E used 5174 |

## Finding-by-finding

| ID | Status | Commit | Proof |
|---|---|---|---|
| QA-001 | Fixed | `e42457e` | Server suites load |
| SEC-001 | Fixed | `e488cc8` | `omits INTERNAL task titles from the client project JSON` |
| SEC-002 | Fixed | `e488cc8` | `strips storageKey from admin document bundle` |
| SEC-003 | Fixed | `b077d50` | dashboard payment gating tests |
| SEC-004 | Fixed | `f1ff84c` | CSRF Origin 403; CORS allowlist |
| SEC-005 | Fixed | `cc25b9e` | `requires a 32+ JWT_SECRET` |
| SEC-006 | Partial | `b5b8e99` | high+ audit clean; moderate `qs` remains |
| SEC-007 | Fixed | `e32dd48` | webhook HMAC tests |
| SEC-008 | Fixed | `a2f179a`, `4e985f1` | hash tokens; `rejects expired and reused reset tokens` |
| SEC-009 | Fixed | `1d5f09d` | path traversal test |
| SEC-010 | Fixed | `a2f179a` | verify-email bound to session |
| SEC-011 | Fixed | `9a762f8` | `scripts/check-security-headers.mjs` |
| SEC-013 | Fixed | `f2a5c23`, `3f8a986` | progressive delay + identical 401s |
| QA-002 | Fixed | `8ff0ca7` | 12-char password |
| QA-003 | Fixed | `8ba40b6` | exhaustive-deps enabled, 0 warnings |
| Phase 4 | Fixed | `5871594` + route-coverage commit | `sweeps.test.js` including `lists every Express route in forbidden-key or IDOR/auth sweeps` |
| JSON strip | Fixed | close-out | `res.json` runs `stripInternals` so list endpoints no longer leak `__v` |
| VG-001 | Needs owner | — | Render cold-start |
| VG-002 | Partial | — | Pattern scan clean; gitleaks **CLI** Not installed locally |
| Live SEC-001 HAR | **Not verified** | — | No production two-client capture |

## Playwright details

Smoke tests pass against CUDA copy (`CUDA Solutions`, `Create your account`). Catalog page `/solutions/web-services` still needs the API (`vite` proxy to `:5000`); the smoke test uses static `/start-project` instead. Vite logs `ECONNREFUSED 127.0.0.1:5000` during e2e because the API is not started — marketing pages still render.

## Remaining / accepted risks

- Ephemeral uploads on Render until S3/R2/Cloudinary.
- CSP `style-src 'unsafe-inline'`.
- Express 4 / `qs` moderate.
- In-memory login backoff (multi-instance needs Redis/Mongo).
- Gitleaks GitHub Action may fail on a **private** repo without a license.
- `min-release-age=7` in `client/.npmrc` needs npm ≥ 11.10; CI Node 20’s npm may warn.
- Owner: Atlas IP, secrets rotation, SMTP, activity migration, keep-warm.

## Production-ready?

**Code-suite checks in this close-out passed:** lint (0 warnings), build, 48+6 unit tests, route coverage, high+ audit, first-party secret scan, Semgrep 0 findings, Playwright 6/6 on 5174.

**Do not treat the product as fully production-ready** until owner ops (Atlas, SMTP, durable storage, Render keep-warm) and a green GitHub Actions run (Gitleaks license if private).

## MANUAL STEPS FOR THE OWNER

1. Review `hardening/production-ready`; do not force-push.
2. Rotate secrets if they ever leaked.
3. Render: `NODE_ENV=production`, `CLIENT_URL`, SMTP, JWT ≥32 chars.
4. Atlas: IP allowlist, least-privilege user, backups.
5. `node server/scripts/backfillActivityVisibility.js` on production Mongo.
6. Choose durable file storage.
7. Branch protection requiring CI; license Gitleaks if the repo is private.
8. Uptime ping `/api/health`.
9. Leave `VITE_API_URL` empty on Vercel.
10. Shared login backoff: Redis/Mongo if more than one API instance.
