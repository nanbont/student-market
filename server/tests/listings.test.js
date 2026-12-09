import fs from 'node:fs';
import { describe, it, expect, beforeAll, afterAll, afterEach, beforeEach } from 'vitest';
import { Listing, LISTING_PHOTO_FOLDER, MAX_PHOTOS } from '../src/models/Listing.js';
import { uploadPath } from '../src/middleware/upload.js';
import { startTestDatabase, clearTestDatabase, stopTestDatabase } from './helpers/database.js';
import { createUniversity, createUser, loggedInAgent } from './helpers/fixtures.js';

const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
);

let university;
let seller;
let sellerAgent;
let pickupSpotId;

beforeAll(startTestDatabase);
beforeEach(async () => {
  university = await createUniversity();
  pickupSpotId = university.campuses[0].pickupSpots[0].id;
  seller = await createUser({ university, verified: true, campusId: university.campuses[0].id });
  sellerAgent = await loggedInAgent(seller);
});
afterEach(clearTestDatabase);
afterAll(stopTestDatabase);

const createDraft = (type = 'sell', agent = sellerAgent) =>
  agent.post('/api/listings').send({ type });

const addPhoto = (id, agent = sellerAgent) =>
  agent
    .post(`/api/listings/${id}/photos`)
    .attach('photos', PNG, { filename: 'photo.png', contentType: 'image/png' });

async function completeSellDraft() {
  const { body } = await createDraft('sell');
  const id = body.listing.id;
  await addPhoto(id);
  await sellerAgent.patch(`/api/listings/${id}`).send({
    title: 'Calculus textbook, 2nd edition',
    category: 'books',
    condition: 'good',
    priceCents: 1200,
    pickupSpotId,
  });
  return id;
}

describe('creating listings', () => {
  it('only lets verified students create listings', async () => {
    const browser = await createUser({ university });
    const agent = await loggedInAgent(browser);

    const res = await createDraft('sell', agent);

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('VERIFICATION_REQUIRED');
  });

  it('creates a draft on the seller campus and lists what is missing', async () => {
    const res = await createDraft('sell');

    expect(res.status).toBe(201);
    expect(res.body.listing).toMatchObject({
      type: 'sell',
      status: 'draft',
      campusId: university.campuses[0].id,
    });
    expect(res.body.listing.missing).toEqual([
      'photos',
      'title',
      'category',
      'condition',
      'pickupSpotId',
      'priceCents',
    ]);
  });

  it('uses the room category for sublets', async () => {
    const res = await createDraft('sublet');

    expect(res.body.listing.category).toBe('room');
  });
});

describe('editing a draft', () => {
  it('saves the pickup spot and copies its location', async () => {
    const { body } = await createDraft();

    const res = await sellerAgent.patch(`/api/listings/${body.listing.id}`).send({ pickupSpotId });

    expect(res.status).toBe(200);
    expect(res.body.listing.location.coordinates).toEqual([14.4663, 45.3282]);
  });

  it('rejects a pickup spot from another campus', async () => {
    const other = await createUniversity({ slug: 'other', name: 'Other University' });
    const { body } = await createDraft();

    const res = await sellerAgent
      .patch(`/api/listings/${body.listing.id}`)
      .send({ pickupSpotId: other.campuses[0].pickupSpots[0].id });

    expect(res.body.error.code).toBe('PICKUP_SPOT_NOT_FOUND');
  });

  it('rejects unknown fields and money that is not in whole cents', async () => {
    const { body } = await createDraft();
    const url = `/api/listings/${body.listing.id}`;

    expect((await sellerAgent.patch(url).send({ status: 'live' })).status).toBe(400);
    expect((await sellerAgent.patch(url).send({ priceCents: 12.5 })).status).toBe(400);
  });

  it('merges room details', async () => {
    const { body } = await createDraft('sublet');
    const url = `/api/listings/${body.listing.id}`;

    await sellerAgent.patch(url).send({ room: { furnished: true } });
    const res = await sellerAgent.patch(url).send({ room: { wifi: true } });

    expect(res.body.listing.room).toMatchObject({ furnished: true, wifi: true });
  });

  it('does not let another student edit the draft', async () => {
    const { body } = await createDraft();
    const other = await loggedInAgent(await createUser({ university, verified: true }));

    const res = await other.patch(`/api/listings/${body.listing.id}`).send({ title: 'Mine now' });

    expect(res.status).toBe(404);
  });
});

