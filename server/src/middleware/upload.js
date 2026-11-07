import multer from 'multer';
import { AppError } from './errorHandler.js';

const ALLOWED = new Set([
  'application/pdf',
  'image/png',
  'image/jpeg',
  'image/webp',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/msword',
  'text/plain',
]);

function sniffMime(buffer) {
  if (!buffer || buffer.length < 4) return null;
  if (buffer[0] === 0x25 && buffer[1] === 0x50 && buffer[2] === 0x44 && buffer[3] === 0x46) {
    return 'application/pdf';
  }
  if (buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47) {
    return 'image/png';
  }
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'image/jpeg';
  }
  if (buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP') {
    return 'image/webp';
  }
  if (buffer[0] === 0x50 && buffer[1] === 0x4b) {
    return 'application/zip';
  }
  if (buffer[0] === 0xd0 && buffer[1] === 0xcf && buffer[2] === 0x11 && buffer[3] === 0xe0) {
    return 'application/msword';
  }
  return null;
}

export function assertMagicBytes(file) {
  if (!file?.buffer) throw new AppError('File required', 400);
  const declared = file.mimetype;
  if (!ALLOWED.has(declared)) throw new AppError('File type not allowed', 400);
  const detected = sniffMime(file.buffer);
  if (declared === 'text/plain') {
    if (detected) throw new AppError('File type does not match contents', 400);
    return;
  }
  if (declared === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
    if (detected !== 'application/zip') throw new AppError('File type does not match contents', 400);
    return;
  }
  if (declared === 'application/msword') {
    if (detected !== 'application/msword') throw new AppError('File type does not match contents', 400);
    return;
  }
  if (detected !== declared) {
    throw new AppError('File type does not match contents', 400);
  }
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter(req, file, cb) {
    if (!ALLOWED.has(file.mimetype)) {
      return cb(new AppError('File type not allowed', 400));
    }
    return cb(null, true);
  },
});

export const uploadDocumentMiddleware = upload.single('file');
