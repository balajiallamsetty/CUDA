# UI reference dossier

This file is the only source a downstream UI agent should need. It records what the codebase shows. It does not specify hues, palettes, or theme modes.

## 0. Document Control

- **Project name:** CUDA (package display name `vignak`; legal name in site constants: CUDA Solutions).
- **Type:** Marketing site plus authenticated client workspace plus staff operations console. Single web application.
- **Platform:** Desktop and mobile browsers. Responsive CSS. No native app shell found.
- **Framework / UI stack (names only):** React, Vite, React Router, Tailwind utility classes, CSS modules, shared CSS tokens. Express API and Mongoose models sit behind the UI. Package scope `@vignak/shared` holds roles, permissions, catalog, and status labels.
- **Audit date:** 2026-11-12.
- **Primary language:** English. No i18n catalog found.
- **Confidence:** High for routes, navigation, roles, and public/client copy that was read in source. Medium for admin form microcopy where only labels and toasts were extracted. Gaps are listed in Section 12.
- **Folders audited:** `client/src` (pages, components, layouts, routes, constants, data, styles, services, context), `client/public`, `shared`, `docs` where they name UI behavior, `README` if present was not the source of screen copy.
- **Skipped:** `node_modules`, `dist`, `build`, `.git`, lockfiles, minified bundles, test harness screenshots, Playwright specs except where they confirm a user-visible string already in product code.

## 1. Product Overview

- **Purpose:** CUDA Solutions presents Project Assistance for academic technical projects and a wider service catalog. Signed-in clients submit tracked requests and follow accepted work. Staff run leads, requests, projects, content, and users.
- **Problem solved:** Students and organizations need a structured intake (request, review, acceptance) and then a workspace for milestones, files, messages, quotations, payments, and deliverables. The public site explains services and collects untracked inquiries.
- **Audience:** B.Tech, B.E., and M.Tech students (default customer type Student); other customer types (individual, business, startup, college, institution, event organizer, organization); staff roles listed in Section 2.
- **Core value (from product copy):** Turn a project idea into a working technical project with guidance, development assistance, documentation support, and demo preparation. Support is explicitly not a guaranteed grade or college approval.
- **Brand name:** CUDA. Legal name: CUDA Solutions.
- **Tagline:** Where Ideas Become Excellence.
- **Tone:** Direct, instructional, cautious about claims. Frequent phrases: tracked request, intake status, not development progress, illustrative placeholders, coming soon. Older page files still say “Vignak Solutions” and “Vignak Talks”; those files are not mounted (Section 12).
- **Contact facts used in the shell:** email `cudasolutionstech@gmail.com`; phone and WhatsApp `+91 78427 04429`; address Vadlamudi, Guntur, Andhra Pradesh, India, pin 522213; Instagram `https://www.instagram.com/cudasolutions/#`; LinkedIn `https://www.linkedin.com/in/cuda-solutions-23ba23436/`. Website field is the placeholder `[INSERT OFFICIAL WEBSITE]` and the footer hides that link while the value contains `[INSERT`.

## 2. User Roles & Access Matrix

Roles from `shared/roles.js`. There is no separate “student” role. Students are `USER` with customer type `STUDENT` (the default).

| Role | Goal | Screens / features |
| --- | --- | --- |
| Anonymous | Learn and inquire | All public routes. Login, register, forgot/reset password, admin login. Cannot open `/dashboard` or `/admin` except login. |
| USER | Submit and track work | `/dashboard` and child routes. Staff roles are redirected away from `/dashboard` to `/admin/dashboard`. Commercial nav (Deliverables, Quotations, Payments) is hidden for customer type Student unless overview data already contains those records. “Browse services” is inserted for non-students. |
| SALES | Pipeline | Staff shell. Permissions gate nav items. Typical: leads and inquiries. |
| STAFF | Delivery | Staff shell. Assigned work, leads, service requests, client projects, inquiries, per `ROLE_PERMISSIONS`. |
| CONTENT_MANAGER | Publish | Staff shell. Portfolio and talks management when those permissions are granted. |
| ADMIN | Operate the platform | Staff shell including users and settings when permissions match. |
| SUPER_ADMIN | Full operations | Same shell; permission set is the superset used by `RequirePermission`. |

Exact permission keys live in `shared/permissions.js`. The UI hides admin nav items the user cannot access. A missing permission on a route shows the permission gate, not the page. [INFERRED] The gate copy is the `RequirePermission` fallback; if that component only returns null, the screen is blank rather than a dedicated denial page. Confirm in Section 12.

Staff detection: `isStaffRole` is true for SUPER_ADMIN, ADMIN, STAFF, CONTENT_MANAGER, SALES. USER permissions list is empty.

## 3. Information Architecture

### Sitemap

Public (`PublicLayout`):

- `/` Home
- `/project-assistance` Project Assistance
- `/project-assistance/:domain` Domain landing
- `/about` About
- `/services` Services catalog
- `/services/coming-soon` Coming soon (`?service=` optional slug)
- `/services/:slug` Service detail
- `/talks` Talks
- `/talks/:slug` Talk detail
- `/portfolio` Portfolio
- `/portfolio/:slug` Portfolio detail
- `/contact` Contact
- `/start-project` General inquiry
- `/privacy` Privacy
- `/terms` Terms
- `/login` Log in
- `/register` Create account
- `/forgot-password` Forgot password
- `/reset-password` Reset password (token in URL hash `#token=`)
- `/admin/login` Admin sign-in
- `/%admin` and the soft-hyphen path `\u00ADmin` also render admin login
- `*` Not found

Redirects (no page of their own):

- `/solutions` → `/services`
- `/solutions/web-services` → `/services/web-development`
- `/solutions/custom-digital-solutions` → `/services/business-startup-digital`
- `/customized` → `/services`
- `/solutions/customized-gifts` → `/services/customized-gifts-conference-kits`
- `/solutions/conference-kits` → `/services/customized-gifts-conference-kits`
- `/admin` → `/admin/dashboard`

Client workspace (`ProtectedRoute` + `DashboardLayout`). Staff users hitting these routes are sent to `/admin/dashboard`.

- `/dashboard` Overview
- `/dashboard/requests` My requests
- `/dashboard/requests/new` New request (`?service=` slug)
- `/dashboard/requests/:id` Request detail
- `/dashboard/projects` My projects
- `/dashboard/projects/:id` Project workspace
- `/dashboard/notifications` Notifications
- `/dashboard/profile` Profile
- `/dashboard/payments` Payments
- `/dashboard/quotations` Quotations
- `/dashboard/deliverables` Deliverables
- `/dashboard/support` Support

Staff console (`ProtectedRoute` + `AdminShell` + `RequirePermission`):

- `/admin/dashboard` Dashboard
- `/admin/assigned` Assigned work
- `/admin/leads` Leads
- `/admin/leads/:id` Lead detail
- `/admin/service-requests` Service requests
- `/admin/service-requests/:id` Service request detail
- `/admin/work-projects` Client projects
- `/admin/work-projects/:id` Client project detail
- `/admin/services` Service definitions
- `/admin/inquiries` Inquiries
- `/admin/inquiries/:id` Inquiry detail
- `/admin/projects` Portfolio (admin)
- `/admin/projects/new` New portfolio item
- `/admin/projects/:id` Edit portfolio item
- `/admin/talks` Talks (admin)
- `/admin/talks/new` New talk
- `/admin/talks/:id` Edit talk
- `/admin/users` Users
- `/admin/settings` Settings

### Primary navigation (public header)

Order from `NAV_LINKS`. No icon glyphs; text links. Desktop links from the `lg` breakpoint upward. Below that, a menu button opens a panel.

1. Home → `/`
2. Project Assistance → `/project-assistance`
3. Services → `/services`
4. Portfolio → `/portfolio`
5. Talks → `/talks`
6. About → `/about`
7. Contact → `/contact`

Utility in the same header, after the links:

- Logged out: “Start Your Project” → `/start-project`; “Log in” → `/login`.
- Logged in, non-staff: “Dashboard” → `/dashboard` (hidden below `sm`), “Log out”.
- Logged in, staff: “Admin” → `/admin/dashboard` (hidden below `sm`), “Log out”.
- Menu button (below `lg`): accessible name “Open menu” / “Close menu”. Controls `#mobile-nav`. Panel label “Mobile”.

Skip link: “Skip to content” targets `#main-content`.

Logo link `aria-label` is the legal name CUDA Solutions. Destination `/`.

### Dashboard navigation

Built by `dashboardNavForUser`. Descriptions are the `hint` strings stored with each item.

Staff user who somehow sees this nav:

1. Admin dashboard — `/admin/dashboard`
2. Assigned work — `/admin/assigned`

Client, student (default):

1. Overview — `/dashboard` — “What is happening now”
2. Requests — `/dashboard/requests` — “Intake status before acceptance”
3. Projects — `/dashboard/projects` — “Active work after acceptance”
4. Deliverables, Quotations, Payments only if the user is not a student **or** overview already has those records
5. Notifications — `/dashboard/notifications`
6. Profile — `/dashboard/profile`
7. Support — `/dashboard/support`

Non-student clients also get “Browse services” → `/services` inserted after Overview.

Header actions: logo, “Site” (public home), “Log out”, and “Menu” below the large breakpoint. Drawer id `#dashboard-nav`.

### Admin navigation

Permission-filtered, in this order:

