import { test, expect } from '@playwright/test';
import manifest from './routes.manifest.json' with { type: 'json' };
import { forceState, login, readCredentials } from './harness/auth.mjs';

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

async function delayLazyChunks(page) {
  await page.route('**/*', async (route) => {
    const url = route.request().url();
    const chunk = url.includes('/assets/') && url.endsWith('.js') && !/\/(index|react-vendor)-/.test(url);
    if (chunk) await new Promise((resolve) => setTimeout(resolve, 700));
    await route.continue().catch(() => {});
  });
}

test('lazy routes show the suspense fallback, then empty and error states', async ({ page }) => {
  test.setTimeout(600_000);
  const ids = readCredentials().ids;
  const publicRoutes = manifest.public.map((path) => resolvePath(path, ids));
  const userRoutes = manifest.user.map((path) => resolvePath(path, ids));
  const adminRoutes = manifest.admin.map((path) => resolvePath(path, ids));
  const failures = [];

  async function check(path, width, mode, role) {
    const errors = [];
    const onError = (err) => errors.push(err.message);
    page.on('pageerror', onError);
    try {
      await page.unroute('**/api/**').catch(() => {});
      await page.setViewportSize({ width, height: 800 });
      if (role) await login(page, role);
      if (mode === 'suspense') {
        await delayLazyChunks(page);
        const sawFallback = page.getByText('Loading…').waitFor({ state: 'visible', timeout: 12_000 }).then(() => true, () => false);
        await page.goto(path, { waitUntil: 'domcontentloaded' });
        if (!await sawFallback) throw new Error('suspense fallback was not visible');
      } else {
        await forceState(page, mode);
        await page.goto(path, { waitUntil: 'domcontentloaded' });
        await expect(page.locator('h1, h2, h3').first()).toBeVisible({ timeout: 15_000 });
      }
      await assertNoOverflow(page);
      if (errors.length) throw new Error(errors.join(' | '));
    } catch (err) {
      failures.push(`${mode} ${width} ${path}: ${err.message.split('\n')[0]}`);
    } finally {
      page.off('pageerror', onError);
      await page.unroute('**/*').catch(() => {});
      await page.unroute('**/api/**').catch(() => {});
    }
  }

  for (const width of [360, 1280]) {
    for (const path of [...publicRoutes, ...userRoutes, ...adminRoutes]) {
      const role = userRoutes.includes(path) ? 'user' : adminRoutes.includes(path) ? 'admin' : null;
      await check(path, width, 'suspense', role);
      await check(path, width, 'empty', role);
      await check(path, width, 'error', role);
    }
  }

  expect(failures).toEqual([]);
});
