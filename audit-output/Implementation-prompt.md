# CUDA Solutions implementation brief

Work on an isolated preview branch. Identify the deployed revision and compare it with this checkout. Preserve the logo, favicon, palette, tagline, valid deep links, service data, accessible names, account and inquiry flows. Limit changes to the findings below.

## High · SEO-001 · Crawler files advertise vignak.solutions

Evidence: Both files returned 200. The sitemap declaration and sampled loc elements reference the legacy host.

Implementation: 2–4 h

Acceptance: Generate both files from the approved production origin. Exclude account and unavailable routes unless deliberately indexable.

## High · SEO-002 · Missing page returns HTTP 200

Evidence: The audit-only missing URL showed Page not found with HTTP 200 on two visits.

Implementation: 4–8 h

Acceptance: Constrain rewrites to valid route patterns and serve the branded missing-page body with HTTP 404.

## High · SEC-001 · Production document lacks intended response headers

Evidence: Chrome GET and independent HEAD showed HSTS. Neither included CSP, X-Content-Type-Options, X-Frame-Options, Permissions-Policy or Referrer-Policy. Local vercel.json declares all five.

Implementation: 4–8 h

Acceptance: Reconcile the effective deployment config. Start CSP in report-only mode, inventory observed API and font origins, then enforce after staging checks.

## High · PRIV-001 · Retention section omits a time period or deletion criterion

Evidence: The section describes database access and cookies without saying how long enquiry or account data is kept.

Implementation: 4–12 h

Acceptance: Data owner should reconcile actual retention and backup expiry, publish periods or criteria by data category and provide a request channel.

## High · UI-001 · Hero button labels touch the borders

Evidence: 375 px and 1440 px screenshots show hero text flush with each button’s horizontal edges. Header button has visible inset.

Implementation: 1–2 h

Acceptance: Apply at least 12 px inline padding to the hero action variant. Preserve wrapping at narrow widths.

## High · CRO-001 · Hero asks visitors to choose among overlapping actions

Evidence: Header and hero repeat Start Your Project. Explore Project Assistance and Create Account appear alongside the hero primary action.

Implementation: 2–4 h

Acceptance: Keep one prominent project action and one guidance link in the hero. Keep registration available in account navigation.

## High · SEO-003 · Homepage title omits the flagship service

Evidence: Rendered title is CUDA Solutions. The H1 and description explicitly target technical project assistance.

Implementation: 1–2 h

Acceptance: Use Student Project Assistance | CUDA Solutions as the title and preserve the current audience-specific description.

## High · A11Y-001 · Escape leaves the menu open

Evidence: In two 375 px Chrome sessions aria-expanded remained true after pressing Escape. The repeat included a 500 ms settling delay.

Implementation: 2–4 h

Acceptance: Wire Escape to the shared close action and restore focus to the menu trigger.

Capture before-and-after response headers, sitemap validation, direct-load status, keyboard navigation and screenshots at 320, 375, 425, 768, 1024, 1280, 1440, 1920 and 2560 px. Exercise catalog, signup and inquiry delivery with synthetic staging data. Check browser policy reports for blocked required requests. Run existing lint, unit, build and browser regression suites. Record failures, owners and retest evidence by ID. Prepare reversible commits and a restore point for routing, headers and assets. Return a reviewable diff and preview evidence. Production deployment requires separate authorization.
