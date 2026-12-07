import mongoose from 'mongoose';

const ONE_HOUR_IN_SECONDS = 60 * 60;

const verificationCodeSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  universityEmail: { type: String, required: true, lowercase: true, trim: true },
  codeHash: { type: String, required: true },
  attempts: { type: Number, default: 0 },
  sentAt: { type: Date, required: true },
  expiresAt: { type: Date, required: true },
});

verificationCodeSchema.index({ expiresAt: 1 }, { expireAfterSeconds: ONE_HOUR_IN_SECONDS });

export const VerificationCode = mongoose.model('VerificationCode', verificationCodeSchema);