1. Dashboard → `/admin/dashboard`
2. Assigned work → `/admin/assigned`
3. Leads → `/admin/leads`
4. Service Requests → `/admin/service-requests`
5. Client projects → `/admin/work-projects`
6. Services config → `/admin/services`
7. Inquiries → `/admin/inquiries`
8. Portfolio → `/admin/projects`
9. Talks → `/admin/talks`
10. Users → `/admin/users`
11. Settings → `/admin/settings`

Sidebar brand: “CUDA Admin”. Links: “View site”, “Log out”. Top bar below the large breakpoint: “Operations” and “Menu”. Drawer id `#admin-nav` stays in the document and is translated off-canvas when closed. User name and role render in the shell.

### Footer

- Brand block: legal name, tagline, address lines, email `mailto:`, phone `tel:`, WhatsApp `https://wa.me/`.
- Explore: same destinations as primary nav (Home through Contact).
- Account: Start Your Project, Log in or Dashboard, Privacy, Terms.
- Bottom line: copyright line using the legal name and the current year. Social: Instagram, LinkedIn. Website link omitted while the site URL contains `[INSERT`.

### Auth / guard rules

- Public routes: no session required.
- `/dashboard/*`: session required. While the session is unknown, the gate shows “Checking session…”. Staff roles redirect to `/admin/dashboard`.
- `/admin/*` except the login aliases: session required and a permission check per route. Unauthenticated users go to login.
- Login success sends the user to the `next` query when `safeRedirect` allows it, otherwise dashboard or admin dashboard by role.
- Register accepts `?next=` and, after account creation, can continue into a selected service request.
- Reset password reads `#token=` then clears the hash. The token is kept in `sessionStorage` under `cuda.resetToken` so a strict-mode remount does not lose it. Submit stays disabled with “Missing reset token.” when no token exists.
- Profile email verification reads `#verify=` on `/dashboard/profile`.

## 4. Global UI System (NON-COLOR ONLY)

### Shells

- **Public:** sticky header, height 72px (`--nav-height`), main landmark `#main-content`, footer. Horizontal padding uses the safe-area inset on the header. Content max width 1440px (`--container` / `max-w-container`). Page heroes use an eyebrow, an h1, and a lead paragraph.
- **Dashboard:** top bar (logo, Site, Log out, Menu). At `lg` and up, a fixed side column about 220px. Below that, the nav is a drawer. Main is the page content.
- **Admin:** at `lg` and up, a sticky sidebar. Below that, the sidebar is an off-canvas drawer. Top bar reads “Operations” and “Menu”. The outlet is `<main id="main-content">`. The sidebar scrolls (`overflow: auto`) so “View site” remains inside the sidebar.

### Typography

- Sans: `"DM Sans"`, then `Segoe UI`, then generic sans.
- Display: `"Instrument Serif"`, then `Georgia`, then generic serif. Used for marketing headlines.
- Scale tokens: `--text-5xl` is `clamp(2.75rem, 6vw, 4.25rem)`. Headings in pages typically use a large display size on marketing pages and `!text-3xl` on workspace pages. Section titles step down. Eyebrows and badges use the extra-small size (0.75rem), often uppercase with tracking.
- Line heights: tight 1.15, snug 1.35, normal 1.6.
- Weights observed: semibold on buttons, nav, and card titles; regular body.

### Spacing, grid, shape, elevation

- Space tokens: 0.25, 0.5, 0.75, 1, 1.5, 2, 3, 4, 6 rem.
- Radii: 6px, 10px, 16px. Cards often use a larger rounded corner (`rounded-2xl` in utilities).
- Elevation: three shadow steps (small, medium, large) plus utility names `shadow-soft`, `shadow-card`, `shadow-lift`. Marketing cards lift slightly on hover (`hover:-translate-y-0.5`). Buttons lift 1px on hover when enabled.
- Grids: `grid-2`, catalog grids that become 2 columns at `sm` and 5 at `lg` on the home value row. Footer becomes three columns at `md` with the first column wider.
- Breakpoints: custom `xs` 480px. Tokens `--bp-sm` 480, `--bp-md` 768, `--bp-lg` 1024, `--bp-xl` 1280. Utility prefixes `sm` / `md` / `lg` / `xl` follow Tailwind defaults (640 / 768 / 1024 / 1280) because only `xs` is overridden. [INFERRED] Default Tailwind values apply because `screens` in the config only adds `xs`.
- Density: marketing pages are spacious (hero padding, section rhythm). Workspace pages are denser (3xl titles, cards, tables).
- Motion: `riseIn` moves content up 16px while fading in, 0.65s. Button transition 150ms. Scroll behavior smooth. Drawer and table behavior must remain usable when motion is reduced. [UNKNOWN] Whether a `prefers-reduced-motion` rule exists in CSS was not confirmed in this pass.
- Images: `img { max-width: 100% }`. Grid children use `min-width: 0` so wide images do not force horizontal scroll.
- Data tables: real `<table>` at 768px and up. Below 768px, rows stack and each cell shows its `data-label`. Cells use overflow wrap.

### Iconography

No icon font or icon component library is imported. The menu control is a button, not an icon set. Brand marks are image files (Section 9). Status is text and badges, not pictograms.

### Reusable components

| Name | Purpose | Variants / behavior | Where used |
| --- | --- | --- | --- |
| Button | Actions and links | `primary` (default), `secondary`, `outline`, `ghost`, `inverse`, `outlineInverse`, `danger`, `success`. Sizes `sm`, `md`, `lg`. Min height 44px. Disabled: reduced opacity, no lift. `as` can be a router link. | Across pages |
| Input, Textarea, Select (`Field`) | Form controls | Label wraps the control. Optional `hint` sits with the label. `error` string renders with the field. | All forms |
| Card | Grouped content | Default surface card | About, inquiry success, many sections |
| Badge | Status chip | Tones: accent, neutral, success, warn, danger (semantic names only) | Lists and detail headers |
| DataTable | Tabular data | Caption “Data table” when used. Stacks under 768px. | Admin lists |
| FilterBar | Filter row | Wraps search and selects | Leads, inquiries |
| Pagination | Page controls | Moves list pages | Admin lists that page |
| StatCard | Metric tile | Label plus value | Admin dashboard |
| Modal | Dialog | Escape closes. Close control labeled “Close”. | Confirmations that opt in |
| Toast / useToast | Transient feedback | `push(message, 'success' \| 'error')` | Forms and mutations |
| Loading | Wait state | Default label “Loading…”. Callers may pass another label (“Loading services…”, “Loading dashboard…”). | Lists and details |
| EmptyState | No data | Title, optional description, optional action | Lists |
| ErrorState | Failure | Default title “Something went wrong”. Optional description. Retry button “Try again” when `onRetry` is set. | Fetch failures |
| Section, Container | Page rhythm | Section `tone="elevated"` is a layout variant. Container `narrow` vs default. | Marketing pages |
| Navbar, Footer | Public chrome | See Section 3 | PublicLayout |
| Logo | Brand image | The footer uses the horizontal wordmark file named in Section 9 for filled bars. | Header, footer, shells |
| PageMeta | Document title and description | Sets `<title>` and meta description from `title`, `description`, `path` | Every page |
| ServiceDetail | Catalog sections | Headings: “The problem”, “Our solution”, “Services”, “Who it is for”, “Benefits”, “Process” | Service detail |
| ServiceRequestForm | Tracked intake | Submit “Submit request” / “Submitting…”. Domain hint and technology hint below. | New request, service pages that are live |
| ProtectedRoute | Session gate | “Checking session…” | Dashboard and admin |
| RequirePermission | Permission gate | Hides or blocks the outlet | Admin routes |
| ErrorBoundary | Render crash | “Something went wrong” / “Please refresh the page. If this continues, contact support.” | App root |
| PublicLayout, DashboardLayout, AdminShell | Shells | Drawers: focus moves in, returns to the trigger, Escape closes, Tab wraps, outside content is inert, body scroll locks, `aria-modal` when open. | Route groups |

### Standard patterns

- Primary action is the default button. Secondary and ghost sit beside it. Destructive actions use the danger variant. Inverse and inverse-outline are for the filled marketing hero.
- Required fields use the HTML `required` attribute. Client validation also toasts specific sentences (Section 10).
- Empty and error blocks are centered stacks: heading, sentence, one button.
- Lists that fail to load show `ErrorState` with the API message or a page-specific sentence (“Unable to load requests”, “Portfolio unavailable”, “Talks unavailable”).

### Accessibility observed

- Skip link, main landmark, nav `aria-label="Primary"`.
- Menu buttons expose expanded state and `aria-controls`.
- Project tabs: `role="tablist"` named “Project sections”, arrow-key movement, only the selected tab is in the tab order.
- Password rule list is `aria-live="polite"`.
- Honeypot on the general inquiry form: visually hidden, `aria-hidden`, `tabIndex={-1}`, name `company_website`.
- Inputs set `autoComplete` and `inputMode` on email, tel, and name fields.
- Focus ring on buttons and fields (a ring token exists; hue omitted).

## 5. Screen-by-Screen Specification

### 5.1 Home

