import mongoose from 'mongoose';

const webhookEventSchema = new mongoose.Schema(
  {
    provider: { type: String, required: true, maxlength: 80 },
    providerRef: { type: String, required: true, maxlength: 200 },
  },
  { timestamps: true },
);

webhookEventSchema.index({ provider: 1, providerRef: 1 }, { unique: true });

export const WebhookEvent = mongoose.model('WebhookEvent', webhookEventSchema);
