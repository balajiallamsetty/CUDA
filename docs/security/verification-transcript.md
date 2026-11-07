# Verification transcript — Network-tab leak (SEC-001)

**Date:** 2026-11-07  
**Method:** Jest + Supertest (`server/tests/hardening.test.js`) against `mongodb-memory-server`. No live two-browser Network-tab capture (production API health was previously 503). Secrets not present.

## Scenario

1. User A (`a@test.com`, role USER) owns a work project.
2. Staff creates an INTERNAL task titled `SECRET-TITLE` and an INTERNAL activity row.
3. User A `GET /api/auth/me/work-projects/:id` with session cookie.
4. User B (`b@test.com`) requests the same URL.

## Command

```bash
npm run test -w server -- --testPathPattern=hardening --testNamePattern="omits INTERNAL"
```

## Result (verbatim)

```
> server@1.0.0 test
> node --experimental-vm-modules ../node_modules/jest/bin/jest.js --runInBand --forceExit --testPathPattern=hardening --testNamePattern=omits INTERNAL

(node:30896) ExperimentalWarning: VM Modules is an experimental feature and might change at any time
PASS tests/hardening.test.js (9.963 s)
  SEC-001 activity visibility (Network-tab leak)
    √ omits INTERNAL task titles from the client project JSON (2975 ms)

Test Suites: 1 passed, 1 total
Tests:       11 skipped, 1 passed, 12 total
```

Assertions in `omits INTERNAL task titles from the client project JSON`:

- Status for A: **200**
- Serialized body **does not contain** `SECRET-TITLE`
- Serialized body **does not contain** `Internal task updated`
- `data.activity[]` entries have `visibility: CLIENT` only
- Forbidden keys (`passwordHash`, `storageKey`, `tokenHash`, `__v`) absent after DTO strip
- Status for B: **404**

This is the proof the client Network-tab leak of internal task titles is closed in application code. A live browser HAR against production remains **Not verified**.