- **Route / Source:** `/` — `client/src/pages/HomePage.jsx`
- **Purpose:** Introduce Project Assistance and point to services, samples, and account creation.
- **Access:** Public.
- **Entry / exits:** Logo and Home. Exits: Project Assistance, portfolio, services, start project, register, category filters, sample cards.
- **Layout:** Hero, value cards (five), audience band, sample directions with filter, “Beyond Project Assistance”, FAQ, closing band.
- **Content, verbatim:**
  - Hero uses `PROJECT_ASSISTANCE` copy: “Turn your project idea into a working technical project.” Supporting line: “Technical guidance, development assistance, documentation support, and demo preparation for B.Tech, B.E., and M.Tech students.”
  - Buttons: “Start Your Project”, “Explore Project Assistance”, and where the home adds them: “Learn more”, “Create Account”.
  - “A clear path from idea to demo-ready project.”
  - “Built for students who need technical project support.”
  - “Sample project directions”
  - “View portfolio”
  - “Beyond Project Assistance.”
  - “Browse all services”
  - “Structured help without over-promising outcomes.”
  - “Common questions”
  - “Ready to start your project?”
  - Meta description: “CUDA Solutions helps B.Tech, B.E., and M.Tech students with project guidance, development assistance, documentation, and demo preparation.”
  - Sample caption when items are placeholders: “Illustrative placeholders until published case studies are available.”
  - When published: “Published work from CUDA Solutions.”
  - Side notes on the page: “Web & digital” / “Sites and applications for teams beyond academic projects.” “AI solutions” / “Custom AI systems with measured results — no invented accuracy claims.” “Talks” / “Sessions on technology, careers, and practical building.” “Clear intake” / “Submit requirements once, track request status, then move into a real project.” “Transparent progress” / “Milestones and progress come from delivery state — not marketing CRM labels.” “Broader ecosystem” / “Project Assistance is flagship today; web, talks, and future services share one platform.”
- **Data:** Portfolio cards from the API when available, else `PORTFOLIO_PLACEHOLDERS`. Filter chips are category titles from `projectCategories.js` plus an “all” chip.
- **Forms:** None.
- **Actions:** Filter buttons set the visible category. Cards link to `/portfolio/:slug`.
- **States:** Loading uses the shared “Loading…” suspense fallback while the route chunk loads. Portfolio block can show the illustrative caption when the API has no published work.
- **Responsive:** Hero stacks. Value grid: 1 column, 2 at `sm`, 5 at `lg`.
- **Notes:** Category style fields in the data file are omitted from this dossier.

### 5.2 Project Assistance

- **Route / Source:** `/project-assistance` — `client/src/pages/ProjectAssistancePage.jsx` plus `client/src/data/projectAssistance.js`
- **Purpose:** Explain the flagship service and start intake.
- **Access:** Public.
- **Entry:** Nav, home, about. **Exits:** register, start-project, domain pages, contact.
- **Content, verbatim:**
  - Title meta: “Project Assistance for B.Tech & M.Tech Students”
  - Description: “Final-year B.Tech, B.E., and M.Tech project assistance — guidance, development support, documentation, and demo preparation from CUDA Solutions.”
  - H1 from data: “Turn your project idea into a working technical project.”
  - Lead: “Technical guidance, development assistance, documentation support, and demo preparation for B.Tech, B.E., and M.Tech students.”
  - Page heading observed: “Technical help for academic projects that need to ship.”
  - Buttons: “Start Your Project”, “See sample directions”, “Create Account / Submit”, “General inquiry (not tracked)”.
  - “Who it’s for”
  - “Categories we actively support”
  - “How it works”
  - “What you receive”
  - “Support and outputs that help you finish a working academic project — not a guaranteed grade.”
  - “Sample project directions”
  - “Illustrative placeholders — not claimed as live client case studies.”
  - “FAQs”
  - “Submit your project requirement”
  - Ecosystem note: “Project Assistance is our focus today. CUDA Solutions continues to grow other services and future ecosystem products — introduced carefully when ready.”
- **Value cards:** Project Guidance; Technical Development; AI / ML Assistance; Documentation Support; Presentation & Demo. Bodies are in `projectAssistance.js` (Section 8).
- **Process:** Create your account; Submit your requirement; Discuss & plan; Build with guidance; Test & refine; Document & present.
- **Audiences:** “B.Tech / B.E. 4th-year students”; “M.Tech students”; “Students needing academic project development help”; “Students seeking technical consultation and demos”.
- **FAQs:** four questions and answers in Section 8.
- **Forms:** None on this page. CTAs leave the page.
- **States:** Static. Samples fall back to placeholders.

### 5.3 Domain landing

- **Route / Source:** `/project-assistance/:domain` — `client/src/pages/DomainLandingPage.jsx`
- **Purpose:** A category page for one Project Assistance domain.
- **Access:** Public.
- **Data:** Domain label from `PA_DOMAIN_LABELS`. Related placeholders filtered by domain.
- **Content:** [UNKNOWN] Exact heading template was not fully transcribed. The page uses the domain label, a lead, and placeholder cards. Resolve by reading `DomainLandingPage.jsx` before visual design of this screen.
- **Exits:** Back to Project Assistance, portfolio detail, start project.

### 5.4 About

- **Route / Source:** `/about` — `client/src/pages/AboutPage.jsx`
- **Access:** Public.
- **Content, verbatim:**
  - Eyebrow: “About CUDA Solutions”
  - H1: “A company built to connect technology with human progress.”
  - Lead: “Today our primary focus is Project Assistance for B.Tech, B.E., and M.Tech students. We also support digital systems, campus experiences, and conversations for institutions and teams.”
  - Button: “Explore Project Assistance”
  - Section “Our approach”
  - “Craft over clutter” — “We prefer precise products and honest communication over noisy marketing. Every page, kit and talk should earn attention.”
  - “Foundations first” — “Phase 1 establishes secure, expandable systems. Future products — including Joy Box and broader ecosystem tools — will build on this base rather than replacing it.”
  - Section “What guides us”
  - “Respect for students, professionals and institutions as real people — not metrics.”
  - “Technology that is maintainable, secure and ready to expand.”
  - “Experiences that feel premium without becoming inaccessible.”
  - “Clear partnerships with campuses, startups and established businesses.”
  - Buttons: “Start Your Project”, “Contact”
  - Meta description: “Learn about CUDA Solutions — connecting technology with human progress through digital systems and meaningful conversations.”

### 5.5 Services catalog

- **Route / Source:** `/services` — `client/src/pages/ServicesCatalogPage.jsx`
- **Access:** Public.
- **Content:**
  - Meta title “Services”
  - Description: “Project Assistance and the full CUDA Solutions service catalog — web, AI, campus, events, and more.”
  - H1: “One platform. Multiple service lines.”
  - Loading: “Loading services…”
  - Empty: “No services published” / “Check back soon.”
  - Card action text includes “Request” and the service title.
- **Data:** Catalog from the API, titles and summaries from `SERVICE_CATALOG` (Section 7). Live request CTAs only for slugs in `liveServices.js`: `project-assistance` and `web-development`. Others route toward coming soon.
- **Actions:** Open `/services/:slug` or coming soon.

### 5.6 Coming soon

- **Route / Source:** `/services/coming-soon` — `client/src/pages/ComingSoonPage.jsx`
- **Access:** Public.
- **Content:**
  - Eyebrow “Services”
  - H1 “Coming soon”
  - If `?service=` matches a known slug: “Our team is preparing {title}. We will open requests for this service when it is ready.”
  - Else: “Our team is preparing this service. We will open requests when it is ready.”
  - “Meanwhile, Project Assistance and Web Development & Digital Solutions are available to start today.”
  - Buttons: “Browse services”, “Project Assistance”, “Web Development”
  - Meta: “This CUDA Solutions service is being prepared. Project Assistance and Web Development are available now.”
- **Titles by slug:** AI Solutions; AI Automation; AI Chatbots; AI Voice / Calling Agents; CRM & Business Automation; Student / Campus Solutions; Event Management & Conferences; TED Talks / Speaking Events; Customized Gifts & Conference Kits; Joy Box; Business & Startup Digital Solutions. Unknown slugs are shown with hyphens replaced by spaces.

### 5.7 Service detail

- **Route / Source:** `/services/:slug` — `client/src/pages/ServiceDetailPage.jsx`, `ServiceDetail`, catalog entry
- **Access:** Public.
- **Layout:** Hero with title and summary, then `ServiceDetail` sections, then a request panel when the service is live.
- **Content:** Section labels “The problem”, “Our solution”, “Services”, “Who it is for”, “Benefits”, “Process”. Button “Request this service” (inverse outline on the hero). Live services embed `ServiceRequestForm` for signed-in users or send anonymous users to register/login. Non-live services point at coming soon.
- **Notes:** Field lists for Project Assistance and Web Development are in Section 7. Extra fields on later catalog entries were not fully copied; see Section 12.

### 5.8 Talks

- **Route / Source:** `/talks` — `client/src/pages/TalksPage.jsx`
- **Access:** Public.
- **Content:**
  - H1 area: “Conversations that connect technology, learning and people.”
  - Meta description: “Conversations that connect technology, learning and people — on campus and online.”
  - Error: “Unable to load talks” / “Talks unavailable”
  - Empty: “No talks published yet” / “Check back soon for upcoming conversations.”
- **Data:** API list. Static `client/src/data/talks.js` is not imported by pages. [INFERRED] It is unused sample content. Sample titles are still listed in Section 8 so they are not lost.

### 5.9 Talk detail

- **Route / Source:** `/talks/:slug` — `client/src/pages/TalkDetailPage.jsx`
- **Access:** Public.
- **Content:** “Talk not found” when missing. Speaker block labeled “Speaker”. When status is `COMPLETED`, a “Recording” region if a video URL exists. When registration is open (`REGISTRATION_OPEN`): “Registration” / “Share your details to register for this talk.”
- **Form:**

