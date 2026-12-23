import { describe, it, expect, beforeAll, afterAll, afterEach, beforeEach } from 'vitest';
import { Listing } from '../src/models/Listing.js';
import { startTestDatabase, clearTestDatabase, stopTestDatabase } from './helpers/database.js';
import { createUniversity, createUser, loggedInAgent } from './helpers/fixtures.js';

const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
);

let university;
let seller;
let sellerAgent;
let buyer;
let buyerAgent;
let pickupSpotId;

beforeAll(startTestDatabase);
beforeEach(async () => {
  university = await createUniversity();
  pickupSpotId = university.campuses[0].pickupSpots[0].id;
  seller = await createUser({ university, verified: true, campusId: university.campuses[0].id });
  sellerAgent = await loggedInAgent(seller);
  buyer = await createUser({ university, verified: true, campusId: university.campuses[0].id });
  buyerAgent = await loggedInAgent(buyer);
});
afterEach(clearTestDatabase);
afterAll(stopTestDatabase);

async function publishedListing() {
  const { body } = await sellerAgent.post('/api/listings').send({ type: 'sell' });
  const id = body.listing.id;
  await sellerAgent
    .post(`/api/listings/${id}/photos`)
    .attach('photos', PNG, { filename: 'photo.png', contentType: 'image/png' });
  await sellerAgent.patch(`/api/listings/${id}`).send({
    title: 'Calculus textbook, 2nd edition',
    category: 'books',
    condition: 'good',
    priceCents: 1200,
    pickupSpotId,
  });
  await sellerAgent.post('/api/listings/publish').send({ ids: [id] });
  return id;
}

const futurePickup = () => new Date(Date.now() + 3 * 60 * 60 * 1000).toISOString();

describe('reserving a listing', () => {
  it('holds the price plus the service fee and takes the listing off sale', async () => {
    const listingId = await publishedListing();

    const res = await buyerAgent
      .post(`/api/listings/${listingId}/reservations`)
      .send({ pickupAt: futurePickup() });

    expect(res.status).toBe(201);
    expect(res.body.reservation.priceCents).toBe(1200);
    expect(res.body.reservation.feeCents).toBe(24);
    expect(res.body.reservation.totalCents).toBe(1224);
    expect(res.body.reservation.status).toBe('pending_seller');
    expect(res.body.reservation.pickupCode).toMatch(/^\d{4}$/);

    const listing = await Listing.findById(listingId);
    expect(listing.status).toBe('reserved');
  });

  it('will not let you reserve your own listing', async () => {
    const listingId = await publishedListing();

    const res = await sellerAgent
      .post(`/api/listings/${listingId}/reservations`)
      .send({ pickupAt: futurePickup() });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('OWN_LISTING');
  });

  it('rejects a pickup time in the past', async () => {
    const listingId = await publishedListing();

    const res = await buyerAgent
      .post(`/api/listings/${listingId}/reservations`)
      .send({ pickupAt: new Date(Date.now() - 1000).toISOString() });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('INVALID_PICKUP_TIME');
  });

  it('requires verification to reserve', async () => {
    const listingId = await publishedListing();
    const browser = await createUser({ university });
    const agent = await loggedInAgent(browser);

    const res = await agent
      .post(`/api/listings/${listingId}/reservations`)
      .send({ pickupAt: futurePickup() });

    expect(res.status).toBe(403);
  });
});

describe('seller confirming a reservation', () => {
  it('confirms and generates a pickup code the buyer can use', async () => {
    const listingId = await publishedListing();
    const created = await buyerAgent
      .post(`/api/listings/${listingId}/reservations`)
      .send({ pickupAt: futurePickup() });
    const id = created.body.reservation.id;

    const res = await sellerAgent.post(`/api/reservations/${id}/confirm`);

    expect(res.status).toBe(200);
    expect(res.body.reservation.status).toBe('confirmed');
  });

  it('will not let the buyer confirm their own reservation', async () => {
    const listingId = await publishedListing();
    const created = await buyerAgent
      .post(`/api/listings/${listingId}/reservations`)
      .send({ pickupAt: futurePickup() });
    const id = created.body.reservation.id;

    const res = await buyerAgent.post(`/api/reservations/${id}/confirm`);

    expect(res.status).toBe(403);
  });
});

describe('pickup', () => {
  async function confirmedReservation() {
    const listingId = await publishedListing();
    const created = await buyerAgent
      .post(`/api/listings/${listingId}/reservations`)
      .send({ pickupAt: futurePickup() });
    const id = created.body.reservation.id;
    await sellerAgent.post(`/api/reservations/${id}/confirm`);
    return { id, listingId, pickupCode: created.body.reservation.pickupCode };
  }

  it('lets the buyer confirm pickup, which marks the listing sold', async () => {
    const { id, listingId } = await confirmedReservation();

    const res = await buyerAgent.post(`/api/reservations/${id}/pickup`).send({});

    expect(res.status).toBe(200);
    expect(res.body.reservation.status).toBe('picked_up');
    const listing = await Listing.findById(listingId);
    expect(listing.status).toBe('sold');
  });

  it('lets the seller confirm pickup by entering the buyer-read code', async () => {
    const { id, pickupCode } = await confirmedReservation();

    const res = await sellerAgent.post(`/api/reservations/${id}/pickup/code`).send({
      code: pickupCode,
    });

    expect(res.status).toBe(200);
    expect(res.body.reservation.status).toBe('picked_up');
  });

  it('rejects a wrong code from the seller', async () => {
    const { id } = await confirmedReservation();

    const res = await sellerAgent.post(`/api/reservations/${id}/pickup/code`).send({
      code: '0000',
    });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('WRONG_CODE');
  });

  it('records a warning for the seller when they do not show up', async () => {
    const { id, listingId } = await confirmedReservation();

    const res = await buyerAgent.post(`/api/reservations/${id}/seller-no-show`);

    expect(res.status).toBe(200);
    expect(res.body.reservation.status).toBe('seller_no_show');
    const listing = await Listing.findById(listingId);
    expect(listing.status).toBe('live');
  });
});

describe('canceling', () => {
  it('lets the buyer cancel for free well before the pickup time', async () => {
    const listingId = await publishedListing();
    const created = await buyerAgent
      .post(`/api/listings/${listingId}/reservations`)
      .send({ pickupAt: futurePickup() });
    const id = created.body.reservation.id;

    const res = await buyerAgent.post(`/api/reservations/${id}/cancel`).send({});

    expect(res.status).toBe(200);
    expect(res.body.reservation.status).toBe('canceled');
    const listing = await Listing.findById(listingId);
    expect(listing.status).toBe('live');
  });

  it('blocks the buyer from canceling inside the 2-hour window', async () => {
    const listingId = await publishedListing();
    const soon = new Date(Date.now() + 60 * 60 * 1000).toISOString();
    const created = await buyerAgent
      .post(`/api/listings/${listingId}/reservations`)
      .send({ pickupAt: soon });
    const id = created.body.reservation.id;

    const res = await buyerAgent.post(`/api/reservations/${id}/cancel`).send({});

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('CANCEL_WINDOW_PASSED');
  });
});
