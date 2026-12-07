import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { readSession } from '../utils/session.js';

const toWholeSeconds = (date) => Math.floor(date.getTime() / 1000) * 1000;

const issuedBeforePasswordChange = (session, user) =>
  user.passwordChangedAt && session.issuedAt.getTime() < toWholeSeconds(user.passwordChangedAt);

export async function requireAuth(req, res, next) {
  const session = readSession(req);
  const user = session && (await User.findById(session.userId));
  if (!user || issuedBeforePasswordChange(session, user)) {
    throw new AppError(401, 'UNAUTHENTICATED', 'Please log in');
  }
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
