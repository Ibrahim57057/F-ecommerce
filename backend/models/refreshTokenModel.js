import mongoose from 'mongoose';
import crypto from 'node:crypto';

/**
 * Refresh tokens — opaque random strings stored as SHA-256 hashes.
 * Rotated on every /auth/refresh call (old token dies immediately).
 * Auto-removed by the TTL index after expiry.
 */
const refreshTokenSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  tokenHash: { type: String, required: true, unique: true },
  expiresAt: { type: Date, required: true },
  createdAt: { type: Date, default: Date.now },
});

refreshTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

refreshTokenSchema.statics.hash = (raw) =>
  crypto.createHash('sha256').update(raw).digest('hex');

export default mongoose.model('RefreshToken', refreshTokenSchema);
