import crypto from 'node:crypto';
import { User } from '../models/User.js';
import { VerificationCode } from '../models/VerificationCode.js';
import { AppError } from '../utils/AppError.js';
import { sha256 } from '../utils/tokens.js';
import { sendEmail } from './email.service.js';

export const CODE_TTL_MS = 10 * 60 * 1000;
export const RESEND_COOLDOWN_MS = 60 * 1000;
export const MAX_CODE_ATTEMPTS = 3;

const generateCode = () => crypto.randomInt(0, 1_000_000).toString().padStart(6, '0');
const hashCode = (userId, code) => sha256(`${userId}:${code}`);

export function emailMatchesDomains(email, domains) {
  const emailDomain = email.split('@')[1];
  return domains.some((domain) => emailDomain === domain || emailDomain.endsWith(`.${domain}`));
}

function assertNotVerified(user) {
  if (user.isVerified) throw new AppError(409, 'ALREADY_VERIFIED', 'You are already verified');
}

async function assertUniversityEmailAvailable(universityEmail, userId) {
  const takenBy = await User.exists({
    _id: { $ne: userId },
    'verification.universityEmail': universityEmail,
  });
  if (takenBy) {
    throw new AppError(
      409,
      'UNIVERSITY_EMAIL_TAKEN',
      'This university email is already used by another account',
    );
  }
}

function assertCooldownPassed(existingCode) {
  if (!existingCode) return;
  const resendAvailableAt = existingCode.sentAt.getTime() + RESEND_COOLDOWN_MS;
  if (Date.now() < resendAvailableAt) {
    throw new AppError(429, 'RESEND_TOO_SOON', 'Wait a moment before asking for a new code', {
      retryAfterSeconds: Math.ceil((resendAvailableAt - Date.now()) / 1000),
    });
  }
}

export async function sendEmailCode(user, universityEmail) {
  assertNotVerified(user);
  await user.populate('university');

  if (!emailMatchesDomains(universityEmail, user.university.emailDomains)) {
    throw new AppError(
      400,
      'EMAIL_DOMAIN_MISMATCH',
      `Use your ${user.university.name} email address`,
      { allowedDomains: user.university.emailDomains },
    );
  }
  await assertUniversityEmailAvailable(universityEmail, user.id);
  assertCooldownPassed(await VerificationCode.findOne({ user: user.id }));

  const code = generateCode();
  const sentAt = new Date();
  const expiresAt = new Date(sentAt.getTime() + CODE_TTL_MS);
  await VerificationCode.findOneAndUpdate(
    { user: user.id },
    { universityEmail, codeHash: hashCode(user.id, code), attempts: 0, sentAt, expiresAt },
    { upsert: true },
  );

  await sendEmail({
    to: universityEmail,
    subject: `Your Student Marketplace code: ${code}`,
    text: `Your verification code is ${code}.\n\nIt is valid for 10 minutes. If you did not ask for it, ignore this email.`,
  });

  return { expiresAt, resendAvailableAt: new Date(sentAt.getTime() + RESEND_COOLDOWN_MS) };
}

async function takeAttempt(userId) {
  const code = await VerificationCode.findOneAndUpdate(
    { user: userId, attempts: { $lt: MAX_CODE_ATTEMPTS } },
    { $inc: { attempts: 1 } },
    { new: true },
  );
  if (code) return code;

  if (await VerificationCode.exists({ user: userId })) {
    throw new AppError(400, 'CODE_TOO_MANY_ATTEMPTS', 'Too many wrong tries. Send a new code');
  }
  throw new AppError(400, 'CODE_NOT_FOUND', 'Send a code to your university email first');
}

export async function confirmEmailCode(user, code) {
  assertNotVerified(user);
  const record = await takeAttempt(user.id);

  if (record.expiresAt < new Date()) {
    throw new AppError(400, 'CODE_EXPIRED', 'This code has expired. Send a new code');
  }
  if (record.codeHash !== hashCode(user.id, code)) {
    throw new AppError(400, 'CODE_INVALID', 'This code is not correct', {
      attemptsLeft: MAX_CODE_ATTEMPTS - record.attempts,
    });
  }

  await assertUniversityEmailAvailable(record.universityEmail, user.id);
  user.verification = {
    status: 'verified',
    method: 'email',
    universityEmail: record.universityEmail,
    verifiedAt: new Date(),
  };
  await user.save();
  await record.deleteOne();
  return user;
}