| Field | Label | Type | Required | Default | Validation | Error message |
| --- | --- | --- | --- | --- | --- | --- |
| name | Name | text | yes | empty | present | [UNKNOWN] exact inline string; toast “Registration failed” |
| email | Email | email | yes | empty | valid email | “Enter a valid email” |
| phone | Phone | tel | [UNKNOWN] | empty | | |
| organization | Organization | text | [UNKNOWN] | empty | | |
| notes | Notes | textarea | [UNKNOWN] | empty | | |

- **Actions:** Submit shows “Submitting…” then “Register”. Success toast “Registration successful.” Failure toast “Registration failed”.
- **States:** Not found; registration closed when status is not open.

### 5.10 Portfolio

- **Route / Source:** `/portfolio` — `client/src/pages/PortfolioPage.jsx`
- **Access:** Public.
- **Content:**
  - Title “Portfolio”
  - “Sample project directions and published work from CUDA Solutions project assistance.”
  - “Illustrative samples for marketing — replace with published case studies when ready.”
  - “Published projects from CUDA Solutions.”
  - Error: “Unable to load projects” / “Portfolio unavailable”
- **Data:** API projects, else `PORTFOLIO_PLACEHOLDERS`. Filter “all” plus category ids. Image fallback `/portfolio/placeholder-web.svg`.
- **Actions:** Filter; card navigates to `/portfolio/:slug`. Hover lifts the card.

### 5.11 Portfolio detail

- **Route / Source:** `/portfolio/:slug` — `client/src/pages/PortfolioDetailPage.jsx`
- **Access:** Public.
- **Content:** “Project not found” / “This project may be unpublished or the link is incorrect.” Illustrative items show “Portfolio sample from Vignak Solutions.” Headings “Problem” and “Challenge”. Body fields: description, challenge, solution, results, technologies, client.
- **Notes:** The “Vignak Solutions” sentence conflicts with the CUDA Solutions brand. Recorded as a conflict in Section 12.

### 5.12 Contact

- **Route / Source:** `/contact` — `client/src/pages/ContactPage.jsx`
- **Access:** Public.
- **Content:** “Tell us what you are working on.” Success state “Message received” with “Send another message”.
- **Form:**

| Field | Label | Type | Required | Default | Validation | Error message |
| --- | --- | --- | --- | --- | --- | --- |
| name | Name | text | yes | empty | non-empty | field `error` (exact string [UNKNOWN] if not the toast) |
| email | Email | email | yes | empty | email | |
| phone | Phone | tel | no | empty | | |
| subject | Subject | text | yes | empty | | |
| message | Message | textarea | yes | empty | | |

- **Actions:** Success toast “Message sent successfully.” Error toast “Unable to send message.” or the API message.

### 5.13 Start project (general inquiry)

- **Route / Source:** `/start-project` — `client/src/pages/StartProjectPage.jsx`
- **Access:** Public. This path is not a tracked request.
- **Content:**
  - “Share a brief. We will follow up.”
  - “Start a tracked request”
  - Meta: “Send a general inquiry to CUDA Solutions. For tracked Project Assistance, create an account and submit a service request.”
  - Success card: “Inquiry received” with actions “Create account”, “Start tracked request”, “Contact”, “Submit another inquiry”.
- **Form:**

| Field | Label | Type | Required | Default | Validation | Error message |
| --- | --- | --- | --- | --- | --- | --- |
| name | Name | text | yes | empty | | `errors.name` |
| email | Email | email | yes | empty | valid email | “Enter a valid email” |
| phone | Phone | tel | no | empty | | |
| organization | Organization | text | no | empty | | |
| organizationType | Organization type | select | no | “Select…” | College, Business, Startup, Individual, Nonprofit, Other | |
| service | Service | select | yes | “Select…” | Project Assistance, Website, Web Application, AI Solution, Automation, Customized Gifts, Conference Kit, Event, Vignak Talks, Other | `errors.service` |
| description | Description | textarea | yes | empty | hint: “Goals, audience, timeline constraints, and anything we should know.” | |
| budget | Budget | select | no | “Select…” | Under ₹25,000; ₹25,000 – ₹75,000; ₹75,000 – ₹2,00,000; ₹2,00,000 – ₹5,00,000; Above ₹5,00,000; Not sure yet | |
| timeline | Timeline | select | no | “Select…” | ASAP; 2–4 weeks; 1–2 months; 3+ months; Flexible | |
| preferredContactMethod | Preferred contact method | select | no | “Select…” | Email, Phone, WhatsApp | |
| company_website | (none, honeypot) | text | no | empty | hidden | |

- **Actions:** “Submitting…” / “Submit general inquiry”. Toast “General inquiry submitted.” or “Unable to submit inquiry.”

### 5.14 Privacy

- **Route / Source:** `/privacy` — `client/src/pages/PrivacyPage.jsx`
- **Access:** Public.
- **Content:** Eyebrow “Legal”. H1 “Privacy Policy”. Lead “How CUDA Solutions handles information you share through our website and forms.”
  - “Information we collect” — “When you contact us or start a project, we collect details you submit such as name, email, phone, organization, and project information. Technical metadata such as IP address and user agent may be stored for security and abuse prevention.”
  - “How we use information” — “We use enquiry data to respond to requests, qualify opportunities, improve our services, and protect our systems. We do not sell personal information.”
  - “Retention and security” — “Data is stored in secured databases with access limited to authorized roles. Authentication for staff tools uses hashed passwords and HttpOnly session cookies.”
  - “Contact” — “Privacy questions: cudasolutionstech@gmail.com”

### 5.15 Terms

- **Route / Source:** `/terms` — `client/src/pages/TermsPage.jsx`
- **Access:** Public.
- **Content:** Eyebrow “Legal”. H1 “Terms of Use”. Lead “Guidelines for using the CUDA Solutions website and related services.”
  - “Acceptance” — “By using this website, you agree to use it lawfully and respectfully. Project engagements are governed by separate proposals or agreements when scoped.”
  - “Content” — “Site content is provided for informational purposes. Portfolio and talks materials may be illustrative and updated over time.”
  - “Inquiries” — “Submitting a form does not create a binding contract. We will confirm next steps after reviewing your enquiry.”
  - “Contact” — “Questions about these terms: cudasolutionstech@gmail.com”

### 5.16 Log in

- **Route / Source:** `/login` — `client/src/pages/LoginPage.jsx`
- **Access:** Public.
- **Content:** “Log in”. “Log in to your CUDA Solutions account.”
- **Form:** Email (required, `autoComplete="username"`), Password (required, `autoComplete="current-password"`). No extra client format rules on this screen. Submit “Signing in…” / “Log in”.
- **Actions:** POST `/api/auth/login` with `{ email, password }`. Cookie name `vignak_token` (HttpOnly, SameSite Lax). Toast “Welcome back.” or “Login failed” or the API message. Links to register and forgot password. [UNKNOWN] Exact link sentences beside the form were not copied in this pass; destinations are `/register` and `/forgot-password`.

### 5.17 Create account

- **Route / Source:** `/register` — `client/src/pages/RegisterPage.jsx`
- **Access:** Public.
- **Content:** “Create your account” / “Create Account”. “Create a CUDA Solutions account to submit project assistance requests and track status.” If `next` is a request path: “After you create an account, we will take you to your selected service request form.” Also: “Submit a tracked service request and follow progress in your dashboard.”
- **Form:**

| Field | Label | Type | Required | Default | Validation | Error message |
| --- | --- | --- | --- | --- | --- | --- |
| name | Full name | text | yes | empty | | |
| email | Email | email | yes | empty | | |
| customerType | I am a | select | no | Student [INFERRED] default is the first customer type, STUDENT | labels in Section 7 | |
| phone | Phone | tel | no | empty | | |
| institution | Institution / organization | text | no | empty | | |
| course | Course | text | no | empty | placeholder “B.Tech CSE” | |
| year | Year | select | no | “Select year” | 4th Year; M.Tech; Other | |
| password | Password | password | yes | empty | hint on the label: “8+ characters with upper, lower, number, and special character”. Checklist below. | toast uses 12-character rule (Section 12 conflict) |
| passwordConfirm | Confirm password | password | yes | empty | must match | “Passwords do not match.” |

- **Password checklist (verbatim):** “At least {MIN} characters” where MIN is 12; “One uppercase letter (A–Z)”; “One lowercase letter (a–z)”; “One number (0–9)”; “One special character”. Each row is prefixed ✓ or ○.
- **Actions:** “Creating account…” / “Create Account”. Toast “Account created. Welcome to CUDA Solutions.” or “Registration failed”.

### 5.18 Forgot password

- **Route / Source:** `/forgot-password` — `client/src/pages/ForgotPasswordPage.jsx`
- **Access:** Public.
- **Content:** “Forgot password”. Field “Email”. Button “Send reset link”.
- **Notes:** [UNKNOWN] Success and error sentences for this form were not extracted. Do not invent them.

### 5.19 Reset password

- **Route / Source:** `/reset-password` — `client/src/pages/ResetPasswordPage.jsx`
- **Access:** Public, token required in the hash.
- **Content:** “Reset password”. Label “New password (min 12 characters)”. Button “Update password” disabled without a token. “Missing reset token.” Link “Back to login”.
- **Actions:** Success toast “Password updated. Please sign in.” then navigate to `/login`.

### 5.20 Admin login

- **Route / Source:** `/admin/login`, `/%admin`, and the soft-hyphen admin path — `client/src/pages/AdminLoginPage.jsx`
- **Access:** Public.
- **Content:** “Sign in”. Button “Signing in…” / “Sign in”. Same credential post as client login. Staff proceed into the admin shell.

### 5.21 Not found

