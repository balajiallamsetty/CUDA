import crypto from 'crypto';
import { User } from '../models/User.js';
import { EmailVerificationToken } from '../models/EmailVerificationToken.js';
import { AppError } from '../middleware/errorHandler.js';
import { env } from '../config/env.js';
import { isMailConfigured, sendMail } from '../utils/mailer.js';
import { logger } from '../utils/logger.js';
import { writeAuditLog } from './auditService.js';

export const VERIFY_TOKEN_TTL_MS = 24 * 60 * 60 * 1000;
export const VERIFY_RESEND_COOLDOWN_MS = 60 * 1000;

function escapeHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildVerificationEmail({ name, verifyUrl }) {
  const safeName = escapeHtml(name || 'there');
  const safeUrl = escapeHtml(verifyUrl);
  const subject = 'Verify your CUDA Solutions email';
  const text = [
    `Hi ${name || 'there'},`,
    '',
    'Please verify your email address for your CUDA Solutions account by opening the link below:',
    verifyUrl,
    '',
    'This link expires in 24 hours and can only be used once.',
    'If you did not create or update a CUDA Solutions account, you can safely ignore this message.',
  ].join('\n');

  const html = `<!doctype html>
<html lang="en">
<body style="margin:0;padding:24px;background:#F8FAFC;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#0B0F19;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;margin:0 auto;background:#FFFFFF;border:1px solid #E2E8F0;border-radius:12px;overflow:hidden;">
    <tr>
      <td style="padding:24px 28px;background:#0B0F19;color:#FFFFFF;">
        <strong style="font-size:16px;letter-spacing:0.02em;">CUDA Solutions</strong>
      </td>
    </tr>
    <tr>
      <td style="padding:28px;">
        <h1 style="margin:0 0 12px;font-size:20px;line-height:1.3;color:#0B0F19;">Verify your email address</h1>
        <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#334155;">Hi ${safeName},</p>
        <p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#334155;">
          Confirm your email address for your CUDA Solutions account using the button below. This link expires in 24 hours and can only be used once.
        </p>
        <p style="margin:0 0 24px;">
          <a href="${safeUrl}" style="display:inline-block;padding:12px 22px;background:#4F46E5;color:#FFFFFF;text-decoration:none;border-radius:8px;font-weight:600;font-size:14px;">
            Verify email address
          </a>
        </p>
        <p style="margin:0 0 8px;font-size:13px;line-height:1.5;color:#475569;">
          If the button does not work, copy and paste this link into your browser:
        </p>
        <p style="margin:0 0 20px;font-size:12px;line-height:1.5;word-break:break-all;color:#4F46E5;">${safeUrl}</p>
        <p style="margin:0;font-size:12px;line-height:1.5;color:#64748B;">
          If you did not request this email, you can safely ignore it.
        </p>
      </td>
    </tr>
  </table>
</body>
</html>`;

  return { subject, text, html };
}

export async function requestEmailVerification(user, meta = {}) {
  if (user.emailVerifiedAt) {
    return {
      sent: false,
      alreadyVerified: true,
      message: 'Your email address is already verified.',
    };
  }

  const latest = await EmailVerificationToken.findOne({
    user: user._id,
    usedAt: null,
    expiresAt: { $gt: new Date() },
  })
    .sort({ createdAt: -1 })
    .lean();

  if (latest?.createdAt) {
    const elapsedMs = Date.now() - new Date(latest.createdAt).getTime();
    if (elapsedMs < VERIFY_RESEND_COOLDOWN_MS) {
      const retryAfterSeconds = Math.max(1, Math.ceil((VERIFY_RESEND_COOLDOWN_MS - elapsedMs) / 1000));
      throw new AppError(
        `Please wait ${retryAfterSeconds}s before requesting another verification email.`,
        429,
        [{ field: 'cooldown', message: `Retry after ${retryAfterSeconds}s`, retryAfterSeconds }],
      );
    }
  }

  if (env.isProd && !isMailConfigured()) {
    logger.error('email_verification_unconfigured', { userId: String(user._id) });
    throw new AppError(
      'Email delivery is not configured on the server right now. Please contact support.',
      503,
    );
  }

  const raw = crypto.randomBytes(32).toString('hex');
  const tokenHash = crypto.createHash('sha256').update(raw).digest('hex');

  await EmailVerificationToken.deleteMany({ user: user._id, usedAt: null });
  const record = await EmailVerificationToken.create({
    user: user._id,
    tokenHash,
    expiresAt: new Date(Date.now() + VERIFY_TOKEN_TTL_MS),
  });

  const link = `${env.clientUrl}/verify-email#token=${raw}`;
  const emailContent = buildVerificationEmail({ name: user.name, verifyUrl: link });

  try {
    await sendMail({
      to: user.email,
      ...emailContent,
    });
  } catch (err) {
    await EmailVerificationToken.deleteOne({ _id: record._id }).catch(() => {});
    logger.error('email_verification_send_failed', {
      userId: String(user._id),
      message: err?.message,
    });
    await writeAuditLog({
      action: 'EMAIL_VERIFY_FAILED',
      actor: user._id,
      actorEmail: user.email,
      ip: meta.ip,
      userAgent: meta.userAgent,
      success: false,
      metadata: { reason: err?.message || 'send_failed' },
    }).catch(() => {});
    throw new AppError(
      'We could not send the verification email right now. Please try again in a moment.',
      502,
    );
  }

  await writeAuditLog({
    action: 'EMAIL_VERIFY_REQUESTED',
    actor: user._id,
    actorEmail: user.email,
    ip: meta.ip,
    userAgent: meta.userAgent,
    success: true,
  });

  return {
    sent: true,
    alreadyVerified: false,
    cooldownSeconds: Math.floor(VERIFY_RESEND_COOLDOWN_MS / 1000),
    message: 'Verification email sent. Check your inbox and spam folder.',
  };
}

export async function confirmEmailVerification(token, sessionUserId, meta = {}) {
  const trimmed = String(token || '').trim();
  if (!trimmed) throw new AppError('Verification token is required', 400);

  const tokenHash = crypto.createHash('sha256').update(trimmed).digest('hex');
  const record = await EmailVerificationToken.findOne({ tokenHash });
  if (!record) {
    throw new AppError('Invalid or expired verification token', 400);
  }

  if (String(record.user) !== String(sessionUserId)) {
    throw new AppError('Invalid or expired verification token', 400);
  }

  if (record.usedAt) {
    throw new AppError('This verification link has already been used. Request a new verification email if needed.', 400);
  }

  if (record.expiresAt <= new Date()) {
    throw new AppError('This verification link has expired. Please request a new verification email.', 400);
  }

  const user = await User.findById(record.user);
  if (!user || !user.isActive) {
    throw new AppError('Account not found or inactive', 404);
  }

  const alreadyVerified = Boolean(user.emailVerifiedAt);
  if (!alreadyVerified) {
    user.emailVerifiedAt = new Date();
    await user.save();
  }

  record.usedAt = new Date();
  await record.save();
  await EmailVerificationToken.deleteMany({ user: user._id, usedAt: null });

  await writeAuditLog({
    action: 'EMAIL_VERIFIED',
    actor: user._id,
    actorEmail: user.email,
    ip: meta.ip,
    userAgent: meta.userAgent,
    success: true,
  });

  return { user, alreadyVerified };
}
