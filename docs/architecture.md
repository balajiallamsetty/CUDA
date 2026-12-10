# Architecture

CUDA Solutions is a **modular monolith** npm-workspaces repo (package display name is still `vignak` in `package.json`).

On Windows the path `docs/ARCHITECTURE.md` is the same file as `docs/architecture.md`. This is the canonical architecture document.

- `client/` — React 19 + Vite 6 SPA: public site, client dashboard, admin shell
- `server/` — Express REST API
- `shared/` — enums + RBAC (`@vignak/shared`)
- `docs/` — operations and product docs
- `tests/e2e/` — Playwright (dedicated port **5174**)

## Layering

Routes → middleware (auth, permission, validation, rate limit, CSRF origin, sanitise, `stripInternals` on `res.json`) → controllers/services → Mongoose models → MongoDB Atlas.

## Request flow

```mermaid
flowchart LR
  browser[Browser SPA]
  vercel[Vercel rewrite /api]
  vite[Vite proxy /api in dev]
  api[Express API]
  mongo[(MongoDB Atlas)]
  browser -->|pages| vercel
  browser -->|dev| vite
  vercel --> api
  vite --> api
  api --> mongo
```

Local: Vite on `127.0.0.1:5173` proxies `/api` to `127.0.0.1:5000`. Production SPA: `VITE_API_URL` empty; `vercel.json` rewrites `/api/:path*` to the Render service.

## Auth cookie

```mermaid
sequenceDiagram
  participant SPA
  participant API
  SPA->>API: POST /api/auth/login
  API-->>SPA: Set-Cookie vignak_token HttpOnly SameSite=Lax
  SPA->>API: GET /api/auth/me credentials include
  API-->>SPA: user + permissions
```

Production cookies stay **Lax** because the Vercel rewrite makes `/api` same-origin. Split origins would need `Secure` + `SameSite=None` and an explicit `VITE_API_URL` — not the current deploy shape.

## Models (groups)

| Area | Models |
|------|--------|
| Identity | User, PasswordResetToken, EmailVerificationToken, AuditLog |
| Public CRM | Lead, Inquiry, Project, Talk, TalkRegistration, Speaker, ServiceOffering, SiteSettings |
| Delivery | ServiceDefinition, ServiceRequest, WorkProject, Milestone, Task, Conversation, Document, Activity, Notification |
| Commerce | Quotation, Payment, Deliverable, WebhookEvent |

Activity rows use `visibility` `CLIENT` vs `INTERNAL`. Client JSON is stripped of internals (`stripInternals`).

## UI surfaces

| Surface | Layout | Routes (representative) |
|---------|--------|-------------------------|
| Public | `PublicLayout` + Navbar | `/`, `/project-assistance`, `/about`, `/services`, `/talks`, `/portfolio`, `/contact`, `/start-project`, `/privacy`, `/terms` |
| Auth | standalone pages | `/login`, `/register`, `/verify-email`, `/forgot-password`, `/reset-password`, `/admin/login` |
| Client | `DashboardLayout` + `ProtectedRoute` | `/dashboard` and requests, projects, notifications, profile, payments, quotations, deliverables, support |
| Admin | `AdminShell` | dashboard, assigned-overview, leads, service-requests, work-projects, service-definitions, inquiries, projects, talks, users, settings |

## Out of scope

Joy Box, Redis (needed later for multi-instance login delay), object-storage vendor, LICENSE choice, auto-deploy to production.
