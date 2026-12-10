import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootPkgPath = path.resolve(__dirname, '../../../package.json');

function readPackageVersion() {
  try {
    const pkg = JSON.parse(readFileSync(rootPkgPath, 'utf8'));
    return pkg.version || '1.0.0';
  } catch {
    return '1.0.0';
  }
}

function resolveCommit(source = process.env) {
  const raw =
    source.RENDER_GIT_COMMIT
    || source.VERCEL_GIT_COMMIT_SHA
    || source.BUILD_COMMIT
    || source.GIT_COMMIT_SHA
    || '';
  if (raw) return String(raw).trim().slice(0, 7);
  try {
    return execSync('git rev-parse --short=7 HEAD', {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
  } catch {
    return 'unknown';
  }
}

export function getReleaseMetadata(source = process.env) {
  return Object.freeze({
    service: 'cuda-api',
    version: source.APP_VERSION || readPackageVersion(),
    commit: resolveCommit(source),
    buildTimestamp: source.BUILD_TIMESTAMP || null,
    environment: source.NODE_ENV || 'development',
  });
}

export const releaseMetadata = getReleaseMetadata();
