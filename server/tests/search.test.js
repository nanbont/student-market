import { describe, it, expect, beforeAll, afterAll, afterEach, beforeEach } from 'vitest';
import { Listing } from '../src/models/Listing.js';
import { startTestDatabase, clearTestDatabase, stopTestDatabase } from './helpers/database.js';
import { createUniversity, createUser, loggedInAgent } from './helpers/fixtures.js';

const point = (lng, lat) => ({ type: 'Point', coordinates: [lng, lat] });
const NEAR = point(14.4663, 45.3282);
const FAR = point(14.4, 45.35);

let university;
let seller;
let agent;

beforeAll(startTestDatabase);
beforeEach(async () => {
  university = await createUniversity();
  seller = await createUser({ university, verified: true });
  agent = await loggedInAgent(await createUser({ university }));
});
afterEach(clearTestDatabase);
afterAll(stopTestDatabase);

let minute = 0;
const live = (fields) =>
  Listing.create({
    owner: seller.id,
    university: university.id,
    campusId: university.campuses[0].id,
    status: 'live',
    category: 'electronics',
    condition: 'good',
    photos: [{ filename: 'a.png' }],
    location: NEAR,
    publishedAt: new Date(Date.UTC(2026, 11, 1, 10, (minute += 1))),
    ...fields,
  });

const search = (query = {}) => agent.get('/api/listings').query(query);
const titles = (res) => res.body.listings.map((listing) => listing.title);

describe('GET /api/listings', () => {
  it('shows only live listings of my university, newest first, with distance and seller', async () => {
    await live({ type: 'sell', title: 'Old laptop', priceCents: 15000 });
    await live({ type: 'sell', title: 'ThinkPad T480', priceCents: 22000 });
    await live({ type: 'sell', title: 'Hidden draft', priceCents: 100, status: 'draft' });
    const other = await createUniversity({ slug: 'other', name: 'Other University' });
    await live({ type: 'sell', title: 'Elsewhere', priceCents: 100, university: other.id });

    const res = await search();

    expect(res.status).toBe(200);
    expect(titles(res)).toEqual(['ThinkPad T480', 'Old laptop']);
    expect(res.body.listings[0]).toMatchObject({
      distanceMeters: expect.any(Number),
      owner: { name: seller.name, isVerified: true },
    });
    expect(res.body.listings[0].owner.email).toBeUndefined();
    expect(res.body.campus.name).toBe('Campus Trsat');
  });

  it('matches words in the title or description, ignoring case and special characters', async () => {
    await live({ type: 'sell', title: 'ThinkPad T480', priceCents: 22000 });
    await live({ type: 'sell', title: 'Desk', description: 'Fits a LAPTOP', priceCents: 2000 });
    await live({ type: 'sell', title: 'C++ book (2nd ed.)', priceCents: 1000, category: 'books' });

    expect(titles(await search({ q: 'laptop' }))).toEqual(['Desk']);
    expect(titles(await search({ q: 'thinkpad' }))).toEqual(['ThinkPad T480']);
    expect(titles(await search({ q: 'C++ book (2' }))).toEqual(['C++ book (2nd ed.)']);
  });

  it('filters by type, category and maximum price, keeping free items', async () => {
    await live({ type: 'sell', title: 'Laptop', priceCents: 22000 });
    await live({ type: 'sell', title: 'Book', priceCents: 1200, category: 'books' });
    await live({ type: 'giveaway', title: 'Lamp', category: 'furniture' });
    await live({ type: 'sublet', title: 'Room', rentPerMonthCents: 33000, category: 'room' });

    expect(titles(await search({ maxPriceCents: 2000 })).sort()).toEqual(['Book', 'Lamp']);
    expect(titles(await search({ type: 'sublet' }))).toEqual(['Room']);
    expect(titles(await search({ category: 'books' }))).toEqual(['Book']);
  });

  it('filters by distance from my campus and sorts by distance or price', async () => {
    await live({ type: 'sell', title: 'Far', priceCents: 500, location: FAR });
    await live({ type: 'sell', title: 'Near', priceCents: 900 });

    expect(titles(await search({ maxDistanceKm: 1 }))).toEqual(['Near']);
    expect(titles(await search({ sort: 'distance' }))).toEqual(['Near', 'Far']);
    expect(titles(await search({ sort: 'price' }))).toEqual(['Far', 'Near']);
  });

  it('pages results', async () => {
    for (let i = 0; i < 21; i += 1)
      await live({ type: 'sell', title: `Item ${i}`, priceCents: 100 });

    const first = await search();
    const second = await search({ page: 2 });

    expect(first.body.listings).toHaveLength(20);
    expect(first.body.hasMore).toBe(true);
    expect(second.body.listings).toHaveLength(1);
    expect(second.body.hasMore).toBe(false);
  });

  it('rejects invalid filters', async () => {
    const res = await search({ type: 'auction' });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });
});

describe('saved searches', () => {
  it('saves, lists and deletes a search', async () => {
    const created = await agent
      .post('/api/saved-searches')
      .send({ q: 'graphing calculator', maxPriceCents: 2000 });

    expect(created.status).toBe(201);
    const list = await agent.get('/api/saved-searches');
    expect(list.body.savedSearches).toHaveLength(1);
    expect(list.body.savedSearches[0].filters).toMatchObject({ q: 'graphing calculator' });

    await agent.delete(`/api/saved-searches/${created.body.savedSearch.id}`).expect(204);
    expect((await agent.get('/api/saved-searches')).body.savedSearches).toHaveLength(0);
  });

  it('refuses an empty search', async () => {
    const res = await agent.post('/api/saved-searches').send({});

    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });
});

describe('GET /api/listings/:id', () => {
  it('shows the seller with university and badge', async () => {
    const listing = await live({ type: 'sell', title: 'Laptop', priceCents: 22000 });

    const res = await agent.get(`/api/listings/${listing.id}`);

    expect(res.body.listing.owner).toMatchObject({
      name: seller.name,
      isVerified: true,
      university: { name: 'Test University' },
    });
  });
});
