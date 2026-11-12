# API reference

Base URL (local): `http://127.0.0.1:5000` (not `localhost` on Windows). Production SPA calls same-origin `/api` via the Vercel rewrite.

Auth: HttpOnly cookie `vignak_token`. Use `credentials: 'include'`. CSRF: browser `Origin` must be on `CLIENT_URL` allowlist for cookie-using writes.

Envelope: `{ "success": true, "data": {}, "meta": { "page", "limit", "total", "totalPages" } }`. Errors: `{ "success": false, "message", "errors": [{ "field", "message" }] }`. JSON responses pass through `stripInternals` (no `__v`, storage keys, INTERNAL-only activity, etc.).

[`server/src/config/openapi.js`](../server/src/config/openapi.js) is a **stub** (health/login/stats/projects/talks only). `/api/docs` is Swagger UI in **non-production**. Treat this markdown + `listExpressRoutes` as source of truth.

Rebuilt from `server/src/routes/*` mounts in `app.js`.

## Public

| Method | Path | Auth | Notes |
|--------|------|------|-------|
| GET | `/` | No | API name payload |
| GET | `/api/health` | No | Liveness |
| GET | `/api/ready` | No | 503 if DB down |
| POST | `/api/leads` | No | General inquiry (start-project) |
| POST | `/api/contact` | No | Contact form |
| GET | `/api/projects` | No | Published portfolio; `?featured=true` |
| GET | `/api/projects/:slug` | No | Project detail |
| GET | `/api/talks` | No | Published talks |
| GET | `/api/talks/:slug` | No | Talk detail |
| POST | `/api/talks/:id/register` | No | Rate-limited, honeypot |
| GET | `/api/services` | No | Published offerings |
| GET | `/api/catalog/services` | No | Catalog list |
| GET | `/api/catalog/services/:slug` | No | Catalog detail |
| POST | `/api/payments/webhook/:provider` | HMAC | Raw body; not session auth |

## Auth and client (`/api/auth`)

| Method | Path | Auth | Notes |
|--------|------|------|-------|
| POST | `/api/auth/register` | No | Rate-limited |
| POST | `/api/auth/login` | No | Sets cookie; progressive delay on failure |
| POST | `/api/auth/logout` | Optional | Clears cookie |
| GET | `/api/auth/me` | Yes | Session |
| GET | `/api/auth/me/profile` | Yes | Profile |
| PATCH | `/api/auth/me/profile` | Yes | Profile update |
| GET | `/api/auth/me/leads` | Yes | Own leads |
| GET | `/api/auth/me/leads/:id` | Yes | Own lead |
| GET | `/api/auth/me/overview` | Yes | Dashboard overview |
| GET | `/api/auth/me/service-requests` | Yes | List |
| POST | `/api/auth/me/service-requests` | Yes | Create |
| GET | `/api/auth/me/service-requests/:id` | Yes | Detail |
| GET | `/api/auth/me/work-projects` | Yes | List |
| GET | `/api/auth/me/work-projects/:id` | Yes | Detail |
| POST | `/api/auth/me/work-projects/:id/messages` | Yes | `{ body }` |
| GET | `/api/auth/me/notifications` | Yes | List |
| PATCH | `/api/auth/me/notifications/:id/read` | Yes | Owner only (404 otherwise) |
| POST | `/api/auth/me/notifications/read-all` | Yes | |
| GET | `/api/auth/me/documents/:id/download` | Yes | Non-JSON |
| GET | `/api/auth/me/quotations` | Yes | |
| GET | `/api/auth/me/quotations/:id` | Yes | |
| POST | `/api/auth/me/quotations/:id/approve` | Yes | |
| POST | `/api/auth/me/quotations/:id/reject` | Yes | |
| GET | `/api/auth/me/payments` | Yes | |
| GET | `/api/auth/me/payments/:id` | Yes | |
| GET | `/api/auth/me/deliverables` | Yes | |
| GET | `/api/auth/me/deliverables/:id` | Yes | |
| POST | `/api/auth/me/deliverables/:id/approve` | Yes | |
| POST | `/api/auth/me/deliverables/:id/request-changes` | Yes | |
| POST | `/api/auth/verify-email/request` | Yes | |
| POST | `/api/auth/verify-email/confirm` | Yes | Bound to session |
| POST | `/api/auth/forgot-password` | No | Anti-enumeration |
| POST | `/api/auth/reset-password` | No | `{ token, password }` |
| POST | `/api/auth/change-password` | Yes | Invalidates prior JWTs |

## Admin (`/api/admin`)

Staff + permission from `@vignak/shared`. List filters must be scalars (400 on operator objects).

