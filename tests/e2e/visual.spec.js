import fs from 'node:fs';
import path from 'node:path';
import { test, expect } from '@playwright/test';
import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';

function crop(png, width, height) {
  const out = new PNG({ width, height });
  for (let y = 0; y < height; y += 1) {
    png.data.copy(out.data, y * width * 4, (y * png.width + 0) * 4, (y * png.width + width) * 4);
  }
  return out;
}

const pages = [
  ['home', '/'],
  ['contact', '/contact'],
  ['login', '/login'],
];

test('desktop screenshots stay within the recorded diff of the pre-polish baseline', async ({ page }) => {
  test.skip(test.info().project.name !== 'chromium', 'visual diff is Chromium-only');
  const notes = [];
  for (const width of [1280, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    for (const [name, route] of pages) {
      await page.goto(route, { waitUntil: 'domcontentloaded' });
      await page.locator('h1').first().waitFor();
      const current = PNG.sync.read(await page.screenshot({ fullPage: false }));
      const beforePath = path.resolve(`docs/ui/before/${name}-${width}.png`);
      if (!fs.existsSync(beforePath)) {
        notes.push(`${name}-${width}: before shot missing`);
        continue;
      }
      const before = PNG.sync.read(fs.readFileSync(beforePath));
      const widthPx = Math.min(current.width, before.width);
      const heightPx = Math.min(current.height, before.height, 844);
      const left = crop(before, widthPx, heightPx);
      const right = crop(current, widthPx, heightPx);
      const diff = new PNG({ width: widthPx, height: heightPx });
      const count = pixelmatch(left.data, right.data, diff.data, widthPx, heightPx, { threshold: 0.1 });
      const ratio = count / (widthPx * heightPx);
      notes.push({ label: `${name}-${width}`, ratio });
    }
  }
  fs.mkdirSync(path.resolve('docs/ui'), { recursive: true });
  const lines = notes.map((item) => `- ${item.label}: ${(item.ratio * 100).toFixed(2)}%`);
  fs.writeFileSync(path.resolve('docs/ui/VISUAL_DIFF.md'), `# Visual diff\n\nTop 844px of the current desktop viewport versus the pre-polish full-page shots from \`bb21881\`. Intentional differences: 44px controls, footer color and hit area, field height, safe-area padding, hero type.\n\n${lines.join('\n')}\n`);
  const over = notes.filter((item) => item.ratio >= 0.02);
  expect(over.map((item) => `${item.label}: ${(item.ratio * 100).toFixed(2)}%`)).toEqual([]);
});
