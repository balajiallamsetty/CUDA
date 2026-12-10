import { test, expect } from '@playwright/test';

test('production preview sends all vercel security headers without CSP violations', async ({ page }) => {
  test.skip(test.info().project.name !== 'chromium', 'CSP check is Chromium-only');
  const violations = [];
  page.on('console', (msg) => {
    if (/content security policy/i.test(msg.text())) violations.push(msg.text());
  });
  await page.addInitScript(() => {
    window.__cspReports = [];
    document.addEventListener('securitypolicyviolation', (e) => {
      window.__cspReports.push({ violatedDirective: e.violatedDirective, blockedURI: e.blockedURI });
    });
  });

  const response = await page.goto('/');
  const headers = response.headers();
  const csp = headers['content-security-policy'] || headers['content-security-policy-report-only'] || '';
  expect(csp).toContain("default-src 'self'");
  expect(csp).toContain('https://fonts.googleapis.com');
  expect(csp).toContain('https://cuda-v8ms.onrender.com');
  expect(csp).not.toContain('unsafe-eval');
  expect(headers['strict-transport-security']).toContain('max-age=63072000');
  expect(headers['x-content-type-options']).toBe('nosniff');
  expect(headers['x-frame-options']).toBe('DENY');
  expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
  expect(headers['permissions-policy']).toContain('camera=()');

  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

  // Verify reset-password route override sends no-referrer
  const resetResp = await page.request.get('/reset-password');
  expect(resetResp.headers()['referrer-policy']).toBe('no-referrer');

  // Exercise catalog and contact under CSP
  await page.goto('/services');
  await expect(page.getByText('Project Assistance').first()).toBeVisible();
  await page.goto('/portfolio');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.goto('/contact');
  await expect(page.getByRole('button', { name: 'Send message' })).toBeVisible();

  const reports = await page.evaluate(() => window.__cspReports || []);
  expect(reports).toEqual([]);
  expect(violations).toEqual([]);
});
