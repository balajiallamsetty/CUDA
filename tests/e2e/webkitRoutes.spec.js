import { test, expect } from '@playwright/test';
import { login, readCredentials } from './harness/auth.mjs';

async function assertNoOverflow(page) {
  await expect.poll(() => page.evaluate(() => (
    document.documentElement.scrollWidth <= window.innerWidth + 1
  ))).toBe(true);
}

const cases = [
  ['user', '/dashboard'],
  ['user', '/dashboard/requests'],
  ['user', '/dashboard/projects/:workProject'],
  ['admin', '/admin/dashboard'],
  ['admin', '/admin/leads'],
];

test('five primary authenticated routes at 360 and 1280', async ({ page }) => {
  test.setTimeout(300_000);
  const ids = readCredentials().ids;
  const failures = [];
  let role = '';
  for (const width of [360, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    for (const [nextRole, template] of cases) {
      const path = template.replace(':workProject', ids.workProject);
      try {
        if (role !== nextRole) {
          await page.context().clearCookies();
          await login(page, nextRole);
          role = nextRole;
        }
        const errors = [];
        const onError = (err) => errors.push(err.message);
        page.on('pageerror', onError);
        await page.goto(path, { waitUntil: 'domcontentloaded' });
        await expect(page.locator('h1, h2, h3').first()).toBeVisible();
        await assertNoOverflow(page);
        const { default: AxeBuilder } = await import('@axe-core/playwright');
        const results = await new AxeBuilder({ page }).analyze();
        const serious = results.violations.filter((item) => item.impact === 'serious' || item.impact === 'critical');
        expect(serious.map((item) => item.id)).toEqual([]);
        expect(errors).toEqual([]);
        page.off('pageerror', onError);
      } catch (err) {
        failures.push(`${width} ${path}: ${err.message.split('\n')[0]}`);
      }
    }
  }
  expect(failures).toEqual([]);
});
