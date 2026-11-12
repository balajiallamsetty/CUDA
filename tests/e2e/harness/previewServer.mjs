import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const port = Number(process.env.PLAYWRIGHT_PORT || 5174);
const previewPort = port + 100;
const apiPort = port + 200;
const origin = `http://127.0.0.1:${port}`;

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.JWT_SECRET && process.env.JWT_SECRET.length >= 32
  ? process.env.JWT_SECRET
  : 'e2e-jwt-secret-must-be-at-least-32-chars';
process.env.CLIENT_URL = origin;

function readCsp() {
  const vercel = JSON.parse(fs.readFileSync(path.join(root, 'vercel.json'), 'utf8'));
  const block = vercel.headers?.find((entry) => entry.source === '/(.*)');
  const header = block?.headers?.find((item) => item.key === 'Content-Security-Policy');
  if (!header?.value) throw new Error('CSP missing from vercel.json');
  return header.value;
}

function forward(req, res, targetPort, csp) {
  const headers = { ...req.headers, host: `127.0.0.1:${targetPort}` };
  const upstream = http.request({
    hostname: '127.0.0.1',
    port: targetPort,
    path: req.url,
    method: req.method,
    headers,
  }, (up) => {
    const out = { ...up.headers };
    const type = String(up.headers['content-type'] || '');
    if (type.includes('text/html')) out['content-security-policy'] = csp;
    res.writeHead(up.statusCode || 502, out);
    up.pipe(res);
  });
  upstream.on('error', (err) => {
    if (!res.headersSent) res.writeHead(502);
    res.end(err.message);
  });
  req.pipe(upstream);
}

function run(command, args, cwd, env = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd,
      shell: true,
      stdio: 'inherit',
      env: { ...process.env, ...env },
    });
    child.on('exit', (code) => (code === 0 ? resolve() : reject(new Error(`${command} ${args.join(' ')} exited ${code}`))));
  });
}

function waitFor(url, attempts = 60) {
  return new Promise((resolve, reject) => {
    let left = attempts;
    const tick = () => {
      const req = http.get(url, (res) => {
        res.resume();
        if (res.statusCode && res.statusCode < 500) resolve();
        else retry();
      });
      req.on('error', retry);
    };
    const retry = () => {
      left -= 1;
      if (left <= 0) reject(new Error(`Timed out waiting for ${url}`));
      else setTimeout(tick, 500);
    };
    tick();
  });
}

const csp = readCsp();
await run('npm', ['run', 'build', '-w', 'client'], root, { NODE_ENV: 'production' });

const { MongoMemoryServer } = await import('mongodb-memory-server');
const mongo = await MongoMemoryServer.create();
process.env.MONGODB_URI = mongo.getUri();

const mongoose = (await import('mongoose')).default;
await mongoose.connect(process.env.MONGODB_URI);
const { createApp } = await import('../../../server/src/app.js');
const { seedFixtures } = await import('./seedFixtures.mjs');
const fixture = await seedFixtures(mongoose);
const credPath = path.join(root, 'tests/e2e/.e2e-credentials.json');
fs.writeFileSync(credPath, JSON.stringify({
  origin,
  internalTaskTitle: fixture.internalTaskTitle,
  users: fixture.users,
  ids: fixture.ids,
  resetToken: fixture.resetToken,
  counts: fixture.counts,
}, null, 2));

const app = createApp();
const apiServer = app.listen(apiPort, '127.0.0.1');

const preview = spawn(
  'npx',
  ['vite', 'preview', '--host', '127.0.0.1', '--port', String(previewPort), '--strictPort'],
  { cwd: path.join(root, 'client'), shell: true, stdio: 'inherit' },
);
await waitFor(`http://127.0.0.1:${previewPort}/`);

const proxy = http.createServer((req, res) => {
  const target = (req.url || '').startsWith('/api') ? apiPort : previewPort;
  forward(req, res, target, csp);
});
proxy.listen(port, '127.0.0.1', () => {
  process.stdout.write(`e2e preview ready ${origin}\n`);
});

async function shutdown() {
  proxy.close();
  preview.kill();
  apiServer.close();
  await mongoose.disconnect();
  await mongo.stop();
  process.exit(0);
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
