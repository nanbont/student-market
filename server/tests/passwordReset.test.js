import { describe, it, expect, beforeAll, afterAll, afterEach, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import { PasswordResetToken } from '../src/models/PasswordResetToken.js';
import { startTestDatabase, clearTestDatabase, stopTestDatabase } from './helpers/database.js';
import { createUniversity, createUser, loggedInAgent } from './helpers/fixtures.js';
import { captureEmails } from './helpers/emails.js';

const emails = captureEmails();
const NEW_PASSWORD = 'a-brand-new-password';

let user;

beforeAll(startTestDatabase);
beforeEach(async () => {
  emails.clear();
  user = await createUser({ university: await createUniversity() });
});
afterEach(clearTestDatabase);
afterAll(stopTestDatabase);

const tokenFromLastEmail = () => emails.last().text.match(/token=([\w-]+)/)[1];

const requestReset = (email) => request(app).post('/api/auth/forgot-password').send({ email });

describe('password reset', () => {
  it('answers the same way whether or not the email exists', async () => {
    const known = await requestReset(user.email);
    const unknown = await requestReset('nobody@example.com');

    expect(known.status).toBe(200);
    expect(unknown.body).toEqual(known.body);
    expect(emails.sent).toHaveLength(1);
    expect(emails.last().to).toBe(user.email);
  });

  it('sets a new password with a valid link, and the link works only once', async () => {
    await requestReset(user.email);
    const token = tokenFromLastEmail();

    await request(app)
      .post('/api/auth/reset-password')
      .send({ token, password: NEW_PASSWORD })
      .expect(204);

    await request(app)
      .post('/api/auth/login')
      .send({ email: user.email, password: NEW_PASSWORD })
      .expect(200);

    const reused = await request(app)
      .post('/api/auth/reset-password')
      .send({ token, password: 'another-password-1' });
    expect(reused.status).toBe(400);
    expect(reused.body.error.code).toBe('RESET_LINK_INVALID');
  });

  it('rejects an expired link', async () => {
    await requestReset(user.email);
    await PasswordResetToken.updateMany({}, { expiresAt: new Date(Date.now() - 1000) });

    const res = await request(app)
      .post('/api/auth/reset-password')
      .send({ token: tokenFromLastEmail(), password: NEW_PASSWORD });

    expect(res.status).toBe(400);
  });

  it('logs out sessions that started before the password change', async () => {
    const agent = await loggedInAgent(user);
    await new Promise((resolve) => setTimeout(resolve, 1100));
    await requestReset(user.email);

    await request(app)
      .post('/api/auth/reset-password')
      .send({ token: tokenFromLastEmail(), password: NEW_PASSWORD })
      .expect(204);

    await agent.get('/api/auth/me').expect(401);
  });
});
