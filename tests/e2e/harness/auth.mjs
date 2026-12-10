import fs from 'node:fs';
import path from 'node:path';

export function readCredentials() {
  const file = path.resolve('tests/e2e/.e2e-credentials.json');
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

export async function login(page, role = 'user') {
  const creds = readCredentials();
  const account = creds.users[role];
  if (!account) throw new Error(`Unknown e2e role ${role}`);
  const response = await page.request.post('/api/auth/login', {
    data: { email: account.email, password: account.password },
  });
  if (!response.ok()) {
    throw new Error(`Login failed for ${role}: ${response.status()} ${await response.text()}`);
  }
  return creds;
}

function isSessionCall(url) {
  return /\/api\/auth\/(login|logout|register|forgot-password|reset-password)(\?|$)/.test(url)
    || /\/api\/auth\/me(\?|$)/.test(url);
}

export async function forceState(page, mode) {
  await page.route('**/api/**', async (route) => {
    const url = route.request().url();
    if (isSessionCall(url)) {
      await route.continue();
      return;
    }
    if (mode === 'error') {
      await route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ success: false, message: 'Forced error' }),
      });
      return;
    }
    if (mode === 'empty') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ success: true, data: [], meta: { page: 1, limit: 20, total: 0, totalPages: 0 } }),
      });
      return;
    }
    if (mode === 'loading') {
      await new Promise((resolve) => setTimeout(resolve, 2500));
    }
    await route.continue();
  });
}
