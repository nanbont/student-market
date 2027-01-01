import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { PasswordResetToken } from '../models/PasswordResetToken.js';
import { AppError } from '../utils/AppError.js';
import { hashPassword } from '../utils/password.js';
import { randomToken, sha256 } from '../utils/tokens.js';
import { sendEmail } from './email.service.js';

const RESET_TOKEN_TTL_MS = 30 * 60 * 1000;

export async function requestPasswordReset(email) {
  const user = await User.findOne({ email });
  if (!user) return;

  const token = randomToken();
  await PasswordResetToken.deleteMany({ user: user.id });
  await PasswordResetToken.create({
    user: user.id,
    tokenHash: sha256(token),
    expiresAt: new Date(Date.now() + RESET_TOKEN_TTL_MS),
  });

  const link = `${env.APP_URL}/reset-password?token=${token}`;
  await sendEmail({
    to: user.email,
    subject: 'Reset your Student Marketplace password',
    text: `Hi ${user.name},\n\nOpen this link to choose a new password:\n${link}\n\nThe link works once and expires in 30 minutes. If you did not ask for this, ignore this email.`,
  });
}

export async function resetPassword({ token, password }) {
  const resetToken = await PasswordResetToken.findOne({
    tokenHash: sha256(token),
    usedAt: null,
    expiresAt: { $gt: new Date() },
  });
  if (!resetToken) {
    throw new AppError(400, 'RESET_LINK_INVALID', 'This reset link is invalid or has expired');
  }

  await User.updateOne(
    { _id: resetToken.user },
    { passwordHash: await hashPassword(password), passwordChangedAt: new Date() },
  );
  resetToken.usedAt = new Date();
  await resetToken.save();
}