- **Route / Source:** `*` — `client/src/pages/NotFoundPage.jsx`
- **Access:** Public layout.
- **Content:** Eyebrow “404”. H1 “Page not found”. “The page you requested does not exist or has moved.” Buttons “Go home”, “Contact”.

### 5.22 Dashboard overview

- **Route / Source:** `/dashboard` — `client/src/pages/dashboard/StudentDashboardPage.jsx`
- **Access:** USER. Staff redirected.
- **Content:**
  - Eyebrow “Welcome”
  - H1 “Hi {first word of name, or ‘there’}”
  - “Here is what is happening with your work at CUDA Solutions.”
  - Meta: “Your CUDA Solutions Project Assistance workspace.”
  - Status band, one of:
    - “You are all set to begin” / “Submit a tracked service request when you are ready. A project workspace appears only after CUDA Solutions accepts a request.”
    - “Your request is under review” / “CUDA Solutions is reviewing your request. Your project has not started yet — it will appear under Projects after acceptance.”
    - “You have an active project” / “Open Projects to see progress, documents, and messages with the CUDA Solutions team.”
  - Always: “Documents appear on your project after it starts. Until then, track intake under Requests.”
  - Buttons: “Submit a request”, “View requests”, “Support”
  - Card “Requests” — “Service requests you sent to CUDA Solutions. Status here is intake status — not development progress.” Value “{n} pending”. Link “Open requests →”
  - Card “Projects” — “Requests CUDA Solutions has accepted and started. Documents and messages live here after a project begins.” Value “{n} active”. Link “Open projects →”
  - Stat links: “Pending requests”, “Active projects”, “Completed”, “Unread notifications”
  - “Start a new request” / “Submit a Project Assistance or other service requirement with domain and timeline.” Button “New request”
  - “Recent projects”. Empty: “No projects yet. A project appears here after CUDA Solutions accepts one of your service requests.” Items: “{title} · {progress}%”
- **States:** Loading component. Error “Unable to load overview” or API message.

### 5.23 My requests

- **Route / Source:** `/dashboard/requests` — `MyRequestsPage.jsx`
- **Access:** USER.
- **Content:** “My requests”. Button “New request”. Empty: “No requests yet” / “Submit your first Project Assistance requirement.” / “Start a request”. Error: “Unable to load requests”.
- **Data:** Each row shows the service and the student-facing status when the viewer is a student (`STUDENT_STATUS_LABELS`), otherwise the CRM status label.

### 5.24 New request

- **Route / Source:** `/dashboard/requests/new` — `NewRequestPage.jsx` + `ServiceRequestForm`
- **Access:** USER.
- **Content:** Eyebrow “New request”. H1 is the service title or “Service request”. “Share your requirements.” Button “Submit request”.
- **Form fields** (Project Assistance, from the form and catalog): domain select with hint “Pick the closest academic domain. You can clarify stack details in Technologies.” Technologies with hint “Comma-separated technologies you prefer or already use (for example: React, Node.js, Python).” Also “Comma-separated tags (for example: react, mongodb, nlp).” Expected completion date field name `expectedCompletionDate`. Plus catalog request fields in Section 7.
- **Actions:** Toast “Request submitted. We will review it shortly.” or “Unable to submit request”. Then the new request detail.

### 5.25 Request detail

- **Route / Source:** `/dashboard/requests/:id` — `MyRequestDetailPage.jsx`
- **Access:** USER, own request.
- **Content:** “Additional requirements”. If a work project exists, “Open project”. Also “Back to overview”, “Get help”.
- **Data:** Status via student labels or staff labels. Domain, timeline, description, technologies.
- **Notes:** [UNKNOWN] Full field list on this page was not line-read. Do not add actions beyond the three labels above.

### 5.26 My projects

- **Route / Source:** `/dashboard/projects` — `MyProjectsPage.jsx`
- **Access:** USER.
- **Content:** List of accepted work. Empty state copy was not extracted. [UNKNOWN] Empty title and description.
- **Data:** Title, domain label, status label, progress percent. Link to detail.

### 5.27 Project workspace

- **Route / Source:** `/dashboard/projects/:id` — `MyProjectDetailPage.jsx`
- **Access:** USER, own project. Tasks and activity with visibility `INTERNAL` are omitted. The client must not see internal task titles.
- **Layout:** “← Back” to the list. Title, domain · status label, progress bar, “{n}% complete”.
- **Tabs (in order):** Overview, Milestones, Tasks, Documents, Messages, Activity. Tablist name “Project sections”.
- **Overview:** Heading “Overview”. “Shared project files live on the Documents tab. Deliverables for approval may also appear under Deliverables in the sidebar when available.”
- **Documents empty:** “No documents shared yet. This tab is the authoritative place for project files once CUDA Solutions starts delivery.”
- **Messages:** Textarea label “Message”, required. Send posts a client-visible message.
- **Milestones / tasks / activity:** Render the client-visible records. [UNKNOWN] Empty copy for those tabs.

### 5.28 Notifications

- **Route / Source:** `/dashboard/notifications` — `NotificationsPage.jsx`
- **Access:** USER.
- **Content:** “Notifications”. Button “Mark all read”. Empty: “No notifications” / “Updates about requests and projects will appear here.” Toast “All marked as read.”

### 5.29 Profile

- **Route / Source:** `/dashboard/profile` — `ProfilePage.jsx`
- **Access:** USER.
- **Content:** “Profile”. Verification chip “Verified” or “Not verified”. Button to send verification (label not extracted — [UNKNOWN]). Save “Saving…” / “Save profile”.
- **Form:** Name (required), Customer type (select of customer labels), Phone, Institution, Course, Year (includes M.Tech and Other; full option list [UNKNOWN] if it differs from register).
- **Toasts:** “Email verified.” “Verification failed”. “Profile updated.” “Update failed”. “Check your email for a verification link.”

### 5.30 Payments

- **Route / Source:** `/dashboard/payments` — `PaymentsPage.jsx`
- **Access:** USER, and the nav may hide it for students with no payment rows.
- **Content:** “Payments”. Empty: “No payments yet” / “When a payment is recorded for your project, it will appear here.” Row: “{project title or ‘Payment’} · {method or ‘recorded’}”. Currency code shown as “INR”.

### 5.31 Quotations

- **Route / Source:** `/dashboard/quotations` — `QuotationsPage.jsx`
- **Access:** USER, same nav rule as payments.
- **Content:** “Quotations”. Empty: “No quotations” / “Quotations for services that require approval will appear here.” Actions when status is `SENT`: “Approve”, “Reject”. Toasts: “Quotation approved.” “Quotation rejected.”

### 5.32 Deliverables

- **Route / Source:** `/dashboard/deliverables` — `DeliverablesPage.jsx`
- **Access:** USER, same nav rule.
- **Content:** “Deliverables”. Button “Approve” on a pending deliverable. [UNKNOWN] Empty copy and reject control were not extracted.

### 5.33 Support

- **Route / Source:** `/dashboard/support` — `SupportPage.jsx`
- **Access:** USER.
- **Content:** Eyebrow “Help”. H1 “Support”. “Prefer project-specific help? Open your project and use Messages. For general questions, use Contact.” “Documents appear on your project after it starts — open a project and use the Documents tab. Shared files for approval may also appear under Deliverables.” Buttons: “My projects”, “My requests”, “Contact form”.

### 5.34 Admin dashboard

- **Route / Source:** `/admin/dashboard` — `AdminDashboardPage.jsx`
- **Access:** Staff with the dashboard permission.
- **Content:** Loading label “Loading dashboard…”. Stat cards and a “Payments” heading. [UNKNOWN] The full set of metric labels was not transcribed. Do not invent counts or chart types. No chart library was identified in the pages read.

### 5.35 Assigned work

- **Route / Source:** `/admin/assigned` — `AdminAssignedOverviewPage.jsx`
- **Access:** Staff.
- **Purpose:** Work assigned to the current staff user.
- **Notes:** [UNKNOWN] Column labels and empty copy.

### 5.36 Leads

- **Route / Source:** `/admin/leads` — `AdminLeadsPage.jsx`
- **Access:** Lead permission.
- **Content:** “Leads”. “Search, filter, and manage project inquiries.” Search field label “Search” (Enter runs the search). Button “Apply”. Empty “No leads found”.
- **Filters:** status and service selects. [UNKNOWN] Whether every lead status is listed as an option was not line-read. Status values are NEW, CONTACTED, QUALIFIED, PROPOSAL, NEGOTIATION, WON, LOST.

### 5.37 Lead detail

- **Route / Source:** `/admin/leads/:id` — `AdminLeadDetailPage.jsx`
- **Access:** Lead permission.
- **Regions:** “Details”. “Update status & assignment” with “Save”. Button “Archive” or “Unarchive” when `lead.archived` is true. “Notes” with “Add note”. “Status history”.
- **Actions:** Save updates status and assignee. Notes append. Archive toggles.

### 5.38 Service requests (admin)

- **Route / Source:** `/admin/service-requests` — `AdminServiceRequestsPage.jsx`
- **Access:** Request permission.
- **Content:** “Service requests”. Row action “Open”.

### 5.39 Service request detail (admin)

- **Route / Source:** `/admin/service-requests/:id` — `AdminServiceRequestDetailPage.jsx`
- **Access:** Request permission.
- **Content:** “Manage” with “Save”. “Convert to project”. “Quotation” with “Create & send quotation”.
- **Actions:** Save mutates the request. Convert creates a work project. Quotation creates and sends.

### 5.40 Client projects (admin)

