import { test, expect } from '@playwright/test';
import { login } from './harness/auth.mjs';

async function countMe(page) {
  let count = 0;
  page.on('request', (request) => {
    if (request.url().includes('/api/auth/me')) count += 1;
  });
  return () => count;
}

test('a down session API shows Retry instead of hanging', async ({ page }) => {
  const meCalls = await countMe(page);
  await page.route('**/api/auth/me', (route) => route.abort('failed'));
  await page.goto('/dashboard');
  await expect(page.getByRole('heading', { name: 'We could not check your session' })).toBeVisible();
  await expect(page.getByText('Nothing was signed out.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Retry' })).toBeVisible();
  await expect(page).not.toHaveURL(/\/login/);
  expect(meCalls()).toBeGreaterThanOrEqual(2);
});

test('a 503 session API retries, then Retry can recover', async ({ page }) => {
  test.setTimeout(60_000);
  await login(page, 'user');
  let failed = 0;
  await page.route('**/api/auth/me', async (route) => {
    failed += 1;
    if (failed <= 3) {
      await route.fulfill({
        status: 503,
        contentType: 'application/json',
        body: JSON.stringify({ success: false, message: 'unavailable' }),
      });
      return;
    }
    await route.continue();
  });
  await page.goto('/dashboard');
  await expect(page.getByRole('heading', { name: 'We could not check your session' })).toBeVisible();
  await expect(page).not.toHaveURL(/\/login/);
  expect(failed).toBeGreaterThanOrEqual(2);
  await page.getByRole('button', { name: 'Retry' }).click();
  await expect(page.getByRole('heading', { name: /Hi / })).toBeVisible();
});

test('a 30s session API is abandoned after the bootstrap timeout', async ({ page }) => {
  test.setTimeout(60_000);
  let calls = 0;
  await page.route('**/api/auth/me', async (route) => {
    calls += 1;
    await new Promise((resolve) => setTimeout(resolve, 30_000));
    await route.fulfill({
      status: 503,
      contentType: 'application/json',
      body: JSON.stringify({ success: false, message: 'slow' }),
    }).catch(() => {});
  });
  const started = Date.now();
  await page.goto('/dashboard');
  await expect(page.getByRole('heading', { name: 'We could not check your session' })).toBeVisible({ timeout: 40_000 });
  const elapsed = Date.now() - started;
  expect(elapsed).toBeLessThan(32_000);
  expect(calls).toBeGreaterThanOrEqual(2);
  await expect(page.getByText('Checking session…')).toHaveCount(0);
});

test('a 401 session response still sends the visitor to login', async ({ page }) => {
  let calls = 0;
  await page.route('**/api/auth/me', async (route) => {
    calls += 1;
    await route.fulfill({
      status: 401,
      contentType: 'application/json',
      body: JSON.stringify({ success: false, message: 'Unauthorized' }),
    });
  });
  await page.goto('/dashboard');
  await expect(page).toHaveURL(/\/login/);
  expect(calls).toBe(1);
});
