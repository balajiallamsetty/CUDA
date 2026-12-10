import { test, expect } from '@playwright/test';
import { login } from './harness/auth.mjs';

const PUBLIC = ['/', '/start-project', '/contact', '/login'];
const WIDTHS = [320, 360, 375, 390, 414, 430, 768, 820, 1024, 1280, 1440, 1920];

async function assertNoOverflow(page) {
  await expect.poll(() => page.evaluate(() => (
    document.documentElement.scrollWidth <= window.innerWidth + 1
  ))).toBe(true);
}

test.describe('responsive public pages', () => {
  for (const width of WIDTHS) {
    for (const path of PUBLIC) {
      test(`${path} at ${width}px has no overflow and no pageerror`, async ({ page }) => {
        const errors = [];
        page.on('pageerror', (err) => errors.push(err.message));
        await page.setViewportSize({ width, height: 800 });
        await page.goto(path, { waitUntil: 'domcontentloaded' });
        await expect(page.locator('h1').first()).toBeVisible();
        await assertNoOverflow(page);
        expect(errors).toEqual([]);
      });
    }
  }

  test('home hamburger opens and closes at 360px', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto('/');
    const menu = page.getByRole('button', { name: 'Open menu' });
    await expect(menu).toBeVisible();
    await menu.click();
    await expect(page.getByRole('navigation', { name: 'Mobile' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('navigation', { name: 'Mobile' })).toHaveCount(0);
    await expect(page.getByRole('link', { name: 'Start a project' }).first()).toBeVisible();
  });

  for (const width of [320, 375, 430, 820]) {
    test(`mobile navbar controls fit without overlap at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/');
      const logo = page.locator('header a').first();
      const cta = page.locator('header a', { hasText: 'Start' }).first();
      const menuBtn = page.getByRole('button', { name: 'Open menu' });
      await expect(logo).toBeVisible();
      await expect(cta).toBeVisible();
      await expect(menuBtn).toBeVisible();

      const [logoBox, ctaBox, menuBox] = await Promise.all([
        logo.boundingBox(),
        cta.boundingBox(),
        menuBtn.boundingBox(),
      ]);
      expect(logoBox.x).toBeGreaterThanOrEqual(0);
      expect(logoBox.x + logoBox.width).toBeLessThanOrEqual(ctaBox.x + 1);
      expect(ctaBox.x + ctaBox.width).toBeLessThanOrEqual(menuBox.x + 1);
      expect(menuBox.x + menuBox.width).toBeLessThanOrEqual(width + 1);
      expect(menuBox.height).toBeGreaterThanOrEqual(44);
      expect(menuBox.width).toBeGreaterThanOrEqual(44);
    });
  }
});

test.describe('responsive authenticated pages', () => {
  for (const width of [360, 768, 1280]) {
    test(`dashboard at ${width}px`, async ({ page }) => {
      const errors = [];
      page.on('pageerror', (err) => errors.push(err.message));
      await login(page, 'user');
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/dashboard');
      await expect(page.locator('h1, h2').first()).toBeVisible();
      await assertNoOverflow(page);
      expect(errors).toEqual([]);
    });

    test(`admin leads at ${width}px`, async ({ page }) => {
      await login(page, 'admin');
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/admin/leads');
      await expect(page.getByRole('heading', { name: /leads/i })).toBeVisible();
      await assertNoOverflow(page);
    });
  }
});
