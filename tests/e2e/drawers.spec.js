import { test, expect } from '@playwright/test';
import { login } from './harness/auth.mjs';

async function expectDrawer(page, controls) {
  const trigger = page.locator(`button[aria-controls="${controls}"]`);
  await expect(trigger).toBeVisible();
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  await expect(trigger).toHaveAttribute('aria-label', 'Open menu');
  await trigger.click();
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  await expect(trigger).toHaveAttribute('aria-label', 'Close menu');
  const panel = page.locator(`#${controls}`);
  await expect(panel).toBeVisible();
  await expect(panel).toHaveAttribute('aria-modal', 'true');
  await expect.poll(() => page.evaluate(() => document.body.style.overflow)).toBe('hidden');
  await expect.poll(() => page.evaluate((id) => {
    const root = document.getElementById(id);
    return Boolean(root && root.contains(document.activeElement));
  }, controls)).toBe(true);
  await page.keyboard.press('Shift+Tab');
  await expect.poll(() => page.evaluate((id) => document.getElementById(id).contains(document.activeElement), controls)).toBe(true);
  await page.keyboard.press('Escape');
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  await expect(trigger).toBeFocused();
  await expect.poll(() => page.evaluate(() => document.body.style.overflow)).toBe('');
  if (controls === 'admin-nav') {
    await expect(panel).not.toHaveAttribute('aria-modal');
  } else {
    await expect(panel).toBeHidden();
  }
}

test('public drawer traps focus, closes on Escape, visible Close control, and navigation, and reopens', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/');
  await expectDrawer(page, 'mobile-nav');

  // Immediately reopen and close via visible close control inside the panel
  const trigger = page.locator('button[aria-controls="mobile-nav"]');
  await trigger.click();
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  await page.locator('#mobile-nav').getByRole('button', { name: 'Close navigation menu' }).click();
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  await expect(trigger).toBeFocused();
  await expect(page.locator('#mobile-nav')).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => document.body.style.overflow)).toBe('');

  // Reopen and close through a navigation link
  await trigger.click();
  await page.getByRole('navigation', { name: 'Mobile' }).getByRole('link', { name: 'Contact' }).click();
  await expect(page).toHaveURL(/\/contact/);
  await expect(page.getByRole('navigation', { name: 'Mobile' })).toHaveCount(0);
});

test('dashboard drawer closes from the overlay', async ({ page }) => {
  await login(page, 'user');
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto('/dashboard');
  await expectDrawer(page, 'dashboard-nav');
  await page.locator('button[aria-controls="dashboard-nav"]').click();
  await page.locator('[data-drawer-backdrop]').click({ position: { x: 360, y: 120 } });
  await expect(page.locator('#dashboard-nav')).toHaveCount(0);
});

test('admin drawer closes on route change', async ({ page }) => {
  await login(page, 'admin');
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto('/admin/dashboard');
  await expectDrawer(page, 'admin-nav');
  const trigger = page.locator('button[aria-controls="admin-nav"]');
  await trigger.click();
  await page.locator('#admin-nav').getByRole('link', { name: 'Leads' }).click();
  await expect(page).toHaveURL(/\/admin\/leads/);
  await expect(page.getByRole('button', { name: 'Open menu' })).toHaveAttribute('aria-expanded', 'false');
});
