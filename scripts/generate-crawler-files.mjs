#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PA_DOMAIN_VALUES, SERVICE_SLUGS } from '../shared/platform.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const publicDir = path.join(root, 'client', 'public');
const origin = (process.env.SITE_ORIGIN || 'https://cudasolutions.org').replace(/\/+$/, '');

if (!origin.startsWith('https://')) {
  console.error(`Invalid SITE_ORIGIN "${origin}": must start with https://`);
  process.exit(1);
}

const LIVE_SERVICES = [
  SERVICE_SLUGS.PROJECT_ASSISTANCE,
  SERVICE_SLUGS.WEB_DEVELOPMENT,
];

const PUBLIC_PATHS = [
  '/',
  '/project-assistance',
  ...PA_DOMAIN_VALUES.map((domain) => `/project-assistance/domains/${domain}`),
  '/services',
  ...LIVE_SERVICES.map((slug) => `/services/${slug}`),
  '/portfolio',
  '/about',
  '/talks',
  '/contact',
  '/start-project',
  '/privacy',
  '/terms',
];

const robotsTxt = [
  'User-agent: *',
  'Allow: /',
  '',
  'Disallow: /admin/',
  'Disallow: /dashboard/',
  '',
  `Sitemap: ${origin}/sitemap.xml`,
  '',
].join('\n');

const sitemapXml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...PUBLIC_PATHS.map((p) => `  <url><loc>${origin}${p}</loc></url>`),
  '</urlset>',
  '',
].join('\n');

const robotsPath = path.join(publicDir, 'robots.txt');
const sitemapPath = path.join(publicDir, 'sitemap.xml');

if (process.argv.includes('--check')) {
  const actualRobots = fs.readFileSync(robotsPath, 'utf8');
  const actualSitemap = fs.readFileSync(sitemapPath, 'utf8');
  if (/vignak\.solutions/i.test(actualRobots) || /vignak\.solutions/i.test(actualSitemap)) {
    console.error('Legacy host vignak.solutions found in crawler files.');
    process.exit(1);
  }
  if (actualRobots.trim() !== robotsTxt.trim() || actualSitemap.trim() !== sitemapXml.trim()) {
    console.error('robots.txt or sitemap.xml is out of sync with scripts/generate-crawler-files.mjs.');
    process.exit(1);
  }
  console.log(`Crawler files verified for ${origin} (${PUBLIC_PATHS.length} sitemap URLs).`);
} else {
  fs.writeFileSync(robotsPath, robotsTxt, 'utf8');
  fs.writeFileSync(sitemapPath, sitemapXml, 'utf8');
  console.log(`Generated robots.txt and sitemap.xml for ${origin} (${PUBLIC_PATHS.length} URLs).`);
}