- **Route / Source:** `/admin/work-projects` — `AdminWorkProjectsPage.jsx`
- **Access:** Project permission.
- **Notes:** [UNKNOWN] Column set and empty copy.

### 5.41 Client project detail (admin)

- **Route / Source:** `/admin/work-projects/:id` — `AdminWorkProjectDetailPage.jsx`
- **Access:** Project permission.
- **Regions:** “Milestones”. “Tasks” with “Add task” (tasks may be INTERNAL or client-visible). “Documents” with “Upload”. “Messages & internal notes” with “Send”. “Deliverables” with “Submit to client”. “Record payment” with Amount (number) and “Record paid” (disabled until an amount is entered).
- **Toast:** “Payment recorded.”

### 5.42 Service definitions

- **Route / Source:** `/admin/services` — `AdminServiceDefinitionsPage.jsx`
- **Access:** Service-config permission.
- **Content:** “Service definitions”. Button “Save service”. Edits catalog flags such as published and whether requests are open. [UNKNOWN] Exact field labels inside the editor.

### 5.43 Inquiries

- **Route / Source:** `/admin/inquiries` — `AdminInquiriesPage.jsx`
- **Access:** Inquiry permission.
- **Content:** “Inquiries”. Empty “No inquiries”. Filter bar present.

### 5.44 Inquiry detail

- **Route / Source:** `/admin/inquiries/:id` — `AdminInquiryDetailPage.jsx`
- **Access:** Inquiry permission.
- **Notes:** [UNKNOWN] Action labels. The record is a contact or general-inquiry submission, not a tracked service request.

### 5.45 Portfolio admin list

- **Route / Source:** `/admin/projects` — `AdminProjectsPage.jsx`
- **Access:** Content permission.
- **Actions:** “New” path `/admin/projects/new`. [UNKNOWN] Empty copy.

### 5.46 Portfolio editor

- **Route / Source:** `/admin/projects/new` and `/admin/projects/:id` — `AdminProjectEditPage.jsx`
- **Form:**

| Field | Label | Type | Required | Default | Validation | Error |
| --- | --- | --- | --- | --- | --- | --- |
| title | Title | text | yes | empty | | |
| category | Category | select | | Web, Digital Solutions, Events, Conference Kits, Branding | | |
| client | Client | text | no | empty | | |
| description | Description | textarea | yes | empty | | |
| challenge | Challenge | textarea | no | empty | | |
| solution | Solution | textarea | no | empty | | |
| results | Results | textarea | no | empty | | |
| technologies | Technologies (comma-separated) | text | no | empty | | |
| externalUrl | External URL | text | no | empty | | |

- **Toasts:** “Project created.” “Project saved.”

### 5.47 Talks admin list

- **Route / Source:** `/admin/talks` — `AdminTalksPage.jsx`
- **Content:** “Talks”. “New talk”. Empty “No talks yet”.

### 5.48 Talk editor

- **Route / Source:** `/admin/talks/new` and `/admin/talks/:id` — `AdminTalkEditPage.jsx`
- **Form:** Title (required), Description (required), Location, Date (`datetime-local`), Status (UPCOMING, REGISTRATION_OPEN, COMPLETED, CANCELLED), Speaker (select), Video URL, Cover image URL.
- **Speaker subform:** Name, Designation, Bio. Button creates a speaker. Toast “Speaker created.”
- **Toasts:** “Talk created.” “Talk saved.”

### 5.49 Users

- **Route / Source:** `/admin/users` — `AdminUsersPage.jsx`
- **Access:** User-admin permission.
- **Create form:** Name (required), Email (required), Temporary password (required), Role (select of roles).
- **Row edit:** Type (customer type) for client users.
- **Toasts:** “User created.” “User updated.” “Customer type updated.”

### 5.50 Settings

- **Route / Source:** `/admin/settings` — `AdminSettingsPage.jsx`
- **Access:** Settings permission.
- **Content:** “Settings”. “Public contact details”. Fields: “Company name”, “Public contact email”, “Public phone”. Button “Save settings”. “Change password” with “Current password”, “New password”, button “Update password”. “Recent audit activity”.
- **Toasts:** “Settings saved.” “Password changed.”

### 5.51 Legacy redirects

These routes render no screen. They replace the history entry with the target in Section 3.

Unmounted page files still contain older “Vignak Solutions” marketing copy (`SolutionsPage.jsx`, `WebServicesPage.jsx`, `GiftsPage.jsx`, `ConferenceKitsPage.jsx`, `CustomDigitalPage.jsx`, `CustomizedPage.jsx`, `AdminHomePage.jsx`). They are not routed. Do not design them as live screens. Representative leftover strings are in Section 8 only so the conflict is visible.

### 5.52 Application error

- **Source:** `ErrorBoundary.jsx`, not a route.
- **Content:** “Something went wrong” / “Please refresh the page. If this continues, contact support.”

## 6. Core User Flows

### Browse and inquire (no account)

1. Land on `/`.
2. Open Project Assistance or Services.
3. For a live service, choose Start Your Project or Request this service.
4. Untracked path: `/start-project` → “Submit general inquiry” → “Inquiry received”.
5. Tracked path requires an account: `/register` → `/dashboard/requests/new`.
6. Failure: toast “Unable to submit inquiry.” Form stays editable. “Submit another inquiry” resets the success card.

### Create account and submit Project Assistance

1. `/register` with optional `next`.
2. Password checklist must pass (12 characters plus the four classes) and confirmation must match.
3. Toast “Account created. Welcome to CUDA Solutions.”
4. `/dashboard` shows “You are all set to begin”.
5. “New request” → form → “Request submitted. We will review it shortly.”
6. Overview switches to “Your request is under review” while pending and no project exists.
7. Failure: “Registration failed” or “Unable to submit request”.

### Staff accepts work

1. Staff signs in at `/login` or `/admin/login` and lands on `/admin/dashboard`.
2. Open the service request → “Save” if needed → “Convert to project”.
3. Client overview becomes “You have an active project”.
4. Client opens the project. Internal tasks never appear.

### Quotation and payment

1. Staff creates a quotation (“Create & send quotation”) on a service that requires one (every catalog service except Project Assistance).
2. Client sees it under Quotations when status is SENT and can Approve or Reject.
3. Staff records a payment amount on the project. Client Payments shows INR rows.

### Password reset

1. `/forgot-password` with Email and “Send reset link”.
2. User opens `/reset-password#token=…`.
3. Hash is cleared; token stays in session storage.
4. “Update password” → “Password updated. Please sign in.” → `/login`.
5. No token: button disabled, “Missing reset token.”

### Talk registration

1. Open a talk with status REGISTRATION_OPEN.
2. Submit Name, Email, and the other fields.
3. “Registration successful.” or “Registration failed”.

### Sign out

Header “Log out” clears the session cookie and returns the user to a public page. [UNKNOWN] The exact post-logout path was not re-read; treat it as the public home unless the auth context says otherwise.

## 7. Data Model to UI Mapping

### User

Fields shown: name, email, phone, institution, course, year, customer type, role, email verified. Edited on Profile (self) and Users (staff).

Customer types and labels:

| Value | Label |
| --- | --- |
| STUDENT | Student |
| INDIVIDUAL | Individual |
| BUSINESS | Business |
| STARTUP | Startup |
| COLLEGE | College |
| INSTITUTION | Institution |
| EVENT_ORGANIZER | Event organizer |
| ORGANIZATION | Organization |

### Lead (untracked inquiry and CRM)

Statuses: NEW, CONTACTED, QUALIFIED, PROPOSAL, NEGOTIATION, WON, LOST.

Student-facing map (`STUDENT_STATUS_LABELS`): NEW → Submitted; CONTACTED → Under review; QUALIFIED → Discussion; PROPOSAL and NEGOTIATION → In progress; WON → Completed; LOST → Cancelled.

Services on the inquiry form use the display strings in Section 5.13, including the legacy label “Vignak Talks”.

### Service catalog

| Slug | Title | Category | Summary | Quotation |
| --- | --- | --- | --- | --- |
| project-assistance | Project Assistance | Education | Academic project guidance, development, docs, and demo preparation. | No |
| web-development | Web Development & Digital Solutions | Digital | Websites, web apps, and digital foundations for teams and institutions. | Yes |
| ai-solutions | AI Solutions | AI | Custom AI/ML systems, NLP, vision, generative AI, and analytics solutions. | Yes |
| ai-automation | AI Automation | AI | Process discovery, workflow automation, and integration-ready delivery. | Yes |
| ai-chatbots | AI Chatbots | AI | FAQ, support, and knowledge-base chatbots for web and internal use. | Yes |
| ai-voice-agents | AI Voice / Calling Agents | AI | Call-flow design and voice agent delivery with privacy-minded handling. | Yes |
| crm-automation | CRM & Business Automation | Business | CRM workflows, enquiry pipelines, and business process automation. | Yes |
| campus-solutions | Student / Campus Solutions | Education | Portals, attendance, academic workflows, and campus automation. | Yes |
| event-management | Event Management & Conferences | Events | Event planning, logistics coordination, timelines, and execution support. | Yes |
| ted-talks | TED Talks / Speaking Events | Events | Talk programming, speaker coordination, and registration-oriented delivery. | Yes |
| gifts-kits | Customized Gifts & Conference Kits | Products | Branded gifts and conference kits with quotation and fulfillment tracking. | Yes |
| joy-box | Joy Box | Products | Configurable gifting packages with fulfillment and delivery tracking. | Yes |
| business-startup-digital | Business & Startup Digital Solutions | Business | Websites, internal tools, dashboards, and digital systems for growing teams. | Yes |

