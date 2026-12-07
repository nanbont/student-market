import { describe, it, expect, beforeAll, afterAll, afterEach, beforeEach } from 'vitest';
import { VerificationCode } from '../src/models/VerificationCode.js';
import { emailMatchesDomains, MAX_CODE_ATTEMPTS } from '../src/services/verification.service.js';
import { startTestDatabase, clearTestDatabase, stopTestDatabase } from './helpers/database.js';
import { createUniversity, createUser, loggedInAgent } from './helpers/fixtures.js';
import { captureEmails } from './helpers/emails.js';

const emails = captureEmails();
const UNI_EMAIL = 'javier.garcia@student.uniri.hr';

let university;
let user;
let agent;

beforeAll(startTestDatabase);
beforeEach(async () => {
  emails.clear();
  university = await createUniversity();
  user = await createUser({ university });
  agent = await loggedInAgent(user);
});
afterEach(clearTestDatabase);
afterAll(stopTestDatabase);

const sendCode = (universityEmail = UNI_EMAIL) =>
  agent.post('/api/verification/email').send({ universityEmail });
const confirm = (code) => agent.post('/api/verification/email/confirm').send({ code });
const codeFromLastEmail = () => emails.last().text.match(/\b(\d{6})\b/)[1];
const wrongCode = (code) => String((Number(code) + 1) % 1_000_000).padStart(6, '0');
const allowResendNow = () =>
  VerificationCode.updateMany({}, { sentAt: new Date(Date.now() - 61_000) });

describe('emailMatchesDomains', () => {
  it('accepts the domain and its subdomains only', () => {
    expect(emailMatchesDomains('a@uniri.hr', ['uniri.hr'])).toBe(true);
    expect(emailMatchesDomains('a@student.uniri.hr', ['uniri.hr'])).toBe(true);
    expect(emailMatchesDomains('a@fakeuniri.hr', ['uniri.hr'])).toBe(false);
    expect(emailMatchesDomains('a@uniri.hr.evil.com', ['uniri.hr'])).toBe(false);
  });
});

describe('email code verification', () => {
  it('sends a 6-digit code and verifies the user with it', async () => {
    const sent = await sendCode();
    expect(sent.status).toBe(202);
    expect(emails.last().to).toBe(UNI_EMAIL);

    const res = await confirm(codeFromLastEmail());

    expect(res.status).toBe(200);
    expect(res.body.user).toMatchObject({
      isVerified: true,
      verification: { status: 'verified', method: 'email', universityEmail: UNI_EMAIL },
    });
    expect(await VerificationCode.countDocuments()).toBe(0);
  });

  it('refuses an email outside the university domains', async () => {
    const res = await sendCode('javier@gmail.com');

    expect(res.status).toBe(400);
    expect(res.body.error).toMatchObject({
      code: 'EMAIL_DOMAIN_MISMATCH',
      details: { allowedDomains: ['uniri.hr'] },
    });
  });

  it('refuses a university email that verified another account', async () => {
    await createUser({
      university,
      verification: { status: 'verified', method: 'email', universityEmail: UNI_EMAIL },
    });

    const res = await sendCode();

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('UNIVERSITY_EMAIL_TAKEN');
  });

  it('enforces the resend cooldown', async () => {
    await sendCode();
    const tooSoon = await sendCode();

    expect(tooSoon.status).toBe(429);
    expect(tooSoon.body.error.code).toBe('RESEND_TOO_SOON');
    expect(tooSoon.body.error.details.retryAfterSeconds).toBeGreaterThan(0);

    await allowResendNow();
    await sendCode().expect(202);
  });

  it('counts wrong codes and blocks after too many tries', async () => {
    await sendCode();
    const code = codeFromLastEmail();

    const first = await confirm(wrongCode(code));
    expect(first.status).toBe(400);
    expect(first.body.error).toMatchObject({
      code: 'CODE_INVALID',
      details: { attemptsLeft: MAX_CODE_ATTEMPTS - 1 },
    });

    for (let i = 1; i < MAX_CODE_ATTEMPTS; i += 1) await confirm(wrongCode(code));

    const blocked = await confirm(code);
    expect(blocked.body.error.code).toBe('CODE_TOO_MANY_ATTEMPTS');
  });

  it('rejects an expired code', async () => {
    await sendCode();
    await VerificationCode.updateMany({}, { expiresAt: new Date(Date.now() - 1000) });

    const res = await confirm(codeFromLastEmail());

    expect(res.body.error.code).toBe('CODE_EXPIRED');
  });

  it('makes the old code useless after a new one is sent', async () => {
    await sendCode();
    const oldCode = codeFromLastEmail();
    await allowResendNow();
    await sendCode();
    const newCode = codeFromLastEmail();

    if (oldCode !== newCode) {
      expect((await confirm(oldCode)).body.error.code).toBe('CODE_INVALID');
    }
    await confirm(newCode).expect(200);
  });

  it('asks for a code first when none was sent', async () => {
    const res = await confirm('123456');

    expect(res.body.error.code).toBe('CODE_NOT_FOUND');
  });

  it('requires a logged-in user', async () => {
    const res = await agent.post('/api/auth/logout').then(() => sendCode());

    expect(res.status).toBe(401);
  });
});
