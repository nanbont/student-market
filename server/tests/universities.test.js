import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import { University } from '../src/models/University.js';
import { startTestDatabase, clearTestDatabase, stopTestDatabase } from './helpers/database.js';

const campus = (name) => ({
  name,
  location: { coordinates: [14.46, 45.33] },
  pickupSpots: [{ name: 'Library entrance', location: { coordinates: [14.461, 45.331] } }],
});

beforeAll(startTestDatabase);
afterEach(clearTestDatabase);
afterAll(stopTestDatabase);

describe('GET /api/universities', () => {
  it('returns an empty list when no universities exist', async () => {
    const res = await request(app).get('/api/universities');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ universities: [] });
  });

  it('returns universities sorted by name with campuses and pickup spots', async () => {
    await University.create([
      {
        slug: 'zeta',
        name: 'Zeta University',
        country: 'IT',
        city: 'Messina',
        emailDomains: ['zeta.it'],
        campuses: [campus('Centre')],
      },
      {
        slug: 'alpha',
        name: 'Alpha University',
        country: 'HR',
        city: 'Rijeka',
        emailDomains: ['alpha.hr'],
        campuses: [campus('Hill')],
      },
    ]);

    const res = await request(app).get('/api/universities');

    expect(res.status).toBe(200);
    expect(res.body.universities.map((u) => u.name)).toEqual([
      'Alpha University',
      'Zeta University',
    ]);
    expect(res.body.universities[0].campuses[0].pickupSpots[0]).toMatchObject({
      id: expect.any(String),
      name: 'Library entrance',
    });
  });
});
