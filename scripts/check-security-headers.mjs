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
console.log('vercel.json contains required SPA security headers.');
