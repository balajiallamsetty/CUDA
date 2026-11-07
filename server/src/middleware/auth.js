import { roleHasPermission, isStaffRole } from '@vignak/shared';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { AppError } from './errorHandler.js';

const COOKIE_NAME = 'vignak_token';

export function getAuthCookieOptions() {
  return {
    httpOnly: true,
    secure: env.isProd,
    sameSite: 'lax',
    maxAge: env.jwtExpiresMs,
    path: '/',
  };
}

export function signToken(user) {
  return jwt.sign(
    { sub: user._id.toString(), role: user.role, email: user.email },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn, algorithm: 'HS256' },
  );
}

export function setAuthCookie(res, token) {
  res.cookie(COOKIE_NAME, token, getAuthCookieOptions());
}

export function clearAuthCookie(res) {
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    secure: env.isProd,
    sameSite: 'lax',
    path: '/',
  });
}

function assertSessionStillValid(user, payload) {
  if (!payload.iat) return;
  const iatMs = payload.iat * 1000;
  const stamps = [user.passwordChangedAt, user.credentialsChangedAt].filter(Boolean);
  for (const stamp of stamps) {
    if (iatMs < new Date(stamp).getTime()) {
      throw new AppError('Session expired. Please sign in again.', 401);
    }
  }
}

export async function authenticate(req, res, next) {
  try {
    const token = req.cookies?.[COOKIE_NAME];
    if (!token) {
      throw new AppError('Authentication required', 401);
    }

    let payload;
    try {
      payload = jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] });
    } catch {
      throw new AppError('Invalid or expired session', 401);
    }

    const user = await User.findById(payload.sub);
    if (!user || !user.isActive) {
      throw new AppError('Authentication required', 401);
    }

    assertSessionStillValid(user, payload);
    req.user = user;
    return next();
  } catch (err) {
    return next(err);
  }
}

export async function optionalAuthenticate(req, res, next) {
  try {
    const token = req.cookies?.[COOKIE_NAME];
    if (!token) return next();
    const payload = jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] });
    const user = await User.findById(payload.sub);
    if (user && user.isActive) {
      try {
        assertSessionStillValid(user, payload);
        req.user = user;
      } catch {
        // treat as logged out
      }
    }
  } catch {
    // ignore
  }
  return next();
}

export function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AppError('Authentication required', 401));
    }
    if (roles.length && !roles.includes(req.user.role)) {
      return next(new AppError('Insufficient permissions', 403));
    }
    return next();
  };
}

export function requireStaff(req, res, next) {
  if (!req.user) {
    return next(new AppError('Authentication required', 401));
  }
  if (!isStaffRole(req.user.role)) {
    return next(new AppError('Insufficient permissions', 403));
  }
  return next();
}

export function authorizePermission(...permissions) {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AppError('Authentication required', 401));
    }
    const ok = permissions.some((p) => roleHasPermission(req.user.role, p));
    if (!ok) {
      return next(new AppError('Insufficient permissions', 403));
    }
    return next();
  };
}

export { COOKIE_NAME };
