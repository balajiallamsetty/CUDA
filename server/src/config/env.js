import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
if (process.env.NODE_ENV !== 'test') {
  dotenv.config({ path: path.resolve(__dirname, '../../.env') });
  dotenv.config({ path: path.resolve(__dirname, '../.env') });
}

function parseOrigins(raw) {
  const fallback = 'http://127.0.0.1:5173';
  return String(raw || fallback)
    .split(',')
    .map((s) => s.trim().replace(/\/$/, ''))
    .filter(Boolean);
}

function parseExpiresToMs(value) {
  const raw = String(value || '7d');
  const match = raw.match(/^(\d+)([smhd])$/i);
  if (!match) return 7 * 24 * 60 * 60 * 1000;
  const n = Number(match[1]);
  const unit = match[2].toLowerCase();
  const mult = { s: 1000, m: 60 * 1000, h: 60 * 60 * 1000, d: 24 * 60 * 60 * 1000 };
  return n * (mult[unit] || 86400000);
}

export function loadEnv(source = process.env) {
  const nodeEnv = source.NODE_ENV || 'development';
  const isProd = nodeEnv === 'production';
  const isTest = nodeEnv === 'test';
  const isDev = nodeEnv === 'development';

  const jwtSecret = source.JWT_SECRET || '';
  const missing = [];

  if (!jwtSecret || jwtSecret.length < 32) missing.push('JWT_SECRET');
  if (isProd && !source.MONGODB_URI) missing.push('MONGODB_URI');
  if (isProd && !source.CLIENT_URL) missing.push('CLIENT_URL');

  if (missing.length) {
    throw new Error(`Missing or invalid environment variables: ${missing.join(', ')}`);
  }

  const clientOrigins = parseOrigins(source.CLIENT_URL);
  const jwtExpiresIn = source.JWT_EXPIRES_IN || '7d';
  const canonicalProdClient = isProd
    ? (clientOrigins.find((o) => o === 'https://cudasolutions.org') || clientOrigins[0])
    : clientOrigins[0];

  return {
    port: Number(source.PORT) || 5000,
    nodeEnv,
    mongodbUri: source.MONGODB_URI || '',
    jwtSecret,
    jwtExpiresIn,
    jwtExpiresMs: parseExpiresToMs(jwtExpiresIn),
    clientUrl: canonicalProdClient,
    clientOrigins,
    uploadDir: source.UPLOAD_DIR || '',
    paymentProvider: source.PAYMENT_PROVIDER || '',
    paymentWebhookSecret: source.PAYMENT_WEBHOOK_SECRET || '',
    trustProxyHops: 1,
    isProd,
    isTest,
    isDev,
    emailProvider: String(source.EMAIL_PROVIDER || '').trim().toLowerCase(),
    resendApiKey: source.RESEND_API_KEY || '',
    brevoApiKey: source.BREVO_API_KEY || '',
    brevoFromEmail: String(source.BREVO_FROM_EMAIL || source.EMAIL_FROM || source.SMTP_FROM || 'noreply@cudasolutions.org').trim(),
    brevoFromName: String(source.BREVO_FROM_NAME || 'CUDA Solutions').trim(),
    emailFrom: source.EMAIL_FROM || source.SMTP_FROM || 'noreply@cudasolutions.org',
    smtp: {
      host: source.SMTP_HOST || '',
      port: Number(source.SMTP_PORT) || 587,
      user: source.SMTP_USER || '',
      pass: source.SMTP_PASS || '',
      from: source.SMTP_FROM || 'noreply@cudasolutions.org',
    },
  };
}

export const env = loadEnv();
