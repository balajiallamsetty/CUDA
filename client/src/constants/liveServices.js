import { SERVICE_SLUGS } from '@vignak/shared';

/** Services that accept live request CTAs. Add slugs here when a line goes live. */
export const LIVE_SERVICE_SLUGS = new Set([
  SERVICE_SLUGS.PROJECT_ASSISTANCE,
  SERVICE_SLUGS.WEB_DEVELOPMENT,
]);

const DELIVERABLE_LABELS = {
  report: 'project report',
  presentation: 'demo presentation',
  source: 'source code',
  design: 'UI design',
  staging: 'staging preview',
  production: 'production launch',
  prototype: 'prototype',
  model: 'trained model',
  docs: 'documentation',
  workflow: 'workflow automation',
  runbook: 'runbook',
  bot: 'chatbot',
  kb: 'knowledge base',
  agent: 'voice agent',
  flow: 'call flow',
  system: 'CRM workflow',
  portal: 'campus portal',
  plan: 'event plan',
  schedule: 'event schedule',
  assets: 'event assets',
  sample: 'proof sample',
  shipment: 'kit shipment',
  box: 'package delivery',
  product: 'digital product',
};

export function isLiveService(slug) {
  return LIVE_SERVICE_SLUGS.has(slug);
}

export function formatDeliverables(types = []) {
  if (!Array.isArray(types) || types.length === 0) return '';
  return types.map((t) => DELIVERABLE_LABELS[t] || t).join(', ');
}
