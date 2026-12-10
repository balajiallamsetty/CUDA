import crypto from 'crypto';
import { User } from '../models/User.js';
import { PasswordResetToken } from '../models/PasswordResetToken.js';
import { EmailVerificationToken } from '../models/EmailVerificationToken.js';
import { AppError } from '../middleware/errorHandler.js';
import { writeAuditLog } from './auditService.js';
import { clearAuthCookie, setAuthCookie, signToken } from '../middleware/auth.js';
import { env } from '../config/env.js';
import { isMailConfigured, sendMail } from '../utils/mailer.js';
import { logger } from '../utils/logger.js';
import { ROLES, CUSTOMER_TYPES, CUSTOMER_TYPE_VALUES, isStaffRole } from '@vignak/shared';
import { applyLoginBackoff, recordFailedLogin, clearLoginFailures } from '../utils/loginLockout.js';
import { assertPasswordPolicy } from '../utils/passwordPolicy.js';
import { requestEmailVerification } from './emailVerificationService.js';

const GENERIC_RESET_MESSAGE =
  'If an account exists for that email, password reset instructions have been sent.';

export async function registerUser(payload, meta = {}) {
  const email = String(payload.email || '').toLowerCase().trim();
  const password = payload.password;
  const name = String(payload.name || '').trim();

  if (!name || !email || !password) {
    throw new AppError('Name, email and password are required', 400);
  }
  assertPasswordPolicy(password, { role: ROLES.USER, email, fieldLabel: 'Password' });
  if (payload.passwordConfirm !== undefined && payload.passwordConfirm !== password) {
    throw new AppError('Passwords do not match', 400);
  }

  const existing = await User.findOne({ email });
  if (existing) {
    throw new AppError('An account with this email already exists', 409);
  }

  const passwordHash = await User.hashPassword(password);
  const customerType =
    payload.customerType && CUSTOMER_TYPE_VALUES.includes(payload.customerType)
      ? payload.customerType
      : CUSTOMER_TYPES.STUDENT;
  const user = await User.create({
    name,
    email,
    passwordHash,
    role: ROLES.USER,
    customerType,
    phone: payload.phone || '',
    institution: payload.institution || '',
    course: payload.course || '',
    year: payload.year || '',
  });

  const token = signToken(user);
  await writeAuditLog({
    action: 'AUTH_REGISTER',
    actor: user._id,
    actorEmail: user.email,
    ip: meta.ip,
    userAgent: meta.userAgent,
    success: true,
  });

  let verificationEmailSent = false;
  if (isMailConfigured()) {
    try {
      const verifyResult = await requestEmailVerification(user, meta);
      verificationEmailSent = Boolean(verifyResult?.sent);
    } catch (err) {
      logger.warn('register_verification_email_skipped', {
        userId: String(user._id),
        message: err?.message,
      });
    }
  }

  return { user, token, verificationEmailSent };
}

export async function loginUser({ email, password }, meta = {}) {
  const normalized = String(email || '').toLowerCase();
  await applyLoginBackoff(normalized);

  const user = await User.findOne({ email: normalized }).select('+passwordHash');
  if (!user || !user.isActive) {
    recordFailedLogin(normalized);
    logger.warn('login_failed', { reason: 'unknown_user' });
    await writeAuditLog({
      action: 'AUTH_LOGIN_FAILED',
      actorEmail: email,
      ip: meta.ip,
      userAgent: meta.userAgent,
      success: false,
    });
    throw new AppError('Invalid email or password', 401);
  }

  const match = await user.comparePassword(password);
  if (!match) {
    recordFailedLogin(normalized);
    logger.warn('login_failed', { reason: 'bad_password' });
    await writeAuditLog({
      action: 'AUTH_LOGIN_FAILED',
      actor: user._id,
      actorEmail: user.email,
      ip: meta.ip,
      userAgent: meta.userAgent,
      success: false,
    });
    throw new AppError('Invalid email or password', 401);
  }

  clearLoginFailures(normalized);
  user.lastLoginAt = new Date();
  await user.save();

  const token = signToken(user);
  await writeAuditLog({
    action: 'AUTH_LOGIN',
    actor: user._id,
    actorEmail: user.email,
    ip: meta.ip,
    userAgent: meta.userAgent,
    success: true,
  });

  return { user, token };
}

export function attachAuthCookie(res, token) {
  setAuthCookie(res, token);
}

export async function logoutUser(req, res) {
  clearAuthCookie(res);
  if (req.user) {
    await writeAuditLog({
      action: 'AUTH_LOGOUT',
      actor: req.user._id,
      actorEmail: req.user.email,
      ip: req.ip,
      userAgent: req.get?.('user-agent') || metaUserAgent(req),
      success: true,
    });
  }
}

function metaUserAgent(req) {
  return typeof req.get === 'function' ? req.get('user-agent') : undefined;
}

function hashToken(raw) {
  return crypto.createHash('sha256').update(raw).digest('hex');
}

function escapeHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Deliver reset link via configured mail provider when available; log in development. */
export async function sendPasswordResetEmail(email, resetUrl) {
  const safeUrl = escapeHtml(resetUrl);
  await sendMail({
    to: email,
    subject: 'Reset your CUDA Solutions password',
    text: `Reset your CUDA Solutions password using this link (expires in 1 hour):\n\n${resetUrl}\n\nIf you did not request a password reset, you can ignore this email.\n`,
    html: `
      <div style="font-family:Inter,Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px;color:#0B0F19;background:#FFFFFF;border:1px solid #E2E8F0;border-radius:12px">
        <p style="font-size:12px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#4F46E5;margin:0 0 8px">CUDA Solutions</p>
        <h1 style="font-size:22px;margin:0 0 12px;color:#0B0F19">Reset your password</h1>
        <p style="font-size:15px;line-height:1.6;color:#1E293B;margin:0 0 20px">
          We received a request to reset your CUDA Solutions account password. This link expires in 1 hour and can only be used once.
        </p>
        <p style="margin:0 0 20px">
          <a href="${safeUrl}" style="display:inline-block;padding:12px 22px;background:#4F46E5;color:#FFFFFF;text-decoration:none;font-weight:600;border-radius:8px">Reset password</a>
        </p>
        <p style="font-size:13px;line-height:1.5;color:#475569;margin:0 0 8px">
          If the button does not open, paste this link into your browser:
        </p>
        <p style="font-size:12px;word-break:break-all;color:#475569;margin:0 0 16px">${safeUrl}</p>
        <p style="font-size:12px;color:#64748B;margin:0">
          If you did not request a password reset, you can safely ignore this email.
        </p>
      </div>
    `.trim(),
  });
}

export async function requestPasswordReset(email, meta = {}) {
  const normalized = String(email || '').toLowerCase().trim();

  // Production fail-closed: no token without mail provider (still generic response)
  if (env.isProd && !isMailConfigured()) {
    await writeAuditLog({
      action: 'AUTH_PASSWORD_RESET_REQUESTED',
      actorEmail: normalized,
      ip: meta.ip,
      userAgent: meta.userAgent,
      success: false,
      metadata: { reason: 'mail_not_configured' },
    });
    return { message: GENERIC_RESET_MESSAGE };
  }

  const user = await User.findOne({ email: normalized, isActive: true });

  if (user) {
    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = hashToken(rawToken);
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

    await PasswordResetToken.deleteMany({ user: user._id, usedAt: null });
    const record = await PasswordResetToken.create({ user: user._id, tokenHash, expiresAt });

    const resetPath = isStaffRole(user.role) ? '/admin/reset-password' : '/reset-password';
    const resetUrl = `${env.clientUrl}${resetPath}#token=${rawToken}`;
    try {
      await sendPasswordResetEmail(user.email, resetUrl);
    } catch (err) {
      await PasswordResetToken.deleteOne({ _id: record._id }).catch(() => {});
      logger.error('password_reset_mail_failed', { reason: err.message });
      await writeAuditLog({
        action: 'AUTH_PASSWORD_RESET_REQUESTED',
        actor: user._id,
        actorEmail: user.email,
        ip: meta.ip,
        userAgent: meta.userAgent,
        success: false,
        metadata: { reason: 'mail_delivery_failed' },
      });
      return { message: GENERIC_RESET_MESSAGE };
    }

    await writeAuditLog({
      action: 'AUTH_PASSWORD_RESET_REQUESTED',
      actor: user._id,
      actorEmail: user.email,
      ip: meta.ip,
      userAgent: meta.userAgent,
      success: true,
    });
  } else {
    await writeAuditLog({
      action: 'AUTH_PASSWORD_RESET_REQUESTED',
      actorEmail: normalized,
      ip: meta.ip,
      userAgent: meta.userAgent,
      success: true,
      metadata: { matched: false },
    });
  }

  return { message: GENERIC_RESET_MESSAGE };
}

export async function resetPasswordWithToken({ token, password }, meta = {}) {
  if (!token || !password) {
    throw new AppError('Invalid reset request', 400);
  }

  const tokenHash = hashToken(token);
  const record = await PasswordResetToken.findOne({
    tokenHash,
    usedAt: null,
    expiresAt: { $gt: new Date() },
  });

  if (!record) {
    throw new AppError('Invalid or expired reset token', 400);
  }

  const user = await User.findById(record.user).select('+passwordHash');
  if (!user || !user.isActive) {
    throw new AppError('Invalid or expired reset token', 400);
  }

  assertPasswordPolicy(password, { role: user.role, email: user.email, fieldLabel: 'Password' });

  user.passwordHash = await User.hashPassword(password);
  user.passwordChangedAt = new Date();
  await user.save();

  record.usedAt = new Date();
  await record.save();
  await PasswordResetToken.deleteMany({ user: user._id, usedAt: null });
  await EmailVerificationToken.deleteMany({ user: user._id, usedAt: null });

  await writeAuditLog({
    action: 'AUTH_PASSWORD_RESET',
    actor: user._id,
    actorEmail: user.email,
    ip: meta.ip,
    userAgent: meta.userAgent,
    success: true,
  });

  return { message: 'Password updated successfully. You can sign in now.' };
}

export async function changePassword(userId, { currentPassword, newPassword }, meta = {}) {
  const user = await User.findById(userId).select('+passwordHash');
  if (!user || !user.isActive) {
    throw new AppError('Authentication required', 401);
  }

  const match = await user.comparePassword(currentPassword);
  if (!match) {
    throw new AppError('Current password is incorrect', 400);
  }

  assertPasswordPolicy(newPassword, { role: user.role, email: user.email, fieldLabel: 'New password' });

  user.passwordHash = await User.hashPassword(newPassword);
  user.passwordChangedAt = new Date();
  await user.save();
  await PasswordResetToken.deleteMany({ user: user._id, usedAt: null });
  await EmailVerificationToken.deleteMany({ user: user._id, usedAt: null });

  await writeAuditLog({
    action: 'AUTH_PASSWORD_CHANGED',
    actor: user._id,
    actorEmail: user.email,
    ip: meta.ip,
    userAgent: meta.userAgent,
    success: true,
  });

  return { message: 'Password changed successfully.' };
}
