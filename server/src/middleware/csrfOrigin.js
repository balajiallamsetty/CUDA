import { env } from '../config/env.js';
import { AppError } from './errorHandler.js';

const MUTATING = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

function originFromReferer(referer) {
  try {
    return new URL(referer).origin;
  } catch {
    return '';
  }
}

export function csrfOriginGuard(req, res, next) {
  if (!MUTATING.has(req.method)) return next();
  if (req.originalUrl?.includes('/api/payments/webhook')) return next();

  const origin = req.get('origin');
  const referer = req.get('referer');
  if (!origin && !referer) {
    return next();
  }

  const candidate = origin || originFromReferer(referer);
  if (!candidate || !env.clientOrigins.includes(candidate)) {
    return next(new AppError('Invalid request origin', 403));
  }
  return next();
}
