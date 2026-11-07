# Development

## Branch and commit

- Default hardening line: `hardening/production-ready`.
- UI/docs work: `ui-docs-polish`.
- Commits: `feat:`, `fix:`, `fix(ui):`, `style(ui):`, `docs:`, `test(ui):`, `test:`. Do not rewrite history. Do not push unless asked.

## Setup

```bash
npm ci
Copy-Item .env.example server/.env
# Node >= 20. CLIENT_URL=http://127.0.0.1:5173
npm run server   # terminal 1
npm run client   # terminal 2
```

## Quality gates (every logical batch)

```bash
npm run lint    # 0 warnings; exhaustive-deps on
npm run build
npm test
```

Optional: `npm run test:e2e` (Playwright **5174**, does not reuse 5173).

## Add a public page

1. Page component under `client/src/pages/`.
2. Route in the public router; keep `PublicLayout` skip-link/`main`.
3. Reuse Field/Button; 16px inputs; do not add API routes unless the server already has them.

## Add an API endpoint

1. Route file under `server/src/routes/` + validators.
2. Permission via `@vignak/shared` for admin.
3. Tests in `server/tests/` (authz, IDOR if resource-scoped).
4. Update [`api.md`](api.md). Do not treat `openapi.js` as complete.

## Do not

- Weaken CSP, CORS, or auth to make UI work.
- Run `seed:*` / `db:cleanup-users` against shared/prod data.
- Pick a LICENSE.
