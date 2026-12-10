# Testing

## Suites

| Suite | Command | Scope |
|---|---|---|
| Lint | `npm run lint` | Client and server ESLint (`--max-warnings 0`) |
| Server unit & API | `npm run test:server` | Jest + Supertest + `mongodb-memory-server` (security, IDOR, email verification, password policy, platform workflows, docs drift, seed guard) |
| Client unit | `npm run test:client` | Vitest + React Testing Library + jsdom (UI components, accessibility, auth/registration, navbar, empty states) |
| Combined unit | `npm test` | Runs server Jest then client Vitest |
| Security headers | `node scripts/check-security-headers.mjs` | Validates `vercel.json` CSP, HSTS, `no-referrer`, `noindex`, `no-store`, and constrained SPA rewrites |
| Git secret scan | `node scripts/git-secret-scan.mjs` | Scans full `git log -p --all` for high-confidence secret patterns |
| End-to-end & a11y | `npm run test:e2e` | Playwright on port `5174` against production `vite preview` + in-memory API across Chromium, WebKit, Firefox, iPhone 13, Pixel 7, and iPad |

## Notes

- Server tests automatically skip loading `server/.env` (`NODE_ENV === 'test'`) so local SMTP or Atlas settings never leak into test runs.
- Email verification and password reset mail tests use `setMailTransportForTests(...)` rather than sending real emails.
- `tests/e2e/a11y.spec.js` skips `/` and `/start-project` on headless Firefox due to an upstream Firefox axe-core `AxeBuilder` timeout; Chromium and WebKit execute all axe checks.
