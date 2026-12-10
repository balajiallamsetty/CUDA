import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { env } from '../config/env.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function resolveUploadRoot() {
  if (env.uploadDir) return path.resolve(env.uploadDir);
  return path.resolve(__dirname, '../../uploads');
}

function resolveStoragePath(storageKey) {
  if (typeof storageKey !== 'string' || /^[a-zA-Z]:/.test(storageKey)) {
    throw new Error('Invalid storage key');
  }

  const root = resolveUploadRoot();
  const normalizedKey = storageKey.replace(/\\/g, '/');
  if (path.isAbsolute(normalizedKey)) {
    throw new Error('Invalid storage key');
  }

  const resolved = path.resolve(root, normalizedKey);
  const relative = path.relative(root, resolved);
  if (relative === '..' || relative.startsWith(`..${path.sep}`) || path.isAbsolute(relative)) {
    throw new Error('Invalid storage key');
  }

  return resolved;
}

/**
 * Local disk storage. Render's filesystem is ephemeral — files are lost on
 * deploy/restart. Swap this adapter for S3/R2/Cloudinary before production
 * document delivery. Do not treat local keys as durable.
 */
export const storageService = {
  async ensureReady() {
    const root = resolveUploadRoot();
    await fs.mkdir(root, { recursive: true });
    return root;
  },

  async saveBuffer({ buffer, originalName, mimeType, prefix = 'docs' }) {
    const root = await this.ensureReady();
    const safeBase = String(originalName || 'file')
      .replace(/[^a-zA-Z0-9._-]/g, '_')
      .slice(0, 80);
    const key = path
      .join(prefix, `${Date.now()}-${crypto.randomBytes(8).toString('hex')}-${safeBase}`)
      .replace(/\\/g, '/');
    const fullPath = path.join(root, key);
    await fs.mkdir(path.dirname(fullPath), { recursive: true });
    await fs.writeFile(fullPath, buffer);
    return { storageKey: key, mimeType, size: buffer.length, originalName: safeBase };
  },

  async openReadStream(storageKey) {
    const resolved = resolveStoragePath(storageKey);
    const { createReadStream } = await import('fs');
    return createReadStream(resolved);
  },

  absolutePath(storageKey) {
    return resolveStoragePath(storageKey);
  },
};
