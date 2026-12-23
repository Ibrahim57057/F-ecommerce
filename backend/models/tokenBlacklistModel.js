import mongoose from 'mongoose';

/**
 * Blacklisted JWT ids (jti). Populated on logout so a stolen token can't
 * be reused until its natural expiry. Auto-removed by the TTL index.
 */
const tokenBlacklistSchema = new mongoose.Schema({
  jti: { type: String, required: true, unique: true, index: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  expiresAt: { type: Date, required: true },
});

tokenBlacklistSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export default mongoose.model('TokenBlacklist', tokenBlacklistSchema);
