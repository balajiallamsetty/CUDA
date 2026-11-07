# Responsive audit

**Method:** Playwright Chromium on port 5174. Public routes only.

**Dashboard/admin:** **Not verified** (API `:5000` down; no credentials invented).  
**WebKit / iPhone Safari / Android Chrome:** **Not verified**.  
**Lighthouse:** **Not verified**.

## Capture timing (honest)

The first 30s audit timed out. A later `RESPONSIVE_AUDIT=1` run (env still set) wrote `docs/ui/before/` **after** UI CSS had landed. Treat those PNGs as **post-polish**, not a true pre-CSS baseline. Representative copies: `docs/ui/after/` (home, start-project, contact, login × 360 / 768 / 1280).

## Detector notes after polish

| Page | Width | Issue | Severity |
|------|------:|-------|----------|
| `/` | 320–360 | Many in-content/footer **text links** report as &lt;44px (not the hamburger, which is 44px) | medium / accepted for body copy |
| `/this-page-does-not-exist` | 360 | Same class of text links | medium / accepted |

Overflow detector: no `scrollWidth > innerWidth` on the captured public matrix. Functional gate: `tests/e2e/responsive.spec.js` (360 / 768 / 1280, hamburger Escape).
