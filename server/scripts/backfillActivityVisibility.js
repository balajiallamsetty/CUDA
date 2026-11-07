/**
 * Idempotent backfill of Activity.visibility.
 *
 * Default INTERNAL (fail closed). Known client-safe types become CLIENT.
 *
 *   NODE_ENV=development node server/scripts/backfillActivityVisibility.js
 */
import mongoose from 'mongoose';
import { connectDatabase } from '../src/config/db.js';
import { Activity } from '../src/models/Activity.js';
import { ACTIVITY_VISIBILITY } from '@vignak/shared';

const CLIENT_TYPES = new Set(['PROJECT_CREATED', 'MILESTONE_UPDATED']);

async function run() {
  await connectDatabase();
  const missing = await Activity.updateMany(
    { $or: [{ visibility: { $exists: false } }, { visibility: null }] },
    { $set: { visibility: ACTIVITY_VISIBILITY.INTERNAL } },
  );
  const promote = await Activity.updateMany(
    { type: { $in: [...CLIENT_TYPES] }, visibility: ACTIVITY_VISIBILITY.INTERNAL },
    { $set: { visibility: ACTIVITY_VISIBILITY.CLIENT } },
  );
  console.log(JSON.stringify({
    defaultedInternal: missing.modifiedCount,
    promotedClientSafe: promote.modifiedCount,
  }));
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
