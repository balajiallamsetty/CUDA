import { test, expect } from '@playwright/test';
import manifest from './routes.manifest.json' with { type: 'json' };
import { login, readCredentials } from './harness/auth.mjs';

function resolvePath(path, ids) {
  return path
    .replace(':serviceRequest', ids.serviceRequest)
    .replace(':workProject', ids.workProject)
    .replace(':lead', ids.lead)
    .replace(':inquiry', ids.inquiry)
    .replace(':portfolio', ids.portfolio)
    .replace(':talk', ids.talk);
}

async function assertNoOverflow(page) {
  await expect.poll(() => page.evaluate(() => (
    document.documentElement.scrollWidth <= window.innerWidth + 1
  ))).toBe(true);
}

async function assertRoute(page, path) {
  const errors = [];
  const onError = (err) => errors.push(err.message);
  page.on('pageerror', onError);
  try {
    await page.goto(path, { waitUntil: 'domcontentloaded' });
    await expect(page.locator('h1, h2, h3').first()).toBeVisible({ timeout: 15_000 });
    await assertNoOverflow(page);
    const { default: AxeBuilder } = await import('@axe-core/playwright');
    const results = await new AxeBuilder({ page }).analyze();
    const serious = results.violations.filter((item) => item.impact === 'serious' || item.impact === 'critical');
    expect(serious.map((item) => item.id)).toEqual([]);
    expect(errors).toEqual([]);
  } finally {
    page.off('pageerror', onError);
  }
}

test('every dashboard and admin route at 360 and 1280', async ({ page }) => {
  test.setTimeout(900_000);
  const ids = readCredentials().ids;
  const userRoutes = manifest.user.map((path) => resolvePath(path, ids));
  const adminRoutes = manifest.admin.map((path) => resolvePath(path, ids));
  const failures = [];

  await login(page, 'user');
  for (const width of [360, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    for (const path of userRoutes) {
      try {
        await assertRoute(page, path);
      } catch (err) {
        failures.push(`${width} ${path}: ${err.message.split('\n')[0]}`);
      }
    }
  }

  await page.context().clearCookies();
  await login(page, 'admin');
  for (const width of [360, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    for (const path of adminRoutes) {
      try {
        await assertRoute(page, path);
      } catch (err) {
        failures.push(`${width} ${path}: ${err.message.split('\n')[0]}`);
      }
    }
  }

  expect(failures).toEqual([]);
});
