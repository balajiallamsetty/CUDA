import { test, expect } from '@playwright/test';
import { login } from './harness/auth.mjs';

const PAGES = ['/', '/start-project', '/contact', '/login'];

test.describe('axe', () => {
  for (const path of PAGES) {
    test(`${path} has no serious or critical violations`, async ({ page }) => {
      const { default: AxeBuilder } = await import('@axe-core/playwright');
      await page.goto(path, { waitUntil: 'domcontentloaded' });
      const results = await new AxeBuilder({ page }).analyze();
      const serious = results.violations.filter((item) => item.impact === 'serious' || item.impact === 'critical');
      expect(serious.map((item) => `${item.id} ${item.nodes.slice(0, 3).map((node) => node.target.join(' ')).join(' | ')}`)).toEqual([]);
    });
  }

  test('dashboard has no serious or critical violations', async ({ page }) => {
    const { default: AxeBuilder } = await import('@axe-core/playwright');
    await login(page, 'user');
    await page.goto('/dashboard');
    const results = await new AxeBuilder({ page }).analyze();
    const serious = results.violations.filter((item) => item.impact === 'serious' || item.impact === 'critical');
    expect(serious.map((item) => `${item.id} ${item.nodes.slice(0, 3).map((node) => node.target.join(' ')).join(' | ')}`)).toEqual([]);
  });

  test('admin leads has no serious or critical violations', async ({ page }) => {
    const { default: AxeBuilder } = await import('@axe-core/playwright');
    await login(page, 'admin');
    await page.goto('/admin/leads');
    const results = await new AxeBuilder({ page }).analyze();
    const serious = results.violations.filter((item) => item.impact === 'serious' || item.impact === 'critical');
    expect(serious.map((item) => `${item.id} ${item.nodes.slice(0, 3).map((node) => node.target.join(' ')).join(' | ')}`)).toEqual([]);
  });
});
