export const FORBIDDEN_RESPONSE_KEYS = [
  'passwordHash',
  'storageKey',
  'tokenHash',
  '__v',
];

export function assertNoForbiddenKeys(value, seen = new Set()) {
  if (value == null || typeof value !== 'object') return;
  if (seen.has(value)) return;
  seen.add(value);
  if (Array.isArray(value)) {
    value.forEach((item) => assertNoForbiddenKeys(item, seen));
    return;
  }
  for (const key of Object.keys(value)) {
    if (FORBIDDEN_RESPONSE_KEYS.includes(key)) {
      const err = new Error(`Forbidden key leaked in response: ${key}`);
      err.statusCode = 500;
      throw err;
    }
    assertNoForbiddenKeys(value[key], seen);
  }
}

export function toDocumentDto(doc) {
  if (!doc) return null;
  const o = typeof doc.toObject === 'function' ? doc.toObject() : doc;
  return {
    id: String(o._id || o.id),
    _id: String(o._id || o.id),
    title: o.title,
    category: o.category,
    originalName: o.originalName,
    mimeType: o.mimeType,
    size: o.size,
    clientVisible: o.clientVisible,
    createdAt: o.createdAt,
  };
}

export function toActivityDto(row) {
  if (!row) return null;
  const o = typeof row.toObject === 'function' ? row.toObject() : row;
  return {
    id: String(o._id || o.id),
    _id: String(o._id || o.id),
    type: o.type,
    message: o.message,
    visibility: o.visibility,
    createdAt: o.createdAt,
  };
}

export function stripInternals(value, seen = new Set()) {
  if (value == null || typeof value !== 'object') return value;
  if (value instanceof Date || Buffer.isBuffer(value) || value._bsontype) return value;
  if (seen.has(value)) return value;
  seen.add(value);
  if (Array.isArray(value)) return value.map((item) => stripInternals(item, seen));
  const proto = Object.getPrototypeOf(value);
  if (proto && proto !== Object.prototype) return value;
  const out = { ...value };
  for (const key of FORBIDDEN_RESPONSE_KEYS) {
    delete out[key];
  }
  for (const key of Object.keys(out)) {
    out[key] = stripInternals(out[key], seen);
  }
  return out;
}

export function containsForbiddenKey(value, seen = new Set()) {
  if (value == null || typeof value !== 'object') return false;
  if (seen.has(value)) return false;
  seen.add(value);
  if (Array.isArray(value)) return value.some((item) => containsForbiddenKey(item, seen));
  for (const key of Object.keys(value)) {
    if (FORBIDDEN_RESPONSE_KEYS.includes(key)) return true;
    if (containsForbiddenKey(value[key], seen)) return true;
  }
  return false;
}
