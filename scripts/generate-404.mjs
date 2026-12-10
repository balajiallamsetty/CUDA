#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const distDir = path.join(root, 'client', 'dist');
const indexPath = path.join(distDir, 'index.html');
const outPath = path.join(distDir, '404.html');

if (!fs.existsSync(indexPath)) {
  console.error('client/dist/index.html not found. Run vite build first.');
  process.exit(1);
}

const html = fs.readFileSync(indexPath, 'utf8');

const fallbackMarkup = `
<div class="app-shell">
  <header class="sticky top-0 z-[100] h-[72px] border-b border-line-soft/90 bg-surface/85 backdrop-blur-md">
    <div class="mx-auto flex h-full max-w-container items-center justify-between gap-4 px-4 sm:px-6">
      <a href="/" class="shrink-0" aria-label="CUDA Solutions">
        <img src="/brand/logo-horizontal.png" alt="CUDA Solutions" class="h-8 w-auto max-w-[180px] object-contain object-left" />
      </a>
      <a href="/" class="inline-flex min-h-11 items-center justify-center rounded-md bg-accent px-4 py-2 text-sm font-semibold text-white">Go home</a>
    </div>
  </header>
  <main id="main-content" class="app-main" tabindex="-1">
    <div class="mx-auto max-w-container px-4 py-20 sm:px-6">
      <div class="max-w-lg">
        <p class="eyebrow">404</p>
        <h1>Page not found</h1>
        <p class="lead mt-3">The page you requested does not exist or has moved.</p>
        <div class="mt-6 flex flex-wrap gap-3">
          <a href="/" class="inline-flex min-h-11 items-center justify-center rounded-md bg-accent px-5 py-2.5 text-sm font-semibold text-white">Go home</a>
          <a href="/contact" class="inline-flex min-h-11 items-center justify-center rounded-md border border-line bg-transparent px-5 py-2.5 text-sm font-semibold text-ink">Contact</a>
        </div>
      </div>
    </div>
  </main>
  <footer class="mt-auto bg-[#0b1220] py-12 text-white">
    <div class="mx-auto flex max-w-container flex-wrap justify-between gap-4 px-4 sm:px-6">
      <p class="m-0 text-sm text-slate-100">CUDA Solutions — Where Ideas Become Excellence.</p>
      <a href="mailto:cudasolutionstech@gmail.com" class="text-sm text-slate-100">cudasolutionstech@gmail.com</a>
    </div>
  </footer>
</div>`.trim();

const notFoundHtml = html
  .replace(/<title>.*?<\/title>/i, '<title>Page not found | CUDA Solutions</title>')
  .replace(
    /<meta name="description" content="[^"]*"\s*\/?>/i,
    '<meta name="description" content="The page you requested does not exist or has moved." />',
  )
  .replace('<div id="root"></div>', `<div id="root">${fallbackMarkup}</div>`);

fs.writeFileSync(outPath, notFoundHtml, 'utf8');
console.log('Generated client/dist/404.html with branded missing-page fallback.');
