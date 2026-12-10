import { jest } from '@jest/globals';
import mongoose from 'mongoose';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { ROLES } from '@vignak/shared';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_value_1234567890ab';
process.env.CLIENT_URL = 'https://cudasolutions.org';
process.env.EMAIL_PROVIDER = 'brevo';
process.env.BREVO_API_KEY = 'xkeysib-test-secret-never-logged-12345';
process.env.BREVO_FROM_EMAIL = 'verified.tester@gmail.com';
process.env.BREVO_FROM_NAME = 'CUDA Solutions';

const { loadEnv, env } = await import('../src/config/env.js');
const {
  BREVO_API_URL,
  resolveEmailProvider,
  sendViaBrevo,
  sendMail,
  setMailTransportForTests,
} = await import('../src/utils/mailer.js');
const { createApp } = await import('../src/app.js');
const { User } = await import('../src/models/User.js');
const { EmailVerificationToken } = await import('../src/models/EmailVerificationToken.js');

const app = createApp();
let mongo;
const originalFetch = globalThis.fetch;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
});

afterAll(async () => {
  globalThis.fetch = originalFetch;
  setMailTransportForTests(null);
  await mongoose.disconnect();
  if (mongo) await mongo.stop();
});

beforeEach(async () => {
  globalThis.fetch = originalFetch;
  setMailTransportForTests(null);
  const collections = await mongoose.connection.db.collections();
  for (const col of collections) {
    await col.deleteMany({});
  }
});

