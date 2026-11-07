# Verification transcript — Network-tab leak (SEC-001)

**Date:** 2026-11-07  
**Method:** Jest + Supertest (`server/tests/hardening.test.js`) against `mongodb-memory-server`. No live Render session (API previously 503). Secrets not present.

## Scenario

1. User A (`a@test.com`, role USER) owns a work project.
2. Staff creates an INTERNAL task titled `SECRET-TITLE` and an INTERNAL activity row.
3. User A `GET /api/auth/me/work-projects/:id` with session cookie.
4. User B (`b@test.com`) requests the same URL.

## Result (test: `omits INTERNAL task titles from the client project JSON`)

- Status for A: **200**
- Serialized body **does not contain** `SECRET-TITLE`
- Serialized body **does not contain** `Internal task updated`
- `data.activity[]` entries have `visibility: CLIENT` only
- Forbidden keys (`passwordHash`, `storageKey`, `tokenHash`, `__v`) absent after DTO strip
- Status for B: **404**

Command:

```bash
npm run test -w server -- --testPathPattern=hardening
```

This is the proof the client Network-tab leak of internal task titles is closed in application code.
