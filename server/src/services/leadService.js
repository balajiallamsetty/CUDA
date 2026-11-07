import { Lead } from '../models/Lead.js';
import { LEAD_STATUSES } from '@vignak/shared';

const LEAD_FIELDS = [
  'name',
  'email',
  'phone',
  'organization',
  'organizationType',
  'service',
  'description',
  'budget',
  'timeline',
  'preferredContactMethod',
  'projectCategory',
  'technologies',
  'projectTitle',
  'user',
  'source',
];

export async function createLead(payload, meta = {}) {
  const data = {};
  for (const key of LEAD_FIELDS) {
    if (payload[key] !== undefined) data[key] = payload[key];
  }
  const lead = await Lead.create({
    ...data,
    status: LEAD_STATUSES.NEW,
    meta: {
      ip: meta.ip,
      userAgent: meta.userAgent,
    },
  });
  return lead;
}
