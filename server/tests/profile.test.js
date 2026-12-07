import { describe, it, expect, beforeAll, afterAll, afterEach, beforeEach } from 'vitest';
import { startTestDatabase, clearTestDatabase, stopTestDatabase } from './helpers/database.js';
import { createUniversity, createUser, loggedInAgent } from './helpers/fixtures.js';

let university;
let user;
let agent;

beforeAll(startTestDatabase);
beforeEach(async () => {
  university = await createUniversity();
  user = await createUser({ university, verified: true });
  agent = await loggedInAgent(user);
});
afterEach(clearTestDatabase);
afterAll(stopTestDatabase);

describe('PATCH /api/users/me/profile', () => {
  it('saves the campus and the language', async () => {
    const campusId = university.campuses[0].id;

    const res = await agent.patch('/api/users/me/profile').send({ campusId, language: 'om' });

    expect(res.status).toBe(200);
    expect(res.body.user).toMatchObject({ campusId, profile: { language: 'om' } });
  });

  it('rejects a campus from another university', async () => {
    const other = await createUniversity({ slug: 'other', name: 'Other University' });

    const res = await agent.patch('/api/users/me/profile').send({ campusId: other.campuses[0].id });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('CAMPUS_NOT_FOUND');
  });

  it('rejects an invalid language code', async () => {
    const res = await agent.patch('/api/users/me/profile').send({ language: 'english' });

    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });
});

describe('GET /api/users/:id', () => {
  it('shows a public profile with the verified badge and no private fields', async () => {
    const other = await createUser({ university, verified: true });

    const res = await agent.get(`/api/users/${other.id}`);

    expect(res.status).toBe(200);
    expect(res.body.profile).toMatchObject({
      id: other.id,
      isVerified: true,
      university: { name: 'Test University' },
    });
    expect(res.body.profile.email).toBeUndefined();
  });

  it('returns 404 for an unknown user and 400 for a malformed id', async () => {
    await agent.get('/api/users/0123456789abcdef01234567').expect(404);
    await agent.get('/api/users/not-an-id').expect(400);
  });
});
