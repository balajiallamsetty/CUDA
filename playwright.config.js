import { defineConfig, devices } from '@playwright/test';

const port = Number(process.env.PLAYWRIGHT_PORT || 5174);
const baseURL = `http://127.0.0.1:${port}`;
const assertion = /\/(responsive|drawers|a11y|authFlow|dataTable)\.spec\.js/;

export default defineConfig({
  testDir: './tests/e2e',
  testIgnore: ['**/responsiveAudit.spec.js', '**/harness/**'],
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  use: {
    baseURL,
    trace: 'on-first-retry',
  },
  projects: [
    { name: 'chromium', testIgnore: ['**/responsiveAudit.spec.js', '**/harness/**', '**/webkitRoutes.spec.js'], use: { ...devices['Desktop Chrome'] } },
    { name: 'webkit', testMatch: /\/(responsive|drawers|a11y|authFlow|dataTable|webkitRoutes)\.spec\.js/, use: { ...devices['Desktop Safari'] } },
    { name: 'firefox', testMatch: assertion, use: { ...devices['Desktop Firefox'] } },
    { name: 'iphone-13', testMatch: /responsive\.spec\.js/, use: { ...devices['iPhone 13'] } },
    { name: 'pixel-7', testMatch: /responsive\.spec\.js/, use: { ...devices['Pixel 7'] } },
    { name: 'ipad', testMatch: /responsive\.spec\.js/, use: { ...devices['iPad (gen 7)'] } },
  ],
  webServer: {
    command: 'node tests/e2e/harness/previewServer.mjs',
    url: baseURL,
    reuseExistingServer: false,
    timeout: 300000,
  },
});
