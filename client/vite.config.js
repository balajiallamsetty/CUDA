import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const sharedRoot = path.resolve(__dirname, '../shared');
const sharedEntry = path.resolve(sharedRoot, 'index.js');

function readFrontendRelease() {
  let version = '1.0.0';
  try {
    const pkg = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../package.json'), 'utf8'));
    version = pkg.version || version;
  } catch {
    // ignore
  }
  const envCommit =
    process.env.VERCEL_GIT_COMMIT_SHA
    || process.env.RENDER_GIT_COMMIT
    || process.env.BUILD_COMMIT
    || '';
  let commit = envCommit ? String(envCommit).trim().slice(0, 7) : 'unknown';
  if (commit === 'unknown') {
    try {
      commit = execSync('git rev-parse --short=7 HEAD', {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore'],
      }).trim();
    } catch {
      commit = 'unknown';
    }
  }
  return {
    app: 'cuda-web',
    version,
    commit,
    buildTimestamp: process.env.BUILD_TIMESTAMP || new Date().toISOString(),
  };
}

const cudaRelease = readFrontendRelease();

/** Vite's static middleware decodeURI-crashes on `/%admin`; rewrite to SPA index for local dev. */
function percentAdminSpaFallback() {
  return {
    name: 'percent-admin-spa-fallback',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        const url = req.url || '';
        const pathOnly = url.split('?')[0];
        const isPercentAdmin =
          pathOnly === '/%admin'
          || pathOnly === '/%25admin'
          || pathOnly === '/\u00ADmin'
          || /^\/%[aA][dD]min$/.test(pathOnly);
        if (isPercentAdmin) {
          const qs = url.includes('?') ? url.slice(url.indexOf('?')) : '';
          req.url = `/${qs}`;
        }
        next();
      });
    },
  };
}

export default defineConfig({
  define: {
    __CUDA_RELEASE__: JSON.stringify(cudaRelease),
  },
  plugins: [react(), percentAdminSpaFallback()],
  resolve: {
    alias: {
      '@vignak/shared': sharedEntry,
    },
  },
  server: {
    fs: { allow: [path.resolve(__dirname, '..')] },
    port: 5173,
    host: '127.0.0.1',
    proxy: {
      '/api': {
        // Prefer IPv4 — Windows often resolves localhost to ::1 and refuses the proxy
        target: 'http://127.0.0.1:5000',
        changeOrigin: true,
      },
    },
  },
  build: {
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.js',
    globals: true,
  },
});
