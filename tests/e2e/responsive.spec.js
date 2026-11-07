import { test, expect } from '@playwright/test';

const PAGES = ['/', '/start-project', '/contact', '/login'];
const WIDTHS = [360, 768, 1280];

async function assertNoOverflow(page) {
  const metrics = await page.evaluate(() => ({
    inner: window.innerWidth,
    scroll: document.documentElement.scrollWidth,
  }));
  expect(metrics.scroll, `overflow ${metrics.scroll} > ${metrics.inner}`).toBeLessThanOrEqual(metrics.inner + 1);
}

test.describe('responsive public pages', () => {
  for (const width of WIDTHS) {
    for (const path of PAGES) {
      test(`${path} at ${width}px has no overflow and no pageerror`, async ({ page }) => {
        const errors = [];
        page.on('pageerror', (err) => errors.push(err.message));
        await page.setViewportSize({ width, height: 800 });
        await page.goto(path, { waitUntil: 'domcontentloaded' });
        await expect(page.locator('h1').first()).toBeVisible();
        await assertNoOverflow(page);
        expect(errors, errors.join('\n')).toEqual([]);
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
    await expect(page.getByRole('link', { name: 'Start Your Project' }).first()).toBeVisible();
  });
});
