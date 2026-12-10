import { test, expect } from '@playwright/test';
import { login, readCredentials } from './harness/auth.mjs';

test('client project page omits the internal task title', async ({ page }) => {
  const creds = await login(page, 'user');
  const response = page.waitForResponse((res) => res.url().includes(`/api/auth/me/work-projects/${creds.ids.workProject}`) && res.ok());
  await page.goto(`/dashboard/projects/${creds.ids.workProject}`);
  const body = await (await response).text();
  expect(body).not.toContain(creds.internalTaskTitle);
  await expect(page.getByText(creds.internalTaskTitle)).toHaveCount(0);
  await page.getByRole('tab', { name: 'Tasks' }).click();
  await expect(page.getByText('Client visible task')).toBeVisible();
});

test('register with 8-char password, login, and logout through the UI', async ({ page }) => {
  const stamp = Date.now();
  const email = `new${stamp}@e2e.cuda.test`;
  const password = 'eightchr';
  await page.goto('/register');
  await page.getByLabel('Full name').fill('New Student');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel(/^Password$/).fill(password);
  await page.getByLabel(/^Confirm password$/).fill(password);
  await page.getByRole('button', { name: 'Create Account' }).click();
  await expect(page).toHaveURL(/\/dashboard/);
  await page.getByRole('button', { name: 'Log out' }).click();
  await expect(page).toHaveURL(/\/login|\//);
  await page.goto('/login');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel(/^Password$/).fill(password);
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page).toHaveURL(/\/dashboard/);
});

test('verify-email clears fragment and rejects invalid tokens cleanly', async ({ page }) => {
  await page.goto('/verify-email#token=invalid-test-token-value');
  await expect.poll(() => page.evaluate(() => window.location.hash)).toBe('');
  await expect(page.getByRole('link', { name: 'Sign in to verify email' })).toBeVisible();

  await login(page, 'user');
  await page.goto('/verify-email#token=invalid-test-token-value');
  await expect.poll(() => page.evaluate(() => window.location.hash)).toBe('');
  await expect(page.getByText('Verification could not be completed')).toBeVisible();
});

test('reset password clears the token fragment', async ({ page }) => {
  const creds = readCredentials();
  const submit = test.info().project.name === 'chromium';
  const token = submit ? creds.resetToken : 'fragment-check-only';
  await page.goto(`/reset-password#token=${token}`);
  await expect.poll(() => page.evaluate(() => window.location.hash)).toBe('');
  await expect(page.getByText('Missing reset token.')).toHaveCount(0);
  if (!submit) return;
  await page.getByLabel('New password', { exact: true }).fill('Replacement1!');
  await page.getByLabel('Confirm new password', { exact: true }).fill('Replacement1!');
  await page.getByRole('button', { name: 'Update password' }).click();
  await expect(page).toHaveURL(/\/login/);
});
