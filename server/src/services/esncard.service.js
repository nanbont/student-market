import fs from 'node:fs/promises';
import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { uploadPath } from '../middleware/upload.js';

export const ESNCARD_FOLDER = 'esncards';

export const esnCardPath = (filename) => uploadPath(ESNCARD_FOLDER, filename);

async function removeCardImage(user) {
  const filename = user.verification?.esnCardImage;
  if (filename) await fs.rm(esnCardPath(filename), { force: true });
}

export async function submitEsnCard(user, filename) {
  if (user.isVerified) {
    await fs.rm(esnCardPath(filename), { force: true });
    throw new AppError(409, 'ALREADY_VERIFIED', 'You are already verified');
  }
  await removeCardImage(user);
  user.verification = {
    status: 'pending',
    method: 'esncard',
    esnCardImage: filename,
    submittedAt: new Date(),
  };
  return user.save();
}

export function listPendingEsnCards() {
  return User.find({ 'verification.status': 'pending', 'verification.method': 'esncard' })
    .sort({ 'verification.submittedAt': 1 })
    .populate('university', 'name city');
}

async function findPendingUser(userId) {
  const user = await User.findById(userId);
  if (!user) throw new AppError(404, 'USER_NOT_FOUND', 'User not found');
  if (user.verification.status !== 'pending') {
    throw new AppError(409, 'NOT_PENDING', 'This ESNcard is not waiting for review');
  }
  return user;
}

export async function getPendingCardPath(userId) {
  const user = await findPendingUser(userId);
  return esnCardPath(user.verification.esnCardImage);
}

export async function approveEsnCard(userId) {
  const user = await findPendingUser(userId);
  await removeCardImage(user);
  user.verification = {
    status: 'verified',
    method: 'esncard',
    submittedAt: user.verification.submittedAt,
    verifiedAt: new Date(),
  };
  return user.save();
}

export async function rejectEsnCard(userId, reason) {
  const user = await findPendingUser(userId);
  await removeCardImage(user);
  user.verification = {
    status: 'rejected',
    method: 'esncard',
    submittedAt: user.verification.submittedAt,
    rejectionReason: reason,
  };
  return user.save();
}
