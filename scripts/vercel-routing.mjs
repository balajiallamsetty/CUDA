import fs from 'node:fs';
import path from 'node:path';

/**
 * Compile a Vercel vercel.json route source (path-to-regexp subset) into a RegExp.
 * Supports:
 * - `/(.*)`
 * - `:param(regex)`
 * - `:param*`
 * - `:param`
 */
export function compileVercelSource(source) {
  if (source === '/(.*)') return /^\/.*$/;
  let pattern = '';
  let i = 0;
  while (i < source.length) {
    const ch = source[i];
    if (ch === ':') {
      i += 1;
      while (i < source.length && /[a-zA-Z0-9_]/.test(source[i])) i += 1;
      if (source[i] === '(') {
        let depth = 1;
        let inner = '';
        i += 1;
        while (i < source.length && depth > 0) {
          if (source[i] === '(') depth += 1;
          else if (source[i] === ')') depth -= 1;
          if (depth > 0) inner += source[i];
          i += 1;
        }
        pattern += `(?:${inner})`;
      } else if (source[i] === '*') {
        pattern += '.*';
        i += 1;
      } else {
        pattern += '[^/]+';
      }
      continue;
    }
    if ('.+?^${}()|[]\\*'.includes(ch)) {
      pattern += `\\${ch}`;
    } else {
      pattern += ch;
    }
    i += 1;
  }
  return new RegExp(`^${pattern}$`);
}

export function loadVercelConfig(rootDir) {
  const vercel = JSON.parse(fs.readFileSync(path.join(rootDir, 'vercel.json'), 'utf8'));
  const headerRules = (vercel.headers || []).map((rule) => ({
    regex: compileVercelSource(rule.source),
    headers: rule.headers || [],
  }));
  const spaRewrites = (vercel.rewrites || [])
    .filter((r) => r.destination === '/index.html')
    .map((r) => ({
      source: r.source,
      regex: compileVercelSource(r.source),
    }));
  return { vercel, headerRules, spaRewrites };
}

export function resolveHeadersForPath(headerRules, pathname, { reportOnly = false } = {}) {
  const out = {};
  for (const rule of headerRules) {
    if (!rule.regex.test(pathname)) continue;
    for (const h of rule.headers) {
      let key = h.key.toLowerCase();
      if (reportOnly && key === 'content-security-policy') {
        key = 'content-security-policy-report-only';
      }
      out[key] = h.value;
    }
  }
  return out;
}

export function resolveDistStaticFile(distDir, pathname) {
  const decoded = decodeURIComponent(pathname.split('?')[0]);
  if (decoded === '/') return path.join(distDir, 'index.html');
  const safe = path.normalize(decoded).replace(/^([/\\])+/, '');
  const candidate = path.resolve(distDir, safe);
  if (!candidate.startsWith(path.resolve(distDir))) return null;
  if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) return candidate;
  return null;
}

export function matchesSpaRewrite(spaRewrites, pathname) {
  const clean = pathname.split('?')[0];
  if (clean === '/') return true;
  return spaRewrites.some((r) => r.regex.test(clean));
}
