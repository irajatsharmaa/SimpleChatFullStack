import mongoose from 'mongoose';

export default mongoose.model('User', new mongoose.Schema({
  username: { type: String, required: true, unique: true, lowercase: true, trim: true },
  phone: { type: String, required: true, unique: true },
  email: { type: String, unique: true, sparse: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  reset: { codeHash: String, expiresAt: Date, attempts: Number },
}, { timestamps: true }));
