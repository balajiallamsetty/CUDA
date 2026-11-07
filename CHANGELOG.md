# Changelog

## Unreleased — `ui-docs-polish`

- Documentation aligned to CUDA Solutions (README, env table, API, architecture, scripts, UI guide). LICENSE still **Owner decision**.
- Mobile-first layout/a11y: navbar drawer, dashboard/admin drawers, 16px/44px fields, stacked tables, `dvh`, skip-link already wired, reduced motion.

## `hardening/production-ready` (2026-11-07)

- Security: Activity CLIENT vs INTERNAL, `stripInternals` on `res.json`, CSRF Origin, JWT 32+, webhook HMAC, hashed reset tokens, path-safe downloads, verify-email bound to session, progressive login delay + IP limiter.
- Quality: exhaustive-deps, `--max-warnings 0`, route-coverage sweeps, IDOR tests, Playwright on port 5174.
- CI: Gitleaks + Semgrep without `continue-on-error`; Actions pinned to SHAs; `client/.npmrc` `min-release-age=7`.

## Open items (not this UI branch)

- LICENSE choice
- Atlas / SMTP / durable object storage (owner)
- Render keep-warm
- Gitleaks Action license on a private repo
- Multi-instance login delay (Redis/Mongo)
- Live HAR re-check of SEC-001
- Moderate `qs` / Express 4 (`npm audit fix --force` not used)
