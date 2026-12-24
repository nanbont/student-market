import mongoose from 'mongoose';
import { jsonOptions } from './jsonOptions.js';

export const ROLES = ['user', 'admin'];
export const VERIFICATION_STATUSES = ['none', 'pending', 'verified', 'rejected'];
export const VERIFICATION_METHODS = ['email', 'esncard'];
export const LANGUAGE_CODE = /^[a-z]{2,3}(-[A-Z]{2})?$/;

const verificationSchema = new mongoose.Schema(
  {
    status: { type: String, enum: VERIFICATION_STATUSES, default: 'none' },
    method: { type: String, enum: VERIFICATION_METHODS },
    universityEmail: { type: String, lowercase: true, trim: true },
    esnCardImage: String,
    rejectionReason: String,
    submittedAt: Date,
    verifiedAt: Date,
  },
  { _id: false },
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    passwordChangedAt: Date,
    role: { type: String, enum: ROLES, default: 'user' },
    university: { type: mongoose.Schema.Types.ObjectId, ref: 'University', required: true },
    campusId: mongoose.Schema.Types.ObjectId,
    verification: { type: verificationSchema, default: () => ({}) },
    profile: {
      language: { type: String, match: LANGUAGE_CODE },
    },
    trust: {
      warnings: { type: Number, default: 0 },
    },
  },
  {
    timestamps: true,
    toJSON: {
      ...jsonOptions,
      transform(doc, ret) {
        delete ret._id;
        delete ret.passwordHash;
        delete ret.passwordChangedAt;
        if (ret.verification) delete ret.verification.esnCardImage;
        return ret;
      },
    },
  },
);

userSchema.virtual('isVerified').get(function isVerified() {
  return this.verification?.status === 'verified';
});

userSchema.index(
  { 'verification.universityEmail': 1 },
  {
    unique: true,
    partialFilterExpression: { 'verification.universityEmail': { $type: 'string' } },
  },
);
userSchema.index({ 'verification.status': 1, 'verification.method': 1 });

export const User = mongoose.model('User', userSchema);
