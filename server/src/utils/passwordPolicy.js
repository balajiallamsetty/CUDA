import {
  MIN_PASSWORD_LENGTH,
  ADMIN_MIN_PASSWORD_LENGTH,
  MAX_PASSWORD_LENGTH,
  isStaffRole,
} from '@vignak/shared';
import { AppError } from '../middleware/errorHandler.js';

const COMMON_WEAK_PASSWORDS = new Set([
  '12345678',
  '123456789',
  '1234567890',
  '87654321',
  'password',
  'password1',
  'password123',
  'passw0rd',
  'qwertyui',
  'qwerty123',
  'qwertyuiop',
  'letmein1',
  'welcome1',
  'admin123',
  'admin1234',
  'iloveyou',
  'sunshine',
  'princess',
  'football',
  'baseball',
  'abc12345',
  'abcd1234',
  '11111111',
  '00000000',
  'aaaaaaaa',
  'cudasolutions',
]);

export function isCommonOrCompromisedPassword(password, email = '') {
  const normalized = String(password || '').trim().toLowerCase();
  if (!normalized) return true;
  if (COMMON_WEAK_PASSWORDS.has(normalized)) return true;
  if (/^(.)\1+$/.test(normalized)) return true;
  const normalizedEmail = String(email || '').trim().toLowerCase();
  if (normalizedEmail && normalized === normalizedEmail) return true;
  const localPart = normalizedEmail.split('@')[0];
  if (localPart && localPart.length >= 6 && normalized === localPart) return true;
  return false;
}

export function assertPasswordPolicy(password, { role = 'USER', email = '', fieldLabel = 'Password' } = {}) {
  const value = typeof password === 'string' ? password : '';
  const minLength = isStaffRole(role) ? ADMIN_MIN_PASSWORD_LENGTH : MIN_PASSWORD_LENGTH;

  if (value.length < minLength) {
    throw new AppError(`${fieldLabel} must be at least ${minLength} characters`, 400);
  }
  if (value.length > MAX_PASSWORD_LENGTH) {
    throw new AppError(`${fieldLabel} must be at most ${MAX_PASSWORD_LENGTH} characters`, 400);
  }
  if (isCommonOrCompromisedPassword(value, email)) {
    throw new AppError(
      `This ${fieldLabel.toLowerCase()} is too common or matches your email. Choose a less predictable password or passphrase.`,
      400,
    );
  }
}