describe('Brevo Transactional Email REST API integration', () => {
  it('loads BREVO_FROM_EMAIL, BREVO_FROM_NAME and prefers https://cudasolutions.org in production', () => {
    const prodEnv = loadEnv({
      NODE_ENV: 'production',
      JWT_SECRET: 'prod_secret_at_least_32_characters_long',
      MONGODB_URI: 'mongodb+srv://u:p@cluster.mongodb.net/test',
      CLIENT_URL: 'https://cudasolutionstech.vercel.app,https://cudasolutions.org/',
      EMAIL_PROVIDER: 'brevo',
      BREVO_API_KEY: 'xkeysib-sample',
      BREVO_FROM_EMAIL: 'owner.verified@gmail.com',
      BREVO_FROM_NAME: 'CUDA Mailer',
    });
    expect(prodEnv.clientUrl).toBe('https://cudasolutions.org');
    expect(prodEnv.emailProvider).toBe('brevo');
    expect(prodEnv.brevoFromEmail).toBe('owner.verified@gmail.com');
    expect(prodEnv.brevoFromName).toBe('CUDA Mailer');
  });

  it('respects explicit EMAIL_PROVIDER=brevo and EMAIL_PROVIDER=smtp without cross-fallback', () => {
    expect(
      resolveEmailProvider({ emailProvider: 'brevo', brevoApiKey: 'key', smtp: { host: 'localhost' } }),
    ).toBe('brevo');
    expect(
      resolveEmailProvider({ emailProvider: 'brevo', brevoApiKey: '', smtp: { host: 'localhost' } }),
    ).toBe('none');
    expect(
      resolveEmailProvider({ emailProvider: 'smtp', brevoApiKey: 'key', smtp: { host: 'smtp.gmail.com' } }),
    ).toBe('smtp');
    expect(
      resolveEmailProvider({ emailProvider: 'smtp', brevoApiKey: 'key', smtp: { host: '' } }),
    ).toBe('none');
  });

  it('sends transactional email to Brevo v3 endpoint using native fetch with Gmail sender', async () => {
    const fetchMock = jest.fn().mockResolvedValue({
      ok: true,
      status: 201,
      json: async () => ({ messageId: '<msg-brevo-001@smtp-relay.mailin.fr>' }),
    });
    globalThis.fetch = fetchMock;

    const result = await sendViaBrevo(
      {
        to: 'recipient@example.com',
        subject: 'Test subject',
        text: 'Plain text body',
        html: '<p>HTML body</p>',
      },
      env,
    );

    expect(result).toEqual({
      queued: true,
      provider: 'brevo',
      messageId: '<msg-brevo-001@smtp-relay.mailin.fr>',
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe(BREVO_API_URL);
    expect(init.method).toBe('POST');
    expect(init.headers['api-key']).toBe(process.env.BREVO_API_KEY);
    expect(init.signal).toBeTruthy();
    const body = JSON.parse(init.body);
    expect(body.sender).toEqual({ name: 'CUDA Solutions', email: 'verified.tester@gmail.com' });
    expect(body.to).toEqual([{ email: 'recipient@example.com' }]);
    expect(body.subject).toBe('Test subject');
    expect(body.textContent).toBe('Plain text body');
    expect(body.htmlContent).toBe('<p>HTML body</p>');
  });

  it('retries cleanly on 429 rate limit and surfaces sanitized error on timeouts/failures', async () => {
    const fetchRateLimited = jest
      .fn()
      .mockResolvedValueOnce({
        ok: false,
        status: 429,
        headers: { get: (k) => (String(k).toLowerCase() === 'retry-after' ? '1' : null) },
        text: async () => JSON.stringify({ code: 'too_many_requests', message: 'Rate limit exceeded' }),
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 201,
        json: async () => ({ messageId: '<retried-ok>' }),
      });
    globalThis.fetch = fetchRateLimited;

    const recovered = await sendMail(
      { to: 'u@example.com', subject: 'Retry', text: 'Body' },
      env,
    );
    expect(recovered.queued).toBe(true);
    expect(fetchRateLimited).toHaveBeenCalledTimes(2);

    const timeoutErr = Object.assign(new Error('The operation was aborted due to timeout'), {
      name: 'TimeoutError',
    });
    const fetchTimeout = jest.fn().mockRejectedValue(timeoutErr);
    globalThis.fetch = fetchTimeout;

    await expect(
      sendMail({ to: 'u@example.com', subject: 'Timeout', text: 'Body' }, env),
    ).rejects.toThrow(/timed out/i);
    expect(fetchTimeout).toHaveBeenCalledTimes(2);
  });

  it('delivers register verify, resend verify, user reset, and admin reset via Brevo with exact links', async () => {
    const sentPayloads = [];
    globalThis.fetch = jest.fn(async (_url, init) => {
      sentPayloads.push(JSON.parse(init.body));
      return {
        ok: true,
        status: 201,
        json: async () => ({ messageId: `<id-${sentPayloads.length}>` }),
      };
    });

    // 1. Register customer -> initial verification email via Brevo
    const agent = request.agent(app);
    const reg = await agent.post('/api/auth/register').send({
      name: 'Brevo Student',
      email: 'student.brevo@example.test',
      password: 'bluemoon',
      passwordConfirm: 'bluemoon',
    });
    expect(reg.status).toBe(201);
    expect(reg.body.data.verificationEmailSent).toBe(true);
    expect(sentPayloads[0].textContent).toContain('https://cudasolutions.org/verify-email#token=');

    // 2. Resend verification immediately -> 429 cooldown; backdate token -> resends via Brevo
    const blockedResend = await agent.post('/api/auth/verify-email/request');
    expect(blockedResend.status).toBe(429);

    await EmailVerificationToken.collection.updateMany({}, { $set: { createdAt: new Date(Date.now() - 120000) } });
    const resendOk = await agent.post('/api/auth/verify-email/request');
    expect(resendOk.status).toBe(200);
    expect(sentPayloads).toHaveLength(2);
    expect(sentPayloads[1].textContent).toContain('https://cudasolutions.org/verify-email#token=');

    // 3. Customer password reset -> /reset-password#token=
    const userReset = await request(app)
      .post('/api/auth/forgot-password')
      .send({ email: 'student.brevo@example.test' });
    expect(userReset.status).toBe(200);
    expect(sentPayloads).toHaveLength(3);
    expect(sentPayloads[2].textContent).toContain('https://cudasolutions.org/reset-password#token=');

    // 4. Admin password reset -> /admin/reset-password#token= + reset succeeds with 8-char password
    await User.create({
      name: 'Super Admin',
      email: 'admin.brevo@example.test',
      passwordHash: await User.hashPassword('initialpass'),
      role: ROLES.SUPER_ADMIN,
      isActive: true,
    });
    const adminForgot = await request(app)
      .post('/api/auth/forgot-password')
      .send({ email: 'admin.brevo@example.test' });
    expect(adminForgot.status).toBe(200);
    expect(sentPayloads).toHaveLength(4);
    const adminLinkMatch = sentPayloads[3].textContent.match(
      /https:\/\/cudasolutions\.org\/admin\/reset-password#token=([a-f0-9]+)/,
    );
    expect(adminLinkMatch).toBeTruthy();

    const adminReset = await request(app)
      .post('/api/auth/reset-password')
      .send({ token: adminLinkMatch[1], password: 'newadminpass' });
    expect(adminReset.status).toBe(200);

    const adminLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin.brevo@example.test', password: 'newadminpass' });
    expect(adminLogin.status).toBe(200);
  });
});
