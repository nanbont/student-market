import fs from 'node:fs';
import { describe, it, expect, beforeAll, afterAll, afterEach, beforeEach } from 'vitest';
import { User } from '../src/models/User.js';
import { esnCardPath } from '../src/services/esncard.service.js';
import { startTestDatabase, clearTestDatabase, stopTestDatabase } from './helpers/database.js';
import { createUniversity, createUser, loggedInAgent } from './helpers/fixtures.js';

const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
);

let university;
let student;
let studentAgent;
let adminAgent;

beforeAll(startTestDatabase);
beforeEach(async () => {
  university = await createUniversity();
  student = await createUser({ university });
  studentAgent = await loggedInAgent(student);
  adminAgent = await loggedInAgent(await createUser({ university, role: 'admin' }));
});
afterEach(clearTestDatabase);
afterAll(stopTestDatabase);

const uploadCard = (agent = studentAgent, file = PNG, contentType = 'image/png') =>
  agent
    .post('/api/verification/esncard')
    .attach('photo', file, { filename: 'card.png', contentType });

const storedImage = async () => (await User.findById(student.id)).verification.esnCardImage;

describe('ESNcard upload', () => {
  it('stores the photo and puts the user in review', async () => {
    const res = await uploadCard();

    expect(res.status).toBe(202);
    expect(res.body.user.verification).toMatchObject({ status: 'pending', method: 'esncard' });
    expect(res.body.user.verification.esnCardImage).toBeUndefined();
    expect(fs.existsSync(esnCardPath(await storedImage()))).toBe(true);
  });

  it('rejects files that are not images', async () => {
    const res = await uploadCard(studentAgent, Buffer.from('hello'), 'text/plain');

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('INVALID_FILE_TYPE');
  });

  it('requires a photo', async () => {
    const res = await studentAgent.post('/api/verification/esncard');

    expect(res.body.error.code).toBe('FILE_REQUIRED');
  });

  it('replaces the previous photo when uploading again', async () => {
    await uploadCard();
    const first = await storedImage();
    await uploadCard();

    expect(fs.existsSync(esnCardPath(first))).toBe(false);
    expect(await storedImage()).not.toBe(first);
  });
});

describe('admin review', () => {
  it('lists pending cards and serves the image to admins only', async () => {
    await uploadCard();

    const list = await adminAgent.get('/api/admin/verifications');
    expect(list.status).toBe(200);
    expect(list.body.verifications).toHaveLength(1);
    expect(list.body.verifications[0]).toMatchObject({ userId: student.id, name: student.name });

    const image = await adminAgent.get(list.body.verifications[0].imageUrl);
    expect(image.status).toBe(200);
    expect(image.headers['content-type']).toBe('image/png');

    await studentAgent.get('/api/admin/verifications').expect(403);
    await studentAgent.get(list.body.verifications[0].imageUrl).expect(403);
  });

  it('approves a card, verifies the user and deletes the photo', async () => {
    await uploadCard();
    const image = await storedImage();

    const res = await adminAgent.post(`/api/admin/verifications/${student.id}/approve`);

    expect(res.status).toBe(200);
    expect(res.body.user).toMatchObject({ isVerified: true, verification: { method: 'esncard' } });
    expect(fs.existsSync(esnCardPath(image))).toBe(false);
  });

  it('rejects a card with a reason the student can see, and lets them try again', async () => {
    await uploadCard();

    await adminAgent
      .post(`/api/admin/verifications/${student.id}/reject`)
      .send({ reason: 'The photo is blurry' })
      .expect(200);

    const me = await studentAgent.get('/api/auth/me');
    expect(me.body.user.verification).toMatchObject({
      status: 'rejected',
      rejectionReason: 'The photo is blurry',
    });

    await uploadCard().expect(202);
  });

  it('requires a reason to reject', async () => {
    await uploadCard();

    const res = await adminAgent.post(`/api/admin/verifications/${student.id}/reject`).send({});

    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('refuses to review a user who is not pending', async () => {
    const res = await adminAgent.post(`/api/admin/verifications/${student.id}/approve`);

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('NOT_PENDING');
  });
});
