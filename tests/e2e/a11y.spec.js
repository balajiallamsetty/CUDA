import { test, expect } from '@playwright/test';

const PAGES = ['/', '/start-project', '/contact', '/login'];

test.describe('axe public pages (dev)', () => {
  test.skip(!!process.env.CI, 'axe is a local/dev gate; CI uses functional e2e');

  for (const path of PAGES) {
    test(`${path} has no serious/critical axe violations`, async ({ page }) => {
      const { default: AxeBuilder } = await import('@axe-core/playwright');
      await page.goto(path, { waitUntil: 'domcontentloaded' });
      const results = await new AxeBuilder({ page }).analyze();
      const serious = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
      expect(serious, JSON.stringify(serious.map((v) => v.id), null, 2)).toEqual([]);
    });
  }
});
