import { describe, it, expect } from 'vitest';
import { University } from '../src/models/University.js';

const validUniversity = () => ({
  slug: 'Test-University',
  name: 'Test University',
  country: 'hr',
  city: 'Testville',
  emailDomains: ['Test.EDU'],
  campuses: [
    {
      name: 'Main campus',
      location: { coordinates: [14.46, 45.33] },
      pickupSpots: [{ name: 'Library entrance', location: { coordinates: [14.461, 45.331] } }],
    },
  ],
});

describe('University model', () => {
  it('accepts a valid university and normalises its fields', async () => {
    const university = new University(validUniversity());

    await expect(university.validate()).resolves.toBeUndefined();
    expect(university.slug).toBe('test-university');
    expect(university.country).toBe('HR');
    expect(university.emailDomains).toEqual(['test.edu']);
  });

  it('requires at least one email domain and one campus', async () => {
    const university = new University({ ...validUniversity(), emailDomains: [], campuses: [] });

    const error = await university.validate().catch((err) => err);

    expect(Object.keys(error.errors)).toEqual(expect.arrayContaining(['emailDomains', 'campuses']));
  });

  it('rejects coordinates given as [latitude, longitude] out of range', async () => {
    const data = validUniversity();
    data.campuses[0].location.coordinates = [45.33, 200];
    const university = new University(data);

    const error = await university.validate().catch((err) => err);

    expect(error.errors['campuses.0.location.coordinates']).toBeDefined();
  });

  it('serialises with id instead of _id', () => {
    const json = new University(validUniversity()).toJSON();

    expect(json.id).toBeDefined();
    expect(json._id).toBeUndefined();
    expect(json.campuses[0].id).toBeDefined();
    expect(json.campuses[0].pickupSpots[0].id).toBeDefined();
  });
});
