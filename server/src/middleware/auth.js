import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { readSessionUserId } from '../utils/session.js';

export async function requireAuth(req, res, next) {
  const userId = readSessionUserId(req);
  const user = userId && (await User.findById(userId));
  if (!user) throw new AppError(401, 'UNAUTHENTICATED', 'Please log in');
  req.user = user;
  next();
}

export function requireVerified(req, res, next) {
  if (!req.user.isVerified) {
    throw new AppError(403, 'VERIFICATION_REQUIRED', 'Verify that you are a student to do this');
  }
  next();
}

export function requireAdmin(req, res, next) {
  if (req.user.role !== 'admin') throw new AppError(403, 'FORBIDDEN', 'Admins only');
  next();
}