| Method | Path | Permission |
|--------|------|------------|
| GET | `/api/admin/me` | Staff |
| GET | `/api/admin/dashboard/stats` | `dashboard:read` |
| GET | `/api/admin/assigned-overview` | `dashboard:read` |
| GET | `/api/admin/leads`, `/leads/:id` | `leads:read` |
| PATCH | `/api/admin/leads/:id` | `leads:write` |
| POST | `/api/admin/leads/:id/notes` | `leads:write` |
| GET | `/api/admin/inquiries`, `/inquiries/:id` | `inquiries:read` |
| PATCH | `/api/admin/inquiries/:id` | `inquiries:write` |
| GET/POST/PATCH | `/api/admin/projects` | `projects:*` |
| GET/POST/PATCH | `/api/admin/speakers` | `speakers:*` |
| GET/POST/PATCH | `/api/admin/talks` | `talks:*` |
| GET | `/api/admin/talks/:id/registrations` | `talks:read` |
| GET/POST/PATCH | `/api/admin/users` | `users:*` |
| GET/PATCH | `/api/admin/settings` | `settings:*` |
| GET | `/api/admin/audit-logs` | `audit:read` |
| GET/POST | `/api/admin/services` | `services:*` |
| GET/PATCH | `/api/admin/service-requests` | `service-requests:*` |
| POST | `/api/admin/service-requests/:id/convert` | `work-projects:write` |
| GET/PATCH | `/api/admin/work-projects` | `work-projects:*` |
| POST | `/api/admin/work-projects/:id/milestones` | `milestones:write` |
| POST | `/api/admin/work-projects/:id/tasks` | `tasks:write` |
| POST | `/api/admin/work-projects/:id/messages` | `messages:write` |
| POST | `/api/admin/work-projects/:id/documents` | `documents:write` |
| GET | `/api/admin/documents/:id/download` | `documents:read` |
| GET | `/api/admin/service-definitions`, `/:id` | `services:read` |
| PATCH | `/api/admin/service-definitions/:id` | `services-config:write` |
| GET | `/api/admin/quotations` | `quotations:read` |
| POST | `/api/admin/service-requests/:id/quotations` | `quotations:write` |
| GET | `/api/admin/payments` | `payments:read` |
| POST | `/api/admin/payments` | `payments:write` |
| GET/POST | `/api/admin/work-projects/:id/deliverables` | `deliverables:*` |

Exact permission string constants live in `shared`. If a row disagrees with code, trust the route file.

## Route index

Machine-checked against listExpressRoutes. One method and path per line.

<!-- routes:start -->
GET /
GET /api/admin/assigned-overview
GET /api/admin/audit-logs
GET /api/admin/dashboard/stats
GET /api/admin/documents/:id/download
GET /api/admin/inquiries
GET /api/admin/inquiries/:id
GET /api/admin/leads
GET /api/admin/leads/:id
GET /api/admin/me
GET /api/admin/payments
GET /api/admin/projects
GET /api/admin/projects/:id
GET /api/admin/quotations
GET /api/admin/service-definitions
GET /api/admin/service-definitions/:id
GET /api/admin/service-requests
GET /api/admin/service-requests/:id
GET /api/admin/services
GET /api/admin/settings
GET /api/admin/speakers
GET /api/admin/talks
GET /api/admin/talks/:id
GET /api/admin/talks/:id/registrations
GET /api/admin/users
GET /api/admin/work-projects
GET /api/admin/work-projects/:id
GET /api/admin/work-projects/:id/deliverables
GET /api/auth/me
GET /api/auth/me/deliverables
GET /api/auth/me/deliverables/:id
GET /api/auth/me/documents/:id/download
GET /api/auth/me/leads
GET /api/auth/me/leads/:id
GET /api/auth/me/notifications
GET /api/auth/me/overview
GET /api/auth/me/payments
GET /api/auth/me/payments/:id
GET /api/auth/me/profile
GET /api/auth/me/quotations
GET /api/auth/me/quotations/:id
GET /api/auth/me/service-requests
GET /api/auth/me/service-requests/:id
GET /api/auth/me/work-projects
GET /api/auth/me/work-projects/:id
GET /api/catalog/services
GET /api/catalog/services/:slug
GET /api/health
GET /api/projects
GET /api/projects/:slug
GET /api/ready
GET /api/services
GET /api/talks
GET /api/talks/:slug
PATCH /api/admin/inquiries/:id
PATCH /api/admin/leads/:id
PATCH /api/admin/projects/:id
PATCH /api/admin/service-definitions/:id
PATCH /api/admin/service-requests/:id
PATCH /api/admin/settings
PATCH /api/admin/speakers/:id
PATCH /api/admin/talks/:id
PATCH /api/admin/users/:id
PATCH /api/admin/work-projects/:id
PATCH /api/auth/me/notifications/:id/read
PATCH /api/auth/me/profile
POST /api/admin/leads/:id/notes
POST /api/admin/payments
POST /api/admin/projects
POST /api/admin/service-requests/:id/convert
POST /api/admin/service-requests/:id/quotations
POST /api/admin/services
POST /api/admin/speakers
POST /api/admin/talks
POST /api/admin/users
POST /api/admin/work-projects/:id/deliverables
POST /api/admin/work-projects/:id/documents
POST /api/admin/work-projects/:id/messages
POST /api/admin/work-projects/:id/milestones
POST /api/admin/work-projects/:id/tasks
POST /api/auth/change-password
POST /api/auth/forgot-password
POST /api/auth/login
POST /api/auth/logout
POST /api/auth/me/deliverables/:id/approve
POST /api/auth/me/deliverables/:id/request-changes
POST /api/auth/me/notifications/read-all
POST /api/auth/me/quotations/:id/approve
POST /api/auth/me/quotations/:id/reject
POST /api/auth/me/service-requests
POST /api/auth/me/work-projects/:id/messages
POST /api/auth/register
POST /api/auth/reset-password
POST /api/auth/verify-email/confirm
POST /api/auth/verify-email/request
POST /api/contact
POST /api/leads
POST /api/payments/webhook/:provider
POST /api/talks/:id/register
<!-- routes:end -->
