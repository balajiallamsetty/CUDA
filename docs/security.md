# Security

## Implemented controls

- **Headers & CSP:** Helmet on Express + strict headers in `vercel.json` (`Content-Security-Policy` without `unsafe-eval` or wildcard script origins, `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`). Sensitive token routes (`/reset-password`, `/admin/reset-password`, `/verify-email`, `/dashboard/profile`) enforce `Referrer-Policy: no-referrer` and `Cache-Control: no-store`.
- **No-cache API responses:** Both Express (`app.js`) and `vercel.json` (`/api/:path*`) send `Cache-Control: no-store, no-cache, must-revalidate, private` and `Pragma: no-cache` so authenticated or dynamic JSON responses are never cached publicly.
- **Authentication & sessions:** JWT in HttpOnly cookie `vignak_token` (`SameSite=Lax`, `Secure` in production), invalidated automatically on password change (`passwordChangedAt`) or admin role/status update (`credentialsChangedAt`).
- **Password policy:** All accounts — including customers and staff/administrators (`MIN_PASSWORD_LENGTH = 8`, `ADMIN_MIN_PASSWORD_LENGTH = 8`, up to 128 characters, passphrases and spaces supported) — require at least 8 characters with no mandatory character-class rules, paired with common/compromised password screening, password confirmation, bcrypt cost-12 hashing, rate limiting, and progressive login backoff. Note: an 8-character minimum without composition rules is a documented usability trade-off for privileged accounts; multi-factor authentication (MFA) is strongly recommended for administrators.
- **Email verification:** Single-use SHA-256 hashed tokens (24h TTL), bound to the authenticated session user, delivered via `#token=` fragment, protected by a 60s resend cooldown and `verifyEmailLimiter`.
- **Authorization & IDOR prevention:** `authenticate`, `requireStaff`, and `authorizePermission` backed by `@vignak/shared` RBAC. Client project bundles filter `TASK_VISIBILITY.CLIENT`, `MESSAGE_VISIBILITY.CLIENT`, `ACTIVITY_VISIBILITY.CLIENT`, and strip `storageKey` via DTOs and `stripInternals`.
- **Input & upload safety:** `express-validator`, `mongoSanitize`, `safeQuery` scalar checks, magic-byte file sniffing (`upload.js`), path-traversal guards (`storageService.js`), and raw-body HMAC timing-safe webhook verification (`paymentService.js`).

## Permissions

See `@vignak/shared` (`shared/permissions.js`) for `PERMISSIONS` and `ROLE_PERMISSIONS`.

## Accepted residual risks

- CAPTCHA / WAF is not enabled (honeypot + IP rate limiters are active).
- Login backoff uses per-instance memory (single Render instance).
- Multi-factor authentication (MFA) is not yet implemented for staff accounts.
