import { describe, it, expect, beforeAll, afterAll, afterEach, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import { startTestDatabase, clearTestDatabase, stopTestDatabase } from './helpers/database.js';
import { createUniversity, createUser, loggedInAgent, PASSWORD } from './helpers/fixtures.js';

let university;

beforeAll(startTestDatabase);
beforeEach(async () => {
  university = await createUniversity();
});
afterEach(clearTestDatabase);
afterAll(stopTestDatabase);

const signUp = (agent, overrides = {}) =>
  agent.post('/api/auth/register').send({
    name: 'Javier Garcia',
    email: 'Javier@Example.com',
    password: PASSWORD,
    universityId: university.id,
    ...overrides,
  });

describe('POST /api/auth/register', () => {
  it('creates an unverified user, sets the session cookie and hides the password', async () => {
    const res = await signUp(request(app));

    expect(res.status).toBe(201);
    expect(res.headers['set-cookie'][0]).toMatch(/sm_session=.+HttpOnly/);
    expect(res.body.user).toMatchObject({
      name: 'Javier Garcia',
      email: 'javier@example.com',
      isVerified: false,
      verification: { status: 'none' },
      university: { name: 'Test University' },
    });
    expect(res.body.user.passwordHash).toBeUndefined();
  });

  it('rejects invalid fields with details', async () => {
    const res = await signUp(request(app), { email: 'not-an-email', password: 'short' });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(res.body.error.details.map((d) => d.field)).toEqual(
      expect.arrayContaining(['email', 'password']),
    );
  });

  it('rejects an email that is already registered', async () => {
    await signUp(request(app));
    const res = await signUp(request(app), { email: 'javier@example.com' });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('EMAIL_TAKEN');
  });

  it('rejects an unknown university', async () => {
    const res = await signUp(request(app), { universityId: '0123456789abcdef01234567' });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('UNIVERSITY_NOT_FOUND');
  });
});

describe('POST /api/auth/login', () => {
  it('logs in with the right password', async () => {
    const user = await createUser({ university });

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: user.email.toUpperCase(), password: PASSWORD });

    expect(res.status).toBe(200);
    expect(res.body.user.id).toBe(user.id);
  });

  it('gives the same error for a wrong password and an unknown email', async () => {
    const user = await createUser({ university });

    const wrongPassword = await request(app)
      .post('/api/auth/login')
      .send({ email: user.email, password: 'wrong-password' });
    const unknownEmail = await request(app)
      .post('/api/auth/login')
      .send({ email: 'nobody@example.com', password: PASSWORD });

    expect(wrongPassword.status).toBe(401);
    expect(unknownEmail.status).toBe(401);
    expect(wrongPassword.body).toEqual(unknownEmail.body);
  });
});

describe('session', () => {
  it('returns the current user while logged in and nothing after logout', async () => {
    const user = await createUser({ university });
    const agent = await loggedInAgent(user);

    const me = await agent.get('/api/auth/me');
    expect(me.status).toBe(200);
    expect(me.body.user.email).toBe(user.email);

    await agent.post('/api/auth/logout').expect(204);

    const afterLogout = await agent.get('/api/auth/me');
    expect(afterLogout.status).toBe(401);
    expect(afterLogout.body.error.code).toBe('UNAUTHENTICATED');
  });

  it('rejects a tampered session cookie', async () => {
    const res = await request(app).get('/api/auth/me').set('Cookie', 'sm_session=not-a-real-token');

    expect(res.status).toBe(401);
  });
});
