import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import { University } from '../src/models/University.js';
import { upsertUniversity } from '../src/services/university.service.js';
import { startTestDatabase, clearTestDatabase, stopTestDatabase } from './helpers/database.js';

const point = (lng, lat) => ({ type: 'Point', coordinates: [lng, lat] });

const rijeka = () => ({
  slug: 'university-of-rijeka',
  name: 'University of Rijeka',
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
});

beforeAll(startTestDatabase);
afterEach(clearTestDatabase);
afterAll(stopTestDatabase);

describe('upsertUniversity', () => {
  it('creates a university that does not exist yet', async () => {
    await upsertUniversity(rijeka());

    expect(await University.countDocuments()).toBe(1);
  });

  it('updates instead of duplicating when run again', async () => {
    await upsertUniversity(rijeka());
    await upsertUniversity({ ...rijeka(), city: 'Rijeka (HR)' });

    const universities = await University.find();
    expect(universities).toHaveLength(1);
    expect(universities[0].city).toBe('Rijeka (HR)');
  });

  it('keeps campus and pickup spot ids stable and adds new spots', async () => {
    const first = await upsertUniversity(rijeka());
    const campusId = first.campuses[0].id;
    const spotId = first.campuses[0].pickupSpots[0].id;

    const updated = rijeka();
    updated.campuses[0].pickupSpots.push({
      name: 'Student restaurant',
      location: point(14.4681, 45.3272),
    });
    const second = await upsertUniversity(updated);

    expect(second.campuses[0].id).toBe(campusId);
    expect(second.campuses[0].pickupSpots[0].id).toBe(spotId);
    expect(second.campuses[0].pickupSpots).toHaveLength(2);
  });
});
