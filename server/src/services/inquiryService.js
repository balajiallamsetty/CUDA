import { Inquiry } from '../models/Inquiry.js';

const INQUIRY_FIELDS = ['name', 'email', 'phone', 'subject', 'message'];

export async function createInquiry(payload, meta = {}) {
  const data = {};
  for (const key of INQUIRY_FIELDS) {
    if (payload[key] !== undefined) data[key] = payload[key];
  }
  return Inquiry.create({
    ...data,
    meta: {
      ip: meta.ip,
      userAgent: meta.userAgent,
    },
  });
}
