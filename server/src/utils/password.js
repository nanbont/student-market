import bcrypt from 'bcryptjs';
import { env } from '../config/env.js';

const SALT_ROUNDS = env.NODE_ENV === 'test' ? 4 : 12;

export function hashPassword(password) {
  return bcrypt.hash(password, SALT_ROUNDS);
}

export function verifyPassword(password, hash) {
  return bcrypt.compare(password, hash);
}