Slug spellings above follow the titles. Confirm exact slug constants in `SERVICE_SLUGS` if a link 404s. [INFERRED] Slugs match the coming-soon map keys already listed in Section 5.6.

Project Assistance CTA: “Start Your Project”. Web Development milestones named in the catalog include Requirement Collection through Handover. Extra web fields include `websiteType` and `features`. Gifts includes optional “Needed by” (`deliveryDate`). Other per-service fields: [UNKNOWN] beyond common business fields.

Project Assistance domains (labels): the 13 categories in `projectCategories.js` — Generative AI; AI Agents / Agentic AI; AI & Machine Learning; Deep Learning; NLP; Data Science; Web Development; Full Stack Development; Cloud Computing; Cybersecurity; Computer Vision; IoT / Software Projects; Software Engineering. Descriptions are in Section 8.

### Work project

Status labels from `WORK_PROJECT_STATUS_LABELS`. Progress is an integer percent. Tabs listed in Section 5.27. Milestone and task statuses use the shared label maps. Task visibility CLIENT vs INTERNAL. Message visibility matches that split.

Default milestones for Project Assistance exist as `PA_DEFAULT_MILESTONES`. [UNKNOWN] Their exact title strings were not copied here.

### Quotation

Statuses include SENT (the state that shows Approve and Reject). Other statuses exist in `shared/serviceCatalog.js`. [UNKNOWN] Full label map not copied.

### Payment

Shown to the client as amount in INR, method or “recorded”, and project title. Staff enters an amount to record.

### Deliverable

Client can Approve. Types on catalog entries include report, presentation, source, design, staging, production, prototype, model, docs, workflow, runbook, bot, kb, agent, flow, system, portal, plan, schedule, assets, sample, shipment, box, product.

### Talk

Statuses: UPCOMING, REGISTRATION_OPEN, COMPLETED, CANCELLED. Fields: title, description, speaker name, designation, bio, date, location, video URL, cover image URL.

### Portfolio project

Fields in the editor (Section 5.46). Public categories in the editor differ from the 13 academic domains.

### Notification

Types exist in `shared/platform.js`. Client screen shows a list and “Mark all read”. [UNKNOWN] Per-type display templates.

## 8. Content Inventory

### Navigation and CTAs

Home; Project Assistance; Services; Portfolio; Talks; About; Contact; Start Your Project; Log in; Log out; Dashboard; Admin; Site; Menu; Open menu; Close menu; Skip to content; View site; Browse services; Go home; Create Account; Create Account / Submit; See sample directions; Explore Project Assistance; Learn more; View portfolio; Browse all services; Request this service; Submit request; Submit general inquiry; Submit another inquiry; Send another message; Start a tracked request; Start tracked request; Create account; Contact form; New request; New talk; Apply; Save; Archive; Unarchive; Add note; Open; Convert to project; Create & send quotation; Add task; Upload; Send; Submit to client; Record payment; Record paid; Approve; Reject; Mark all read; Save profile; Save settings; Save service; Update password; Send reset link; Sign in; Try again; Close.

### Shell and legal

Tagline: Where Ideas Become Excellence. Email, phone, WhatsApp, address, and social URLs in Section 1. Privacy and Terms bodies in Sections 5.14 and 5.15.

### Project Assistance blocks

- Project Guidance — Clarify scope, architecture, and a realistic build plan.
- Technical Development — Hands-on help implementing web, full-stack, and AI features.
- AI / ML Assistance — Support for models, pipelines, evaluation, and integration.
- Documentation Support — Structure reports, diagrams, and submission-ready write-ups.
- Presentation & Demo — Prepare slides, talking points, and a clean demo walkthrough.
- Deliverables list: Project idea discussion and technology selection; Architecture and implementation guidance; Development assistance for core features; Database / API support where applicable; Testing and debugging help; Documentation structure and review; Presentation and demo preparation.
- FAQ “What is Project Assistance?” — “CUDA Solutions helps students plan, build, document, and present technical academic projects with guidance and development support — not guaranteed grades or college approvals.”
- FAQ “Who is it for?” — “Primarily final-year B.Tech/B.E. and M.Tech students who need structured help turning an idea into a working project.”
- FAQ “Do I need an account?” — “Creating an account lets you submit requirements and track request status. You can also send a general inquiry (not tracked) if you are not ready to register yet.”
- FAQ “What technologies do you support?” — “Common stacks include web/full-stack apps, AI/ML, data science, NLP, cloud, and related software engineering projects. Share your preference when you submit a request.”

### Category blurbs

- Generative AI — LLM apps, prompt workflows, RAG demos, and generative academic projects.
- AI Agents / Agentic AI — Tool-using agents, multi-step planners, and autonomous demo flows.
- AI & Machine Learning — Classical ML pipelines, feature work, evaluation, and app integration.
- Deep Learning — Neural models, training workflows, and experiment tracking basics.
- NLP — Text classification, chat-style interfaces, and language pipelines.
- Data Science — Analysis, visualization, notebooks, and insight storytelling.
- Web Development — Responsive sites and frontend experiences with clean UX.
- Full Stack Development — APIs, auth, databases, and end-to-end application flows.
- Cloud Computing — Deployments, cloud services, and scalable app foundations.
- Cybersecurity — Secure design patterns, auth hardening, and threat-aware demos.
- Computer Vision — Image pipelines, detection/classification demos, and evaluation.
- IoT / Software Projects — Device-to-cloud style software layers and dashboards.
- Software Engineering — Architecture, modular codebases, testing, and delivery hygiene.

### Placeholder portfolio samples (`portfolioPlaceholders.js`)

- Smart Attendance Assistant — AI & Machine Learning — Concept sample: face-assisted attendance logging with a simple admin review panel.
- Course Assistant RAG Demo — Generative AI — Concept sample: retrieval-augmented Q&A over course notes for a demo walkthrough.
- Research Agent Demo — AI Agents / Agentic AI — Concept sample: multi-step agent that plans tasks and calls tools in a sandbox.
- Campus Services Portal — Full Stack Development — Concept sample: student requests, role-based access, and status tracking.
- Feedback Sentiment Lab — NLP — Concept sample: classify course feedback and visualize theme clusters.
- Lab Inventory Cloud — Cloud Computing — Concept sample: track lab assets with cloud-hosted API and dashboards.
- Vision Quality Check Demo — Computer Vision — Concept sample: classify sample images and surface confidence scores.
- Secure Notes Workspace — Cybersecurity — Concept sample: authenticated notes with hashing, sessions, and audit basics.

Problem/solution lines for these samples are in the same file (Section 14). Technologies named there include Python, OpenCV, Flask, SQLite, Embeddings, FastAPI, React, LangChain-style tools, Node.js, MongoDB, Express, Streamlit, MongoDB Atlas, PyTorch, JWT.

### Static portfolio file (`data/portfolio.js`, not imported by pages)

Northline College Website; Summit Tech Conference Kits; Orbit Startup Digital Presence; Campus Talks Visual System; Innovation Day Experience. Full problem/solution paragraphs were extracted during the audit and match the file. Treat as unused sample copy.

### Static talks file (`data/talks.js`, not imported by pages)

- Building with Purpose: Technology that Serves People — Aanya Mehta, Product Strategist — Hybrid — Bengaluru & Online — REGISTRATION_OPEN
- From Campus to Company: Bridging Learning and Work — Rohan Iyer, Founder & Educator — Chennai — UPCOMING
- Designing Trust in Digital Experiences — Priya Nair, Design Lead — Online — COMPLETED

### Unmounted Vignak copy (do not ship as current screens)

- “Customized Gifts” / “Branded notebooks, certificates, badges, ID cards and merchandise from Vignak Solutions.”
- “Web Services” / “Business, college, startup and portfolio websites plus web applications from Vignak Solutions.”
- “Solutions” / “Digital solutions from Vignak — websites, custom applications, and foundations built for clarity and growth.”
- “Request customized gifts”; “Start a web project”.

### Languages

English only. No translation files.

## 9. Asset Inventory

| Filename / path | Type | Where used | Described content |
| --- | --- | --- | --- |
| `client/public/favicon.png` | icon | Browser tab | Mark |
| `client/public/apple-touch-icon.png` | icon | Home-screen icon | Mark |
| `client/public/brand/app-icon-dark.png` | logo | Alternate app icon file | Mark |
| `client/public/brand/logo-horizontal.png` | logo | Header Logo default tone | Wordmark, horizontal |
| `client/public/brand/logo-horizontal-on-dark.png` | logo | Footer and inverse shells | Horizontal wordmark |
| `client/public/brand/mark.png` | logo | Compact mark | Symbol only |
| `client/public/icons.svg` | icon sprite | [UNKNOWN] usage | SVG sprite |
| `client/public/portfolio/placeholder-ai.svg` | illustration | Portfolio fallback by category | Abstract sample frame |
| `client/public/portfolio/placeholder-cloud.svg` | illustration | same | Abstract sample frame |
| `client/public/portfolio/placeholder-data.svg` | illustration | same | Abstract sample frame |
| `client/public/portfolio/placeholder-vision.svg` | illustration | same | Abstract sample frame |
| `client/public/portfolio/placeholder-web.svg` | illustration | default portfolio image | Abstract sample frame |
| `client/public/portfolio/placeholder-secure.svg` | illustration | same | Abstract sample frame |
| `client/src/assets/hero.png` | image | [UNKNOWN] whether the current home still references it | Raster, about 343×361 |
| `client/src/assets/vite.svg` | icon | Scaffold leftover | Vite mark |
| `client/src/assets/react.svg` | icon | Scaffold leftover | React mark |

