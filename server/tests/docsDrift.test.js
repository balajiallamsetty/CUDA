import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApp } from '../src/app.js';
import { listExpressRoutes } from '../src/utils/listRoutes.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

function read(rel) {
  return fs.readFileSync(path.join(root, rel), 'utf8');
}

describe('docs drift', () => {
  it('matches env.js keys to .env.example and docs/environment.md', () => {
    const envJs = read('server/src/config/env.js');
    const keys = [...envJs.matchAll(/source\.([A-Z0-9_]+)/g)].map((match) => match[1]);
    keys.push('VITE_API_URL');
    const example = read('.env.example');
    const table = read('docs/environment.md');
    const missingExample = [...new Set(keys)].filter((key) => !example.includes(key));
    const missingDocs = [...new Set(keys)].filter((key) => !table.includes(key));
    expect(missingExample).toEqual([]);
    expect(missingDocs).toEqual([]);
    for (const seedKey of ['ADMIN_EMAIL', 'ADMIN_PASSWORD', 'DB_CLEANUP_CONFIRM', 'SEED_CONFIRM']) {
      expect(example).toContain(seedKey);
    }
  });

  it('matches Express routes to the docs/api.md route index', () => {
    const live = listExpressRoutes(createApp());
    const markdown = read('docs/api.md');
    const block = markdown.split('<!-- routes:start -->')[1]?.split('<!-- routes:end -->')[0] || '';
    const documented = block.split('\n').map((line) => line.trim()).filter((line) => /^[A-Z]+ \//.test(line));
    expect(documented.filter((line) => !live.includes(line))).toEqual([]);
    expect(live.filter((line) => !documented.includes(line))).toEqual([]);
  });

  it('matches UI guide breakpoints to tokens and Tailwind', () => {
    const guide = read('docs/UI_GUIDE.md');
    const tokens = read('client/src/styles/tokens.css');
    const tailwind = read('client/tailwind.config.js');
    expect(tokens).toContain('--bp-sm: 480px');
    expect(tokens).toContain('--bp-md: 768px');
    expect(tokens).toContain('--bp-lg: 1024px');
    expect(tokens).toContain('--bp-xl: 1280px');
    expect(tailwind).toContain("xs: '480px'");
    for (const width of ['480', '640', '768', '1024', '1280', '1440']) {
      expect(guide).toContain(width);
    }
  });
});
