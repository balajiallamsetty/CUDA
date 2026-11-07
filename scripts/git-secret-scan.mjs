#!/usr/bin/env node
import { execSync } from 'node:child_process';

const patterns = [
  /mongodb\+srv:\/\/[^<][^:]+:[^@]+@/i,
  /-----BEGIN (RSA |OPENSSH )?PRIVATE KEY-----/,
  /sk_live_[A-Za-z0-9]+/,
  /AKIA[0-9A-Z]{16}/,
];

let log = '';
try {
  log = execSync('git log -p --all --max-count=200', {
    encoding: 'utf8',
    maxBuffer: 20 * 1024 * 1024,
  });
} catch (err) {
  console.error('git log failed', err.message);
  process.exit(1);
}

let hits = 0;
for (const re of patterns) {
  const m = log.match(re);
  if (m) {
    hits += 1;
    const shown = `${m[0].slice(0, 8)}****`;
    console.log(`HIT ${re}: ${shown}`);
  }
}

if (!hits) {
  console.log('No high-confidence secret patterns in last 200 commits of git log -p.');
}
process.exit(0);
