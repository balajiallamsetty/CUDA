import mongoose from 'mongoose';
import { ACTIVITY_VISIBILITY, ACTIVITY_VISIBILITY_VALUES } from '@vignak/shared';

const activitySchema = new mongoose.Schema(
  {
    workProject: { type: mongoose.Schema.Types.ObjectId, ref: 'WorkProject', required: true, index: true },
    actor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    type: { type: String, required: true, maxlength: 80 },
    message: { type: String, required: true, maxlength: 500 },
    visibility: {
      type: String,
      enum: ACTIVITY_VISIBILITY_VALUES,
      default: ACTIVITY_VISIBILITY.INTERNAL,
      index: true,
    },
    meta: { type: mongoose.Schema.Types.Mixed },
  },
  { timestamps: true },
);

activitySchema.index({ workProject: 1, visibility: 1, createdAt: -1 });

export const Activity = mongoose.model('Activity', activitySchema);
