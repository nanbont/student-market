import { User } from '../models/User.js';
import { University } from '../models/University.js';
import { AppError } from '../utils/AppError.js';
import { hashPassword, verifyPassword } from '../utils/password.js';

export async function registerUser({ name, email, password, universityId }) {
  if (!(await University.exists({ _id: universityId }))) {
    throw new AppError(400, 'UNIVERSITY_NOT_FOUND', 'Choose a university from the list');
  }
  if (await User.exists({ email })) {
    throw new AppError(409, 'EMAIL_TAKEN', 'An account with this email already exists');
  }
  return User.create({
    name,
    email,
    passwordHash: await hashPassword(password),
    university: universityId,
  });
}

export async function authenticate({ email, password }) {
  const user = await User.findOne({ email });
  const valid = user && (await verifyPassword(password, user.passwordHash));
  if (!valid) throw new AppError(401, 'INVALID_CREDENTIALS', 'Email or password is incorrect');
  return user;
}
