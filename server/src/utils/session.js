import jwt from 'jsonwebtoken';
import { env, isProduction } from '../config/env.js';

export const SESSION_COOKIE = 'sm_session';

const maxAgeMs = env.JWT_EXPIRES_IN_DAYS * 24 * 60 * 60 * 1000;

const cookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: 'lax',
  path: '/',
};

export function startSession(res, userId) {
  const token = jwt.sign({ sub: userId }, env.JWT_SECRET, {
    expiresIn: `${env.JWT_EXPIRES_IN_DAYS}d`,
  });
  res.cookie(SESSION_COOKIE, token, { ...cookieOptions, maxAge: maxAgeMs });
}

export function endSession(res) {
  res.clearCookie(SESSION_COOKIE, cookieOptions);
}

export function readSession(req) {
  const token = req.cookies?.[SESSION_COOKIE];
  if (!token) return null;
  try {
    const { sub, iat } = jwt.verify(token, env.JWT_SECRET);
    return { userId: sub, issuedAt: new Date(iat * 1000) };
  } catch {
    return null;
  }
}
