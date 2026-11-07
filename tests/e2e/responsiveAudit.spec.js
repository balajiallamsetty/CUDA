import { test } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const RUN = process.env.RESPONSIVE_AUDIT === '1';
const PHASE = process.env.RESPONSIVE_PHASE || 'before';

const PAGES = [
  { name: 'home', path: '/' },
  { name: 'project-assistance', path: '/project-assistance' },
  { name: 'about', path: '/about' },
  { name: 'services', path: '/services' },
  { name: 'talks', path: '/talks' },
  { name: 'portfolio', path: '/portfolio' },
  { name: 'contact', path: '/contact' },
  { name: 'start-project', path: '/start-project' },
  { name: 'privacy', path: '/privacy' },
  { name: 'terms', path: '/terms' },
  { name: 'login', path: '/login' },
  { name: 'register', path: '/register' },
  { name: 'forgot-password', path: '/forgot-password' },
  { name: 'admin-login', path: '/admin/login' },
  { name: 'not-found', path: '/this-page-does-not-exist' },
];

const WIDTHS = PHASE === 'after'
  ? [360, 768, 1280]
  : [320, 360, 375, 390, 414, 768, 1024, 1280, 1440];

test.describe('responsive audit capture', () => {
  test.skip(!RUN, 'Set RESPONSIVE_AUDIT=1 to capture screenshots');

  test('capture public pages and write issue table', async ({ page }) => {
    test.setTimeout(180_000);
    const root = path.resolve('docs/ui', PHASE);
    fs.mkdirSync(root, { recursive: true });
    const issues = [];

    for (const route of PAGES) {
      for (const width of WIDTHS) {
        await page.setViewportSize({ width, height: 844 });
        await page.goto(route.path, { waitUntil: 'domcontentloaded' });
        const shot = `${route.name}-${width}.png`;
        await page.screenshot({ path: path.join(root, shot), fullPage: true });

        const metrics = await page.evaluate(() => {
          const overflow = document.documentElement.scrollWidth > window.innerWidth + 1;
          const inputs = [...document.querySelectorAll('input, textarea, select, button, a')];
          const tinyTap = inputs.filter((el) => {
            const r = el.getBoundingClientRect();
            return r.width > 0 && r.height > 0 && (r.width < 44 || r.height < 44);
          }).length;
          const smallFont = [...document.querySelectorAll('input, textarea, select')].filter((el) => {
            const size = Number.parseFloat(getComputedStyle(el).fontSize);
            return size && size < 16;
          }).length;
          return { overflow, tinyTap, smallFont, inner: window.innerWidth, scroll: document.documentElement.scrollWidth };
        });

        if (metrics.overflow) {
          issues.push({
            page: route.path,
            width,
            issue: `horizontal overflow (${metrics.scroll} > ${metrics.inner})`,
            shot,
            severity: 'high',
          });
        }
        if (width <= 414 && metrics.smallFont) {
          issues.push({
            page: route.path,
            width,
            issue: `${metrics.smallFont} form controls under 16px font`,
            shot,
            severity: 'medium',
          });
        }
        if (width <= 414 && metrics.tinyTap > 8) {
          issues.push({
            page: route.path,
            width,
            issue: `${metrics.tinyTap} tap targets under 44px`,
            shot,
            severity: 'medium',
          });
        }
      }
    }

    const md = [
      '# Responsive audit',
      '',
      `**Phase:** ${PHASE}`,
      `**Method:** Playwright Chromium, public routes only. Dashboard/admin: **Not verified** (API not started). WebKit: see verification notes.`,
      '',
      '| Page | Width | Issue | Shot | Severity |',
      '|---|---:|---|---|---|',
      ...issues.map((row) => `| ${row.page} | ${row.width} | ${row.issue} | ${row.shot} | ${row.severity} |`),
      '',
      issues.length === 0 ? '_Overflow detector found no horizontal overflow on public pages at the listed widths.**' : '',
    ].join('\n');
    fs.writeFileSync(path.resolve('docs/ui', PHASE === 'before' ? 'RESPONSIVE_AUDIT.md' : 'RESPONSIVE_AFTER.md'), md);
  });
});
