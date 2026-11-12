import { test, expect } from '@playwright/test';
import { login } from './harness/auth.mjs';

test('data table stacks below 768 and is a table above', async ({ page }) => {
  await login(page, 'admin');
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/admin/leads');
  const table = page.getByRole('table');
  await expect(table).toBeVisible();
  await expect(table.locator('thead')).toBeHidden();
  const cell = table.locator('tbody td').first();
  await expect(cell).toHaveAttribute('data-label', /.+/);
  await page.setViewportSize({ width: 1024, height: 800 });
  await expect(table.locator('thead')).toBeVisible();
});
