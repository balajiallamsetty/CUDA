#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const vercel = JSON.parse(readFileSync(path.join(root, 'vercel.json'), 'utf8'));
const headers = (vercel.headers || []).flatMap((h) => h.headers.map((x) => x.key.toLowerCase()));
const required = [
  'content-security-policy',
  'strict-transport-security',
  'x-content-type-options',
  'referrer-policy',
  'permissions-policy',
  'x-frame-options',
];
const missing = required.filter((k) => !headers.includes(k));
if (missing.length) {
  console.error('Missing Vercel headers:', missing.join(', '));
  process.exit(1);
}

const catchAll = (vercel.rewrites || []).find(
  (r) => r.source === '/(.*)' || r.source === '/*',
);
if (catchAll) {
  console.error(`Catch-all SPA rewrite "${catchAll.source}" must not be present (returns 200 on unknown paths).`);
  process.exit(1);
}

const cspHeader = (vercel.headers || [])
  .flatMap((h) => h.headers)
  .find((h) => h.key.toLowerCase() === 'content-security-policy')?.value || '';
if (!cspHeader.includes("connect-src 'self' https://cuda-v8ms.onrender.com")) {
  console.error('CSP connect-src must include both self and https://cuda-v8ms.onrender.com.');
  process.exit(1);
}

console.log('vercel.json contains required SPA security headers and constrained SPA rewrites.');
