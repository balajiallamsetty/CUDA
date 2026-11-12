import { spawn } from 'node:child_process';
import fs from 'node:fs';

const creds = JSON.parse(fs.readFileSync('tests/e2e/.e2e-credentials.json', 'utf8'));
async function cookieFor(role) {
  const account = creds.users[role];
  const login = await fetch('http://127.0.0.1:5174/api/auth/login', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email: account.email, password: account.password }),
  });
  const raw = login.headers.getSetCookie?.().find((item) => item.startsWith('vignak_token='))
    || (login.headers.get('set-cookie') || '');
  const match = String(raw).match(/vignak_token=[^;]+/);
  if (!match) throw new Error(`missing auth cookie for ${role}`);
  fs.writeFileSync('docs/ui/.lh-headers.json', JSON.stringify({ Cookie: match[0] }));
}

function run(url, form, out) {
  const args = [
    '--yes', 'lighthouse', url,
    '--only-categories=performance,accessibility',
    '--chrome-flags=--headless=new',
    '--output=json',
    `--output-path=${out}`,
    '--quiet',
    '--extra-headers=docs/ui/.lh-headers.json',
  ];
  if (form === 'desktop') args.push('--preset=desktop');
  else args.push('--form-factor=mobile', '--screenEmulation.mobile');
  return new Promise((resolve, reject) => {
    const child = spawn('npx', args, { shell: true, stdio: 'inherit' });
    child.on('exit', (code) => (code === 0 ? resolve() : reject(new Error(`lighthouse ${url} ${form} ${code}`))));
  });
}

const jobs = [
  ['http://127.0.0.1:5174/', 'desktop', 'docs/ui/lh-home-desktop.json', null],
  ['http://127.0.0.1:5174/dashboard', 'mobile', 'docs/ui/lh-dashboard-mobile.json', 'user'],
  ['http://127.0.0.1:5174/dashboard', 'desktop', 'docs/ui/lh-dashboard-desktop.json', 'user'],
  ['http://127.0.0.1:5174/admin/leads', 'mobile', 'docs/ui/lh-admin-mobile.json', 'admin'],
  ['http://127.0.0.1:5174/admin/leads', 'desktop', 'docs/ui/lh-admin-desktop.json', 'admin'],
];
for (const [url, form, out, role] of jobs) {
  if (role) await cookieFor(role);
  else fs.writeFileSync('docs/ui/.lh-headers.json', JSON.stringify({}));
  await run(url, form, out);
  const report = JSON.parse(fs.readFileSync(out, 'utf8'));
  process.stdout.write(`${form} ${url} performance ${Math.round(report.categories.performance.score * 100)} accessibility ${Math.round(report.categories.accessibility.score * 100)}\n`);
}
