import { test, expect } from '@playwright/test';

test('production preview sends the vercel CSP without console violations', async ({ page }) => {
  test.skip(test.info().project.name !== 'chromium', 'CSP check is Chromium-only');
  const violations = [];
  page.on('console', (msg) => {
    if (/content security policy/i.test(msg.text())) violations.push(msg.text());
  });
  const response = await page.goto('/');
  const csp = response.headers()['content-security-policy'] || '';
  expect(csp).toContain("default-src 'self'");
  expect(csp).toContain('https://fonts.googleapis.com');
  expect(csp).not.toContain('unsafe-eval');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  expect(violations).toEqual([]);
});
