import request from 'supertest';
import app from '../../src/app.js';
import { University } from '../../src/models/University.js';
import { User } from '../../src/models/User.js';
import { hashPassword } from '../../src/utils/password.js';

export const PASSWORD = 'correct-horse-battery';

const point = (lng, lat) => ({ type: 'Point', coordinates: [lng, lat] });

export function createUniversity(overrides = {}) {
  return University.create({
    slug: 'test-university',
    name: 'Test University',
    country: 'HR',
    city: 'Rijeka',
    emailDomains: ['uniri.hr'],
    campuses: [
      {
        name: 'Campus Trsat',
        location: point(14.467, 45.3278),
        pickupSpots: [{ name: 'Main library entrance', location: point(14.4663, 45.3282) }],
      },
    ],
    ...overrides,
  });
}

export async function createUser({ university, verified = false, role = 'user', ...overrides }) {
  return User.create({
    name: 'Javier Test',
    email: `user${Date.now()}${Math.random().toString(16).slice(2)}@example.com`,
    passwordHash: await hashPassword(PASSWORD),
    university: university.id,
    role,
    verification: verified
      ? { status: 'verified', method: 'email', verifiedAt: new Date() }
      : { status: 'none' },
    ...overrides,
  });
}

export async function loggedInAgent(user) {
  const agent = request.agent(app);
  await agent.post('/api/auth/login').send({ email: user.email, password: PASSWORD }).expect(200);
  return agent;
}
