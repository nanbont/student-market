import { registerUser, authenticate } from '../services/auth.service.js';
import { requestPasswordReset, resetPassword } from '../services/passwordReset.service.js';
import { startSession, endSession } from '../utils/session.js';

const withUniversity = (user) => user.populate('university');

export async function register(req, res) {
  const user = await registerUser(req.body);
  startSession(res, user.id);
  res.status(201).json({ user: await withUniversity(user) });
}

export async function login(req, res) {
  const user = await authenticate(req.body);
  startSession(res, user.id);
  res.json({ user: await withUniversity(user) });
}

export function logout(req, res) {
  endSession(res);
  res.status(204).end();
}

export async function me(req, res) {
  res.json({ user: await withUniversity(req.user) });
}

export async function forgotPassword(req, res) {
  await requestPasswordReset(req.body.email);
  res.json({ message: 'If an account exists for this email, we sent a reset link' });
}

export async function updateForgottenPassword(req, res) {
  await resetPassword(req.body);
  res.status(204).end();
}
