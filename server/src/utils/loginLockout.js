const WINDOW_MS = 15 * 60 * 1000;
const MAX_DELAY_MS = 8000;
const BASE_DELAY_MS = process.env.NODE_ENV === 'test' ? 40 : 400;

const buckets = new Map();

function keyFor(email) {
  return String(email || '').toLowerCase().trim();
}

function prune(now) {
  for (const [key, row] of buckets.entries()) {
    if (now - row.windowStart > WINDOW_MS) {
      buckets.delete(key);
    }
  }
}

export function delayMsForFailures(failures) {
  const n = Number(failures) || 0;
  if (n <= 2) return 0;
  const exp = n - 3;
  return Math.min(MAX_DELAY_MS, BASE_DELAY_MS * 2 ** Math.max(0, exp));
}

export function getLoginDelayMs(email) {
  prune(Date.now());
  const row = buckets.get(keyFor(email));
  if (!row) return 0;
  return delayMsForFailures(row.failures);
}

export async function applyLoginBackoff(email) {
  const ms = getLoginDelayMs(email);
  if (ms > 0) {
    await new Promise((resolve) => setTimeout(resolve, ms));
  }
  return ms;
}

export function recordFailedLogin(email) {
  const now = Date.now();
  const key = keyFor(email);
  let row = buckets.get(key);
  if (!row || now - row.windowStart > WINDOW_MS) {
    row = { windowStart: now, failures: 0 };
  }
  row.failures += 1;
  buckets.set(key, row);
  return delayMsForFailures(row.failures);
}

export function clearLoginFailures(email) {
  buckets.delete(keyFor(email));
}

export function resetLoginLockoutForTests() {
  buckets.clear();
}

export const LOGIN_LOCKOUT = { WINDOW_MS, MAX_DELAY_MS, BASE_DELAY_MS };
