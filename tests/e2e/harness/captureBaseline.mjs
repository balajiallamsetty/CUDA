import fs from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';

const base = process.env.BASELINE_URL || 'http://127.0.0.1:5175';
const outDir = path.resolve('docs/ui/before');
const routes = [
  ['home', '/'],
  ['project-assistance', '/project-assistance'],
  ['domain', '/project-assistance/domains/web'],
  ['about', '/about'],
  ['services', '/services'],
  ['service-detail', '/services/web-development'],
  ['talks', '/talks'],
  ['portfolio', '/portfolio'],
  ['contact', '/contact'],
  ['start-project', '/start-project'],
  ['privacy', '/privacy'],
  ['terms', '/terms'],
  ['login', '/login'],
  ['register', '/register'],
  ['forgot-password', '/forgot-password'],
  ['admin-login', '/admin/login'],
  ['not-found', '/this-page-does-not-exist'],
];
const widths = [320, 360, 375, 390, 414, 768, 1024, 1280, 1440];

fs.mkdirSync(outDir, { recursive: true });
for (const file of fs.readdirSync(outDir)) {
  if (file.endsWith('.png')) fs.unlinkSync(path.join(outDir, file));
}

const browser = await chromium.launch();
const page = await browser.newPage();
await page.route('**/api/**', (route) => route.fulfill({
  status: 401,
  contentType: 'application/json',
  body: JSON.stringify({ success: false, message: 'Authentication required' }),
}));
for (const [name, route] of routes) {
  for (const width of widths) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto(`${base}${route}`, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => !document.body.innerText.includes('Loading…'), null, { timeout: 15000 }).catch(() => {});
    await page.screenshot({ path: path.join(outDir, `${name}-${width}.png`), fullPage: true });
  }
}
await browser.close();
process.stdout.write(`baseline shots ${routes.length * widths.length}\n`);
