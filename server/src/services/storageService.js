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

/**
 * Validate storage keys consistently on Windows and Linux.
 * Prevent lexical path traversal outside the upload directory.
 */
function resolveStoragePath(storageKey) {
  if (
    typeof storageKey !== 'string' ||
    storageKey.trim() === '' ||
    storageKey.includes('\0')
  ) {
    throw new Error('Invalid storage key');
  }

  const root = resolveUploadRoot();
  const normalizedKey = storageKey.replace(/\\/g, '/');

  if (
    path.posix.isAbsolute(normalizedKey) ||
    path.win32.isAbsolute(normalizedKey) ||
    /^[a-zA-Z]:/.test(normalizedKey)
  ) {
    throw new Error('Invalid storage key');
  }

  const resolved = path.resolve(root, normalizedKey);
  const relative = path.relative(root, resolved);

  if (
    relative === '' ||
    relative === '..' ||
    relative.startsWith(`..${path.sep}`) ||
    path.isAbsolute(relative)
  ) {
    throw new Error('Invalid storage key');
  }

  return resolved;
}

/**
 * Local disk storage.
 * Render's filesystem is ephemeral.
 * Use S3/R2/Cloudinary for durable production storage.
 */
export const storageService = {
  async ensureReady() {
    const root = resolveUploadRoot();
    await fs.mkdir(root, { recursive: true });
    return root;
  },

  async saveBuffer({
    buffer,
    originalName,
    mimeType,
    prefix = 'docs',
  }) {
    await this.ensureReady();

    const safeBase = String(originalName || 'file')
      .replace(/[^a-zA-Z0-9._-]/g, '_')
      .slice(0, 80);

    const key = path
      .join(
        prefix,
        `${Date.now()}-${crypto.randomBytes(8).toString('hex')}-${safeBase}`
      )
      .replace(/\\/g, '/');

    const fullPath = resolveStoragePath(key);

    await fs.mkdir(path.dirname(fullPath), {
      recursive: true,
    });

    await fs.writeFile(fullPath, buffer);

    return {
      storageKey: key,
      mimeType,
      size: buffer.length,
      originalName: safeBase,
    };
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