Fonts are loaded by name only: DM Sans, Instrument Serif, with Segoe UI and Georgia as fallbacks. No font files in the repo.

## 10. Notifications, Messaging & System Feedback

In-app toasts (exact text):

- Welcome back.
- Login failed
- Passwords do not match.
- Password must be at least 12 characters and include uppercase, lowercase, a number, and a special character.
- Account created. Welcome to CUDA Solutions.
- Registration failed
- Password updated. Please sign in.
- General inquiry submitted.
- Unable to submit inquiry.
- Message sent successfully.
- Unable to send message.
- Request submitted. We will review it shortly.
- Unable to submit request
- Profile updated.
- Update failed
- Email verified.
- Verification failed
- Check your email for a verification link.
- All marked as read.
- Quotation approved.
- Quotation rejected.
- Settings saved.
- Password changed.
- User created.
- User updated.
- Customer type updated.
- Project created.
- Project saved.
- Talk created.
- Talk saved.
- Speaker created.
- Payment recorded.
- Registration successful.
- Registration failed

API errors are shown as `err.message` when the toast uses that fallback.

Page-level messages:

- Checking session…
- Loading…
- Loading services…
- Loading dashboard…
- Something went wrong
- Please refresh the page. If this continues, contact support.
- Try again
- Missing reset token.
- Unable to load overview
- Unable to load requests
- Unable to load talks
- Talks unavailable
- Unable to load projects
- Portfolio unavailable
- No leads found
- No inquiries
- No requests yet / Submit your first Project Assistance requirement.
- No notifications / Updates about requests and projects will appear here.
- No payments yet / When a payment is recorded for your project, it will appear here.
- No quotations / Quotations for services that require approval will appear here.
- No services published / Check back soon.
- No talks published yet / Check back soon for upcoming conversations.
- No talks yet
- Page not found / The page you requested does not exist or has moved.
- Talk not found
- Project not found / This project may be unpublished or the link is incorrect.

No email, SMS, or WhatsApp **templates** were found in the UI source. The product links out to `mailto:`, `tel:`, and `https://wa.me/` only. Password-reset and verification emails are implied by the buttons; their body copy is [UNKNOWN].

## 11. Technical Constraints Affecting the UI

- Browser app. Session is an HttpOnly cookie `vignak_token`, SameSite Lax. The client calls the API on the same origin when `VITE_API_URL` is empty.
- Password minimum in shared constants is 12. Register checklist uses that constant. The password field hint still says “8+ characters”.
- Login validator on the server accepts a shorter minimum than register. [INFERRED] The login form itself does not show the 12-character checklist.
- Reset links must use the hash `#token=<raw>`. The page strips the hash after reading it.
- Profile verification uses `#verify=`.
- Live request buttons only for project-assistance and web-development. Other services stay on Coming soon until `liveServices.js` changes.
- Client project UI must filter INTERNAL tasks, notes, and activity.
- Drawers trap focus, restore focus, close on Escape and on the backdrop, and lock body scroll.
- Tables stack below 768px. Primary nav becomes a drawer below 1024px. Touch targets on footer links and buttons are at least 44px tall.
- File upload exists on the admin project Documents action. [UNKNOWN] Accepted types and size limit.
- Payments are recorded by staff, not collected by an embedded card form. No payment-provider widget was found.
- Maps: none.
- Realtime: none found. Lists load on navigation and after mutations.
- Catalog and talks/portfolio depend on the API. A failed catalog request shows the error state, not the static marketing page.
- Safe-area padding is applied on the public header.
- Container width caps at 1440px.

## 12. Gaps, Ambiguities & Assumptions

1. [UNKNOWN] Domain landing exact headings — `DomainLandingPage.jsx` was not fully read.
2. [UNKNOWN] Forgot-password success and error copy — `ForgotPasswordPage.jsx`.
3. [UNKNOWN] Login and register adjacent link sentences.
4. [UNKNOWN] My projects empty copy; project tab empty copy except Documents.
5. [UNKNOWN] Request detail full field list.
6. [UNKNOWN] Deliverables empty copy.
7. [UNKNOWN] Admin dashboard metric labels; assigned-work columns; work-project list columns; inquiry detail actions; service-definition field labels; notification type templates.
8. [UNKNOWN] Per-service request fields after Web Development, except gifts “Needed by”.
9. [UNKNOWN] `PA_DEFAULT_MILESTONES` titles; full quotation and payment status label maps.
10. [UNKNOWN] Email/SMS body for reset and verification.
11. [UNKNOWN] Upload constraints; whether `hero.png`, `icons.svg`, `vite.svg`, and `react.svg` are still referenced.
12. [UNKNOWN] `prefers-reduced-motion` coverage.
13. [UNKNOWN] RequirePermission empty vs message UI.
14. [UNKNOWN] Post-logout route.
15. [INFERRED] Tailwind `sm` is 640px because the config only adds `xs`.
16. [INFERRED] `data/talks.js` and `data/portfolio.js` are unused because no page imports them.
17. [INFERRED] Default customer type on register is Student because it is the first catalog value and the product default.
18. [INFERRED] Login does not enforce the 12-character checklist in the UI; only register and reset do.
19. Conflict: register hint says “8+ characters” while the checklist and toast require 12 (`MIN_PASSWORD_LENGTH`).
20. Conflict: public brand is CUDA Solutions, but portfolio detail and unmounted pages say Vignak Solutions, and the inquiry service list includes “Vignak Talks”.
21. Conflict: website URL is the placeholder `[INSERT OFFICIAL WEBSITE]`.
22. Unmounted files must not be treated as routes: Solutions, Web Services, Gifts, Conference Kits, Custom Digital, Customized, Admin Home.

## 13. Stitch Handoff Brief

**Build order**

1. Public shell: header, footer, skip link, container, buttons, fields, cards, badges, empty and error states.
2. Home, Project Assistance, Services catalog, Service detail, Coming soon.
3. Contact, Start project, Login, Register, Forgot, Reset, Admin login, Not found, Privacy, Terms, About.
4. Talks and Portfolio lists and details.
5. Dashboard shell and overview, requests, new request, request detail, projects, project workspace, notifications, profile, support.
6. Quotations, payments, deliverables.
7. Admin shell and the operational screens in nav order.

**Prompt batches**

- Batch A: shell and marketing pages (5.1–5.7, 5.14, 5.15, 5.21).
- Batch B: account and inquiry forms (5.12, 5.13, 5.16–5.20).
- Batch C: talks and portfolio (5.8–5.11).
- Batch D: client workspace (5.22–5.33).
- Batch E: admin (5.34–5.50).

**Define once**

Button variants, field with hint and error, card, badge, data table that stacks under 768px, filter bar, pagination, stat tile, modal, toast, loading, empty, error, section, container, logo with two artwork files, three shells, tab list.

**Easy to lose**

- Student status words are not the CRM enum words.
- A project does not exist until staff accepts a request. Documents do not exist before that.
- Coming soon is the default for every service except the two live slugs.
- Internal tasks never appear on the client project.
- Menu buttons rename themselves to “Close menu”.
- Reset token lives in the hash, then disappears from the URL.
- The inquiry service option “Vignak Talks” is the real option label.
- Do not draw the unmounted Vignak marketing pages as current routes.
- Do not invent hues or a theme. This dossier omits them on purpose.

**Personality**

The interface is a calm, formal services site that becomes a compact operations tool after sign-in. Marketing pages use a serif display headline, short leads, and generous sections. Workspace pages use a sans title, cards, and stacked tables on small screens. Copy is plain and careful: it tells students what has not started yet, labels samples as illustrative, and keeps staff controls (archive, convert, record payment) in the admin shell only.

## 14. Evidence Index

| Section / screen | Source |
| --- | --- |
| Routes | `client/src/routes/AppRoutes.jsx` |
| Nav, site facts, dashboard nav | `client/src/constants/site.js` |
| Roles, permissions | `shared/roles.js`, `shared/permissions.js` |
| Statuses, domains, password length | `shared/platform.js`, `shared/index.js`, `shared/serviceCatalog.js` |
| Live services | `client/src/constants/liveServices.js` |
| Shells | `client/src/layouts/PublicLayout.jsx`, `DashboardLayout.jsx`, `AdminShell.jsx`, `Navbar.jsx`, `Footer.jsx` |
| Tokens and type | `client/src/styles/tokens.css`, `client/src/styles/global.css`, `client/tailwind.config.js` |
| Components | `client/src/components/**` |
| Home, PA, domain, about, services, coming soon, service detail | matching files in `client/src/pages/` |
| Talks, portfolio | `TalksPage.jsx`, `TalkDetailPage.jsx`, `PortfolioPage.jsx`, `PortfolioDetailPage.jsx`, `data/portfolioPlaceholders.js`, `data/talks.js`, `data/portfolio.js` |
| Contact, start project, auth | `ContactPage.jsx`, `StartProjectPage.jsx`, `LoginPage.jsx`, `RegisterPage.jsx`, `ForgotPasswordPage.jsx`, `ResetPasswordPage.jsx`, `AdminLoginPage.jsx` |
| Legal, 404 | `PrivacyPage.jsx`, `TermsPage.jsx`, `NotFoundPage.jsx` |
| Dashboard | `client/src/pages/dashboard/*.jsx` |
| Admin | `client/src/pages/admin/*.jsx` |
| Copy blocks | `client/src/data/projectAssistance.js`, `projectCategories.js` |
| Assets | `client/public/**`, `client/src/assets/**` |
