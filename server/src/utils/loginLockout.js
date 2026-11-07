const FAIL_LIMIT = 8;
const WINDOW_MS = 15 * 60 * 1000;
const LOCK_MS = 15 * 60 * 1000;

const buckets = new Map();

function keyFor(email) {
  return String(email || '').toLowerCase().trim();
}

function prune(now) {
  for (const [key, row] of buckets.entries()) {
    if (row.lockUntil && row.lockUntil < now && now - row.windowStart > WINDOW_MS) {
      buckets.delete(key);
    }
  }
}

export function assertNotLocked(email) {
  prune(Date.now());
  const row = buckets.get(keyFor(email));
  if (row?.lockUntil && row.lockUntil > Date.now()) {
    return true;
  }
  return false;
}

export function recordFailedLogin(email) {
  const now = Date.now();
  const key = keyFor(email);
  let row = buckets.get(key);
  if (!row || now - row.windowStart > WINDOW_MS) {
    row = { windowStart: now, failures: 0, lockUntil: 0 };
  }
  row.failures += 1;
  if (row.failures >= FAIL_LIMIT) {
    row.lockUntil = now + LOCK_MS;
  }
  buckets.set(key, row);
}

export function clearLoginFailures(email) {
  buckets.delete(keyFor(email));
}

export const LOGIN_LOCKOUT = { FAIL_LIMIT, WINDOW_MS, LOCK_MS };
