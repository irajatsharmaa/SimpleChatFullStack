import mongoose from 'mongoose';

const schema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  tokenHash: { type: String, required: true },
  deviceType: { type: String, enum: ['web', 'android', 'ios'], required: true },
  deviceName: String,
  userAgent: String,
  ip: String,
  remember: Boolean,
  expiresAt: { type: Date, required: true },
}, { timestamps: true });

// MongoDB removes expired sessions automatically
schema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export default mongoose.model('Session', schema);
