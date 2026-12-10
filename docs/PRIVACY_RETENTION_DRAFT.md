# Unpublished Draft — Data Retention & Deletion Policy (PRIV-001)

> **Status:** Draft pending Data Owner approval. **Do not publish** retention durations or deletion guarantees until owner decisions are signed off and matching retention jobs or operational runbooks are active.

## 1. Current Technical State in Repository

Inspection of `server/src/models/*`, `server/src/services/*`, and `docs/backup-recovery.md`:

| Data category | Model / storage | Current automated expiry / deletion | Current deletion support |
|---|---|---|---|
| Contact inquiries & general briefs | `Inquiry`, `Lead` | None (`archived` boolean only; no TTL index) | Soft-archive only; no hard-delete endpoint (`BUG-017`) |
| Student / client accounts | `User` | None (`isActive` boolean only) | Manual CLI script `npm run db:cleanup-users` (non-protected accounts only) |
| Service requests, work projects, documents | `ServiceRequest`, `WorkProject`, `Document` | None (`archived` boolean on requests) | Soft-archive only; uploaded files stored in `UPLOAD_DIR` / `server/uploads` |
| Password reset & email verification tokens | `PasswordResetToken`, `EmailVerificationToken` | MongoDB TTL index (`expiresAt`, `expireAfterSeconds: 0`): **1 hour** (reset), **24 hours** (verification) | Automatic TTL purge |
| Session cookies | JWT in `HttpOnly` cookie (`auth.js`) | `JWT_EXPIRES_IN` (default **7 days**) | Cleared on logout / password change |
| Audit logs & server logs | `AuditLog`, stdout/stderr (`logger.js`) | `AuditLog` has no TTL; Render log retention is platform-managed | None automated in repo |
| Database backups | MongoDB Atlas | Recommended in `docs/backup-recovery.md` as 7–30 days (not verified against live Atlas plan) | Snapshot expiry |

## 2. Decisions Required from the Data Owner

Before replacing the placeholder wording on `/privacy`, the data owner must specify and approve:

1. **Inquiries (`Inquiry`) and un-converted leads (`Lead`):**
   - Exact retention period from creation or last reply (e.g., X months/years), and whether `archived` records are purged after that window.
2. **Inactive accounts (`User`) and closed project records (`ServiceRequest`, `WorkProject`, `Document`):**
   - Exact retention period after account closure, inactivity, or project completion, including uploaded project files/deliverables.
3. **Logs and security metadata (`AuditLog`, IP/user-agent in inquiry metadata, hosting logs):**
   - Exact retention period for `AuditLog` entries and server request logs (verify Render plan retention).
4. **Backup expiry (`MongoDB Atlas`):**
   - Confirm actual Atlas snapshot/continuous backup retention window so deletion claims accurately note when backups roll off.
5. **User deletion request workflow:**
   - Who handles `cudasolutionstech@gmail.com` deletion requests, target turnaround time, verification procedure, and whether an admin hard-delete/anonymization endpoint or runbook will be used.

## 3. Proposed Draft Wording (Publish ONLY After Approval)

> **[UNPUBLISHED DRAFT — FILL BRACKETED OWNER DECISIONS BEFORE USE]**
>
> - **Inquiries and project briefs:** Kept for **[OWNER DECISION: e.g., 12 / 24 months]** after your last correspondence, unless an active project relationship begins, after which project records follow the client record schedule below.
> - **Accounts and project records:** Kept while your account remains active and for **[OWNER DECISION: e.g., X years]** after account closure or project completion for support and accounting records, unless you request earlier deletion.
> - **Security and audit logs:** Security tokens expire automatically (1 hour for password resets; 24 hours for email verification). Audit logs and IP/user-agent security metadata are retained for **[OWNER DECISION: e.g., X days / months]** and then purged.
> - **Backups:** Deleted records are removed from active databases upon deletion and expire from encrypted backups within **[OWNER DECISION: Atlas snapshot retention, e.g., 30 days]**.
> - **Your choices:** Email `cudasolutionstech@gmail.com` to request access to, correction of, or deletion of your personal data. We respond within **[OWNER DECISION: e.g., 15 / 30 days]**.
