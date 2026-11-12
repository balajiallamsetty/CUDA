import fs from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';
import { detectIssues } from './detect.mjs';

const base = process.env.PLAYWRIGHT_BASE || 'http://127.0.0.1:5174';
const widths = [320, 360, 375, 390, 414, 768, 1024, 1280, 1440];
const manifest = JSON.parse(fs.readFileSync(path.resolve('tests/e2e/routes.manifest.json'), 'utf8'));
const creds = JSON.parse(fs.readFileSync(path.resolve('tests/e2e/.e2e-credentials.json'), 'utf8'));

function fill(route) {
  return route.replace(/:(\w+)/g, (_, key) => creds.ids[key] || key);
}

const jobs = [
  ...manifest.public.map((route) => ({ route, auth: null })),
  ...manifest.user.map((route) => ({ route: fill(route), auth: 'user' })),
  ...manifest.admin.map((route) => ({ route: fill(route), auth: 'admin' })),
];

const browser = await chromium.launch();
const page = await browser.newPage();
const rows = [];
const shotDir = path.resolve('docs/ui/after');
fs.mkdirSync(shotDir, { recursive: true });

async function login(role) {
  const account = creds.users[role];
  const res = await page.request.post(`${base}/api/auth/login`, {
    data: { email: account.email, password: account.password },
  });
  if (!res.ok()) throw new Error(`login ${role} ${res.status()}`);
}

for (const job of jobs) {
  if (job.auth) await login(job.auth);
  for (const width of widths) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto(`${base}${job.route}`, { waitUntil: 'domcontentloaded' });
    const slug = `${job.route.replace(/[^\w]+/g, '_').replace(/^_+/, '')}-${width}.png`;
    await page.screenshot({ path: path.join(shotDir, slug), fullPage: true });
    const issues = await detectIssues(page);
    for (const issue of issues) {
      if (issue.status === 'justified') continue;
      rows.push({ page: job.route, width, ...issue, shot: slug, status: 'open' });
    }
  }
}
await browser.close();

const keyPages = [
  ['/', null],
  ['/start-project', null],
  ['/contact', null],
  ['/login', null],
  ['/dashboard', 'user'],
  ['/dashboard/projects/' + creds.ids.workProject, 'user'],
  ['/admin/leads', 'admin'],
  ['/admin/settings', 'admin'],
];

const extra = [];
const extraBrowser = await chromium.launch();
for (const [route, role] of keyPages) {
  const context = await extraBrowser.newContext();
  const extraPage = await context.newPage();
  if (role) {
    const account = creds.users[role];
    const res = await extraPage.request.post(`${base}/api/auth/login`, {
      data: { email: account.email, password: account.password },
    });
    if (!res.ok()) throw new Error(`login ${role} ${res.status()}`);
  }
  await extraPage.setViewportSize({ width: 667, height: 375 });
  await extraPage.goto(`${base}${route}`, { waitUntil: 'domcontentloaded' });
  const landscape = await detectIssues(extraPage);
  extra.push({ route, condition: 'landscape 667x375', issues: landscape.filter((item) => item.status !== 'justified').length });
  await extraPage.emulateMedia({ reducedMotion: 'reduce' });
  await extraPage.setViewportSize({ width: 390, height: 844 });
  await extraPage.goto(`${base}${route}`, { waitUntil: 'domcontentloaded' });
  const motion = await detectIssues(extraPage);
  extra.push({ route, condition: 'prefers-reduced-motion', issues: motion.filter((item) => item.status !== 'justified').length });
  await extraPage.emulateMedia({ reducedMotion: 'no-preference' });
  await extraPage.goto(`${base}${route}`, { waitUntil: 'domcontentloaded' });
  await extraPage.addStyleTag({ content: 'html { font-size: 32px !important; }' });
  const zoomed = await detectIssues(extraPage);
  extra.push({ route, condition: '200% root font', issues: zoomed.filter((item) => item.status !== 'justified').length });
  await context.close();
}
await extraBrowser.close();

const md = [
  '# Responsive audit',
  '',
  'Generated from `tests/e2e/harness/captureAudit.mjs`. Inline `p a` links are exempt. Footer, nav, and buttons must be at least 44px, or 24px with 24px spacing (`justified`, omitted here).',
  '',
  '**Before screenshots** in `docs/ui/before/` are the production build of merge-base `bb21881` (public routes), taken after the route chunk replaced the suspense fallback. The earlier post-polish set was replaced. Authenticated before-shots: **Not verified**.',
  '',
  '| Page | Width | Issue | Selector | Shot | Severity | Status |',
  '|---|---:|---|---|---|---|---|',
  ...rows.map((row) => `| ${row.page} | ${row.width} | ${row.issue} | \`${row.selector}\` | ${row.shot} | ${row.severity} | ${row.status} |`),
  '',
  rows.length === 0 ? 'No open issues from the detector.' : '',
  '',
  '## Key-page conditions',
  '',
  'Keyboard drawers are covered by `tests/e2e/drawers.spec.js`. Loading, empty, and error states use route mocks in `tests/e2e/harness/auth.mjs` (`forceState`).',
  '',
  '| Page | Condition | Open detector issues |',
  '|---|---|---:|',
  ...extra.map((row) => `| ${row.route} | ${row.condition} | ${row.issues} |`),
  '',
].join('\n');
fs.writeFileSync(path.resolve('docs/ui/RESPONSIVE_AUDIT.md'), md);
fs.writeFileSync(path.resolve('docs/ui/audit-results.json'), JSON.stringify(rows, null, 2));
process.stdout.write(`audit rows ${rows.length}\n`);