describe('photos', () => {
  it('stores photos and serves them to signed-in users only', async () => {
    const { body } = await createDraft();

    const res = await addPhoto(body.listing.id);
    const { url } = res.body.listing.photos[0];

    expect(res.status).toBe(201);
    expect(url).toMatch(new RegExp(`^/api/uploads/${LISTING_PHOTO_FOLDER}/.+\\.png$`));
    expect((await sellerAgent.get(url)).status).toBe(200);
    expect(
      (await sellerAgent.post('/api/auth/logout').then(() => sellerAgent.get(url))).status,
    ).toBe(401);
  });

  it(`allows at most ${MAX_PHOTOS} photos`, async () => {
    const { body } = await createDraft();
    await Listing.updateOne(
      { _id: body.listing.id },
      { photos: Array.from({ length: MAX_PHOTOS }, (_, i) => ({ filename: `p${i}.png` })) },
    );

    const res = await addPhoto(body.listing.id);

    expect(res.body.error.code).toBe('TOO_MANY_PHOTOS');
  });

  it('removes a photo and its file', async () => {
    const { body } = await createDraft();
    const added = await addPhoto(body.listing.id);
    const photo = added.body.listing.photos[0];
    const { filename } = (await Listing.findById(body.listing.id)).photos[0];

    const res = await sellerAgent.delete(`/api/listings/${body.listing.id}/photos/${photo.id}`);

    expect(res.body.listing.photos).toHaveLength(0);
    expect(fs.existsSync(uploadPath(LISTING_PHOTO_FOLDER, filename))).toBe(false);
  });
});

describe('publishing', () => {
  it('publishes several complete drafts at once', async () => {
    const first = await completeSellDraft();
    const second = await completeSellDraft();

    const res = await sellerAgent.post('/api/listings/publish').send({ ids: [first, second] });

    expect(res.status).toBe(200);
    expect(res.body.listings.map((listing) => listing.status)).toEqual(['live', 'live']);
    expect(res.body.listings[0].publishedAt).toBeDefined();
  });

  it('publishes nothing and says what is missing when a draft is incomplete', async () => {
    const complete = await completeSellDraft();
    const { body } = await createDraft('rent');

    const res = await sellerAgent
      .post('/api/listings/publish')
      .send({ ids: [complete, body.listing.id] });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('LISTING_INCOMPLETE');
    expect(res.body.error.details.listings).toEqual([
      expect.objectContaining({
        id: body.listing.id,
        missing: expect.arrayContaining(['photos', 'pricePerDayCents', 'availableFrom']),
      }),
    ]);
    expect((await Listing.findById(complete)).status).toBe('draft');
  });

  it('does not need a price for a give-away', async () => {
    const { body } = await createDraft('giveaway');
    const id = body.listing.id;
    await addPhoto(id);
    await sellerAgent
      .patch(`/api/listings/${id}`)
      .send({ title: 'Desk lamp', category: 'furniture', condition: 'used', pickupSpotId });

    const res = await sellerAgent.post('/api/listings/publish').send({ ids: [id] });

    expect(res.status).toBe(200);
  });

  it('needs the end date after the start date for rentals', async () => {
    const { body } = await createDraft('rent');

    const res = await sellerAgent.patch(`/api/listings/${body.listing.id}`).send({
      availableFrom: '2027-02-10',
      availableTo: '2027-02-01',
    });

    expect(res.body.listing.missing).toContain('availableTo');
  });
});

describe('viewing and deleting', () => {
  it('shows a draft only to its owner and a live listing to every signed-in user', async () => {
    const id = await completeSellDraft();
    const other = await loggedInAgent(await createUser({ university }));

    expect((await other.get(`/api/listings/${id}`)).status).toBe(404);

    await sellerAgent.post('/api/listings/publish').send({ ids: [id] });
    const res = await other.get(`/api/listings/${id}`);

    expect(res.status).toBe(200);
    expect(res.body.listing.owner).toMatchObject({ name: seller.name, isVerified: true });
    expect(res.body.listing.owner.email).toBeUndefined();
  });

  it('lists my drafts and live listings', async () => {
    await createDraft('sell');
    await createDraft('giveaway');

    const res = await sellerAgent.get('/api/listings/mine');

    expect(res.body.listings).toHaveLength(2);
  });

  it('deletes a draft with its photos', async () => {
    const { body } = await createDraft();
    await addPhoto(body.listing.id);
    const { filename } = (await Listing.findById(body.listing.id)).photos[0];

    await sellerAgent.delete(`/api/listings/${body.listing.id}`).expect(204);

    expect(await Listing.countDocuments()).toBe(0);
    expect(fs.existsSync(uploadPath(LISTING_PHOTO_FOLDER, filename))).toBe(false);
  });
});
