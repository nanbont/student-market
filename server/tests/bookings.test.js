import { describe, it, expect, beforeAll, afterAll, afterEach, beforeEach } from 'vitest';
import { startTestDatabase, clearTestDatabase, stopTestDatabase } from './helpers/database.js';
import { createUniversity, createUser, loggedInAgent } from './helpers/fixtures.js';

const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
);

let university;
let owner;
let ownerAgent;
let student;
let studentAgent;
let pickupSpotId;

beforeAll(startTestDatabase);
beforeEach(async () => {
  university = await createUniversity();
  pickupSpotId = university.campuses[0].pickupSpots[0].id;
  owner = await createUser({ university, verified: true, campusId: university.campuses[0].id });
  ownerAgent = await loggedInAgent(owner);
  student = await createUser({ university, verified: true, campusId: university.campuses[0].id });
  studentAgent = await loggedInAgent(student);
});
afterEach(clearTestDatabase);
afterAll(stopTestDatabase);

async function publishedSublet() {
  const { body } = await ownerAgent.post('/api/listings').send({ type: 'sublet' });
  const id = body.listing.id;
  await ownerAgent
    .post(`/api/listings/${id}/photos`)
    .attach('photos', PNG, { filename: 'photo.png', contentType: 'image/png' });
  await ownerAgent.patch(`/api/listings/${id}`).send({
    title: 'Sunny room near campus',
    category: 'room',
    condition: 'good',
    rentPerMonthCents: 30000,
    depositCents: 20000,
    availableFrom: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    availableTo: new Date(Date.now() + 200 * 24 * 60 * 60 * 1000).toISOString(),
    pickupSpotId,
  });
  await ownerAgent.post('/api/listings/publish').send({ ids: [id] });
  return id;
}

const inDays = (n) => new Date(Date.now() + n * 24 * 60 * 60 * 1000).toISOString();

describe('requesting a room', () => {
  it('creates a pending request with rent, fee and deposit', async () => {
    const listingId = await publishedSublet();

    const res = await studentAgent
      .post(`/api/listings/${listingId}/bookings`)
      .send({ startDate: inDays(10), endDate: inDays(40) });

    expect(res.status).toBe(201);
    expect(res.body.booking.status).toBe('pending_owner');
    expect(res.body.booking.rentCents).toBe(30000);
    expect(res.body.booking.feeCents).toBe(600);
    expect(res.body.booking.depositCents).toBe(20000);
  });

  it('blocks dates that are already accepted', async () => {
    const listingId = await publishedSublet();
    const first = await studentAgent
      .post(`/api/listings/${listingId}/bookings`)
      .send({ startDate: inDays(10), endDate: inDays(40) });
    await ownerAgent.post(`/api/bookings/${first.body.booking.id}/accept`);

    const other = await createUser({ university, verified: true });
    const otherAgent = await loggedInAgent(other);
    const res = await otherAgent
      .post(`/api/listings/${listingId}/bookings`)
      .send({ startDate: inDays(20), endDate: inDays(30) });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('DATES_UNAVAILABLE');
  });

  it('will not let you book your own room', async () => {
    const listingId = await publishedSublet();

    const res = await ownerAgent
      .post(`/api/listings/${listingId}/bookings`)
      .send({ startDate: inDays(10), endDate: inDays(40) });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('OWN_LISTING');
  });
});

describe('owner responding', () => {
  it('accepts a request', async () => {
    const listingId = await publishedSublet();
    const created = await studentAgent
      .post(`/api/listings/${listingId}/bookings`)
      .send({ startDate: inDays(10), endDate: inDays(40) });

    const res = await ownerAgent.post(`/api/bookings/${created.body.booking.id}/accept`);

    expect(res.status).toBe(200);
    expect(res.body.booking.status).toBe('accepted');
  });

  it('declines a request with a reason', async () => {
    const listingId = await publishedSublet();
    const created = await studentAgent
      .post(`/api/listings/${listingId}/bookings`)
      .send({ startDate: inDays(10), endDate: inDays(40) });

    const res = await ownerAgent
      .post(`/api/bookings/${created.body.booking.id}/decline`)
      .send({ reason: 'Already have another tenant' });

    expect(res.status).toBe(200);
    expect(res.body.booking.status).toBe('declined');
  });

  it('will not let the student accept their own request', async () => {
    const listingId = await publishedSublet();
    const created = await studentAgent
      .post(`/api/listings/${listingId}/bookings`)
      .send({ startDate: inDays(10), endDate: inDays(40) });

    const res = await studentAgent.post(`/api/bookings/${created.body.booking.id}/accept`);

    expect(res.status).toBe(403);
  });
});

describe('paying and moving out', () => {
  async function acceptedBooking() {
    const listingId = await publishedSublet();
    const created = await studentAgent
      .post(`/api/listings/${listingId}/bookings`)
      .send({ startDate: inDays(10), endDate: inDays(40) });
    const id = created.body.booking.id;
    await ownerAgent.post(`/api/bookings/${id}/accept`);
    return id;
  }

  it('lets the student pay and activates the booking', async () => {
    const id = await acceptedBooking();

    const res = await studentAgent.post(`/api/bookings/${id}/pay`);

    expect(res.status).toBe(200);
    expect(res.body.booking.status).toBe('active');
  });

  it('returns the full deposit when the move-out check is clean', async () => {
    const id = await acceptedBooking();
    await studentAgent.post(`/api/bookings/${id}/pay`);

    const res = await ownerAgent.post(`/api/bookings/${id}/move-out`).send({ ok: true });

    expect(res.status).toBe(200);
    expect(res.body.booking.status).toBe('completed');
    expect(res.body.booking.moveOut.depositKeptCents).toBe(0);
  });

  it('keeps part of the deposit when the owner reports damage', async () => {
    const id = await acceptedBooking();
    await studentAgent.post(`/api/bookings/${id}/pay`);

    const res = await ownerAgent
      .post(`/api/bookings/${id}/move-out`)
      .send({ ok: false, note: 'Broken window', depositKeptCents: 5000 });

    expect(res.status).toBe(200);
    expect(res.body.booking.moveOut.ok).toBe(false);
    expect(res.body.booking.moveOut.depositKeptCents).toBe(5000);
  });
});
