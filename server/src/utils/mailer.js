import { env } from '../config/env.js';
import { logger } from './logger.js';

export const BREVO_API_URL = 'https://api.brevo.com/v3/smtp/email';
const REQUEST_TIMEOUT_MS = 10000;

let testTransport = null;

/** Allow tests to inject a deterministic mail transport without touching external networks. */
export function setMailTransportForTests(fn) {
  testTransport = typeof fn === 'function' ? fn : null;
}

export function resolveEmailProvider(cfg = env) {
  if (testTransport) return 'test';
  const explicit = String(cfg.emailProvider || '').trim().toLowerCase();
  if (explicit === 'brevo') return cfg.brevoApiKey ? 'brevo' : 'none';
  if (explicit === 'smtp') return cfg.smtp?.host ? 'smtp' : 'none';
  if (explicit === 'resend') return cfg.resendApiKey ? 'resend' : 'none';
  if (explicit) return 'none';

  if (cfg.brevoApiKey) return 'brevo';
  if (cfg.resendApiKey) return 'resend';
  if (cfg.smtp?.host) return 'smtp';
  return 'none';
}

export function isMailConfigured(cfg = env) {
  return resolveEmailProvider(cfg) !== 'none';
}

/** Preserved alias for existing callers/tests. */
export function isSmtpConfigured() {
  return isMailConfigured();
}

function getFromAddress(cfg = env) {
  const raw = cfg.emailFrom || cfg.smtp?.from || 'noreply@cudasolutions.org';
  return raw.includes('<') ? raw : `CUDA Solutions <${raw}>`;
}

function extractEmailAddress(raw) {
  const value = String(raw || '').trim();
  return value.match(/<([^>]+)>/)?.[1]?.trim() || value;
}

function parseRetryAfterMs(headers) {
  const raw = headers?.get?.('retry-after');
  if (!raw) return 400;
  const seconds = Number(raw);
  if (Number.isFinite(seconds) && seconds > 0) {
    return Math.min(2000, Math.round(seconds * 1000));
  }
  return 500;
}

async function sendViaResend({ to, subject, text, html }, cfg = env) {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${cfg.resendApiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: getFromAddress(cfg),
      to: [to],
      subject,
      text,
      ...(html ? { html } : {}),
    }),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  if (!res.ok) {
    const errBody = await res.text().catch(() => '');
    const err = new Error(`Resend API error (${res.status}): ${errBody.slice(0, 200)}`);
    err.statusCode = res.status;
    err.retryable = res.status >= 500 || res.status === 429;
    throw err;
  }
  return { queued: true, provider: 'resend' };
}

export async function sendViaBrevo({ to, subject, text, html }, cfg = env) {
  const senderEmail = extractEmailAddress(
    cfg.brevoFromEmail || cfg.emailFrom || cfg.smtp?.from || 'noreply@cudasolutions.org',
  );
  const senderName = String(cfg.brevoFromName || 'CUDA Solutions').trim() || 'CUDA Solutions';
  if (!cfg.brevoApiKey) {
    throw new Error('BREVO_API_KEY is missing');
  }
  if (!senderEmail || !senderEmail.includes('@')) {
    throw new Error('BREVO_FROM_EMAIL must be a valid verified Brevo sender email');
  }

  let res;
  try {
    res = await fetch(BREVO_API_URL, {
      method: 'POST',
      headers: {
        'api-key': cfg.brevoApiKey,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        sender: { name: senderName, email: senderEmail },
        to: [{ email: to }],
        subject,
        textContent: text,
        ...(html ? { htmlContent: html } : {}),
      }),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch (err) {
    const isTimeout = err?.name === 'TimeoutError' || err?.name === 'AbortError';
    const wrapped = new Error(
      isTimeout ? 'Brevo API request timed out' : `Brevo API network error: ${err?.message || 'request failed'}`,
    );
    wrapped.statusCode = isTimeout ? 504 : 502;
    wrapped.retryable = true;
    throw wrapped;
  }

  if (!res.ok) {
    const rawBody = await res.text().catch(() => '');
    let safeDetail = rawBody.slice(0, 200);
    try {
      const parsed = JSON.parse(rawBody);
      safeDetail = parsed?.message || parsed?.code || safeDetail;
    } catch {
      // keep truncated plain text
    }
    const err = new Error(`Brevo API error (${res.status}): ${safeDetail}`);
    err.statusCode = res.status;
    err.retryable = res.status === 429 || res.status >= 500;
    if (res.status === 429) {
      err.retryAfterMs = parseRetryAfterMs(res.headers);
    }
    throw err;
  }

  const data = await res.json().catch(() => ({}));
  return { queued: true, provider: 'brevo', messageId: data?.messageId || null };
}

async function sendViaSmtp({ to, subject, text, html }, cfg = env) {
  const nodemailer = await import('nodemailer');
  const transporter = nodemailer.createTransport({
    host: cfg.smtp.host,
    port: cfg.smtp.port,
    secure: cfg.smtp.port === 465,
    connectionTimeout: REQUEST_TIMEOUT_MS,
    greetingTimeout: REQUEST_TIMEOUT_MS,
    socketTimeout: 15000,
    auth: cfg.smtp.user
      ? { user: cfg.smtp.user, pass: cfg.smtp.pass }
      : undefined,
  });

  try {
    await transporter.sendMail({
      from: getFromAddress(cfg),
      to,
      subject,
      text,
      ...(html ? { html } : {}),
    });
    return { queued: true, provider: 'smtp' };
  } catch (err) {
    const code = err?.code || '';
    err.retryable = ['ETIMEDOUT', 'ECONNRESET', 'EAI_AGAIN', 'ESOCKET'].includes(code)
      || (err?.responseCode && err.responseCode >= 500);
    throw err;
  }
}

export async function sendMail({ to, subject, text, html }, cfg = env) {
  const provider = resolveEmailProvider(cfg);

  if (provider === 'test') {
    return testTransport({ from: getFromAddress(cfg), to, subject, text, html });
  }

  if (provider === 'none') {
    if (cfg.isProd) {
      throw new Error('Email delivery provider is not configured');
    }
    if (!cfg.isTest) {
      console.info(`[mailer:dev] To: ${to}\nSubject: ${subject}\n${text}`);
    }
    return { queued: false, logged: true, provider: 'dev-log' };
  }

  const dispatch = async () => {
    if (provider === 'resend') return sendViaResend({ to, subject, text, html }, cfg);
    if (provider === 'brevo') return sendViaBrevo({ to, subject, text, html }, cfg);
    return sendViaSmtp({ to, subject, text, html }, cfg);
  };

  try {
    return await dispatch();
  } catch (firstErr) {
    if (!firstErr?.retryable) {
      logger.error('mail_send_failed', { provider, statusCode: firstErr?.statusCode, message: firstErr?.message });
      throw firstErr;
    }
    const waitMs = cfg.isTest ? 10 : (firstErr?.retryAfterMs || 400);
    await new Promise((r) => setTimeout(r, waitMs));
    try {
      return await dispatch();
    } catch (secondErr) {
      logger.error('mail_send_retry_failed', { provider, statusCode: secondErr?.statusCode, message: secondErr?.message });
      throw secondErr;
    }
  }
}
