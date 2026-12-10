import { test, expect } from '@playwright/test';

test.describe('Audit findings regression checks', () => {
  test('SEO-001: robots.txt and sitemap.xml use https://cudasolutions.org and resolve to indexable pages', async ({ page }) => {
    const robotsRes = await page.request.get('/robots.txt');
    expect(robotsRes.status()).toBe(200);
    const robotsTxt = await robotsRes.text();
    expect(robotsTxt).toContain('Sitemap: https://cudasolutions.org/sitemap.xml');
    expect(robotsTxt).not.toContain('vignak.solutions');

    const sitemapRes = await page.request.get('/sitemap.xml');
    expect(sitemapRes.status()).toBe(200);
    const sitemapXml = await sitemapRes.text();
    expect(sitemapXml).not.toContain('vignak.solutions');

    const locs = [...sitemapXml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
    expect(locs.length).toBeGreaterThan(10);
    for (const loc of locs) {
      expect(loc.startsWith('https://cudasolutions.org/')).toBe(true);
    }

    // Verify all sitemap paths resolve to 200 and render non-empty headings + matching canonical
    for (const loc of locs) {
      const pathname = new URL(loc).pathname;
      const resp = await page.goto(pathname, { waitUntil: 'domcontentloaded' });
      expect(resp.status()).toBe(200);
      await expect(page.locator('h1').first()).toBeVisible();
      const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
      expect(new URL(canonical).pathname).toBe(pathname);
    }
  });

  test('SEO-002: unknown paths return HTTP 404 with branded fallback; valid deep links & assets return 200', async ({ page }) => {
    for (const unknown of ['/cuda-audit-missing-page', '/this-page-does-not-exist', '/services/a/b']) {
      const res = await page.request.get(unknown);
      expect(res.status()).toBe(404);
      const html = await res.text();
      expect(html).toContain('Page not found');
      expect(html).toContain('Go home');
      expect(html).toContain('Contact');
    }

    // Branded 404 also renders cleanly in browser
    const nav404 = await page.goto('/cuda-audit-missing-page', { waitUntil: 'domcontentloaded' });
    expect(nav404.status()).toBe(404);
    await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Go home' })).toBeVisible();

    // Direct load and reload of deep links & dynamically populated portfolio route
    for (const deepPath of [
      '/services/project-assistance',
      '/services/web-development',
      '/portfolio/campus-portal-demo',
      '/project-assistance/domains/generative-ai',
    ]) {
      const direct = await page.goto(deepPath, { waitUntil: 'networkidle' });
      expect(direct.status()).toBe(200);
      await expect(page.locator('h1').first()).toBeVisible();
      const reloaded = await page.reload({ waitUntil: 'networkidle' });
      expect(reloaded.status()).toBe(200);
      await expect(page.locator('h1').first()).toBeVisible();
    }

    // Assets and API routing preserved
    expect((await page.request.get('/brand/logo-horizontal.png')).status()).toBe(200);
    expect((await page.request.get('/portfolio/placeholder-web.svg')).status()).toBe(200);
    expect((await page.request.get('/api/health')).status()).toBe(200);
    expect((await page.request.get('/api/catalog/services')).status()).toBe(200);
  });

  test('SEO-003: homepage initial HTML and rendered DOM have descriptive title; no stale metadata on navigation', async ({ page }) => {
    const rawHtml = await (await page.request.get('/')).text();
    expect(rawHtml).toContain('<title>Student Project Assistance | CUDA Solutions</title>');

    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect(page).toHaveTitle('Student Project Assistance | CUDA Solutions');

    await page.goto('/services', { waitUntil: 'domcontentloaded' });
    await expect(page).toHaveTitle('Services | CUDA Solutions');
    expect(new URL(await page.locator('link[rel="canonical"]').getAttribute('href')).pathname).toBe('/services');

    await page.goto('/contact', { waitUntil: 'domcontentloaded' });
    await expect(page).toHaveTitle('Contact | CUDA Solutions');

    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect(page).toHaveTitle('Student Project Assistance | CUDA Solutions');
    expect(new URL(await page.locator('link[rel="canonical"]').getAttribute('href')).pathname).toBe('/');
  });

  test('UI-001: hero CTA has >= 12px inline padding, >= 44px touch target, and no clipped text at 320, 375, 1440', async ({ page }) => {
    for (const width of [320, 375, 1440]) {
      await page.setViewportSize({ width, height: 820 });
      await page.goto('/', { waitUntil: 'domcontentloaded' });
      const cta = page.locator('main section').first().getByRole('link', { name: 'Start a project' });
      await expect(cta).toBeVisible();
      const metrics = await cta.evaluate((el) => {
        const cs = getComputedStyle(el);
        const rect = el.getBoundingClientRect();
        return {
          pl: Number.parseFloat(cs.paddingLeft),
          pr: Number.parseFloat(cs.paddingRight),
          height: rect.height,
          clipped: el.scrollWidth > el.clientWidth + 1,
        };
      });
      expect(metrics.pl).toBeGreaterThanOrEqual(12);
      expect(metrics.pr).toBeGreaterThanOrEqual(12);
      expect(metrics.height).toBeGreaterThanOrEqual(44);
      expect(metrics.clipped).toBe(false);
    }
  });

  test('CRO-001: anonymous visitor journey from Home -> Register -> Project Assistance request -> Contact', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    const heroSection = page.locator('main section').first();
    await expect(heroSection.getByRole('link', { name: 'Create Account' })).toHaveCount(0);
    await expect(heroSection.getByRole('link', { name: 'Explore project assistance' })).toBeVisible();
    await heroSection.getByRole('link', { name: 'Start a project' }).click();

    await expect(page).toHaveURL(/\/register\?next=.*service=project-assistance/);
    await expect(page.getByText(/right after creating your account/i)).toBeVisible();

    const unique = Date.now();
    await page.getByLabel('Full name').fill('Test Student');
    await page.getByLabel('Email').fill(`student.${unique}@example.test`);
    await page.getByLabel('Password', { exact: true }).fill('StudentPass!1234');
    await page.getByLabel('Confirm password').fill('StudentPass!1234');
    await page.getByRole('button', { name: 'Create Account' }).click();

    await expect(page).toHaveURL(/\/dashboard\/requests\/new\?service=project-assistance/);
    await expect(page.getByRole('heading', { name: 'Project Assistance' })).toBeVisible();

    // Also test synthetic contact submission
    await page.goto('/contact', { waitUntil: 'domcontentloaded' });
    await page.getByLabel('Name').fill('Synthetic Tester');
    await page.getByLabel('Email').fill(`contact.${unique}@example.test`);
    await page.getByLabel('Subject').fill('Question about B.Tech project');
    await page.getByLabel('Message').fill('Can we discuss scope for a cloud computing project?');
    await page.getByRole('button', { name: 'Send message' }).click();
    await expect(page.getByRole('heading', { name: 'Message received' })).toBeVisible();
  });
});
