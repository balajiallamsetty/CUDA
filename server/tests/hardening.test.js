import crypto from 'crypto';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { User } from '../src/models/User.js';
import { WorkProject } from '../src/models/WorkProject.js';
import { ServiceRequest } from '../src/models/ServiceRequest.js';
import { Task } from '../src/models/Task.js';
import { Activity } from '../src/models/Activity.js';
import { Document } from '../src/models/Document.js';
import { containsForbiddenKey } from '../src/utils/dto.js';
import { storageService } from '../src/services/storageService.js';
import { env } from '../src/config/env.js';
import {
  ROLES,
  TASK_VISIBILITY,
  ACTIVITY_VISIBILITY,
  SERVICE_SLUGS,
  PA_DOMAINS,
} from '@vignak/shared';

let mongo;
let app;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  process.env.MONGODB_URI = mongo.getUri();
  await mongoose.connect(process.env.MONGODB_URI);
  app = createApp();
}, 180000);

afterAll(async () => {
  await mongoose.disconnect();
  if (mongo) await mongo.stop();
});

beforeEach(async () => {
  const collections = await mongoose.connection.db.collections();
  for (const collection of collections) {
    await collection.deleteMany({});
  }
});

async function createUser({ email, password = 'StrongPassword123!', role, name = 'Test' }) {
  const passwordHash = await User.hashPassword(password);
  return User.create({ name, email, passwordHash, role });
}

async function createProject({ client, admin, title = 'Capstone' }) {
  const requestDoc = await ServiceRequest.create({
    user: client._id,
    title,
    description: 'Need assistance with a delivery project for testing.',
    serviceSlug: SERVICE_SLUGS.PROJECT_ASSISTANCE,
  });
  return WorkProject.create({
    client: client._id,
    title,
    serviceSlug: SERVICE_SLUGS.PROJECT_ASSISTANCE,
    domain: PA_DOMAINS.WEB,
    assignees: [admin._id],
    serviceRequest: requestDoc._id,
  });
}

async function loginAgent(email, password = 'StrongPassword123!') {
  const agent = request.agent(app);
  await agent.post('/api/auth/login').send({ email, password });
  return agent;
}

describe('SEC-001 activity visibility (Network-tab leak)', () => {
  it('omits INTERNAL task titles from the client project JSON', async () => {
    const student = await createUser({ email: 'a@test.com', role: ROLES.USER });
    const admin = await createUser({ email: 'admin@test.com', role: ROLES.ADMIN });
    const project = await createProject({ client: student, admin });
    await Task.create({
      workProject: project._id,
      title: 'SECRET-TITLE',
      visibility: TASK_VISIBILITY.INTERNAL,
    });
    await Activity.create({
      workProject: project._id,
      type: 'TASK_UPDATED',
      message: 'Internal task updated',
      visibility: ACTIVITY_VISIBILITY.INTERNAL,
    });
    await Activity.create({
      workProject: project._id,
      type: 'PROJECT_CREATED',
      message: 'Project created from service request',
      visibility: ACTIVITY_VISIBILITY.CLIENT,
    });

    const agent = await loginAgent('a@test.com');
    const res = await agent.get(`/api/auth/me/work-projects/${project._id}`);
    expect(res.status).toBe(200);
    const serialized = JSON.stringify(res.body);
    expect(serialized).not.toContain('SECRET-TITLE');
    expect(serialized).not.toContain('Internal task updated');
    expect(containsForbiddenKey(res.body)).toBe(false);
    expect(res.body.data.activity.every((a) => a.visibility === ACTIVITY_VISIBILITY.CLIENT)).toBe(true);

    const other = await createUser({ email: 'b@test.com', role: ROLES.USER });
    const otherAgent = await loginAgent('b@test.com');
    const denied = await otherAgent.get(`/api/auth/me/work-projects/${project._id}`);
    expect(denied.status).toBe(404);
  });
});

describe('SEC-002 storageKey never in JSON', () => {
  it('strips storageKey from admin document bundle', async () => {
    const student = await createUser({ email: 'c@test.com', role: ROLES.USER });
    const admin = await createUser({ email: 'adm2@test.com', role: ROLES.ADMIN });
    const project = await createProject({ client: student, admin, title: 'Docs' });
    await Document.create({
      workProject: project._id,
      uploadedBy: admin._id,
      title: 'Spec',
      originalName: 'spec.pdf',
      storageKey: 'docs/secret-path.pdf',
      mimeType: 'application/pdf',
      size: 12,
      clientVisible: true,
    });
    const agent = await loginAgent('adm2@test.com');
    const res = await agent.get(`/api/admin/work-projects/${project._id}`);
    expect(res.status).toBe(200);
    expect(JSON.stringify(res.body)).not.toContain('storageKey');
    expect(JSON.stringify(res.body)).not.toContain('secret-path');
  });
});

describe('SEC-003 dashboard payment gating', () => {
  it('hides payment totals from CONTENT_MANAGER', async () => {
    await createUser({ email: 'cm@test.com', role: ROLES.CONTENT_MANAGER });
    const agent = await loginAgent('cm@test.com');
    const res = await agent.get('/api/admin/dashboard/stats');
    expect(res.status).toBe(200);
    expect(res.body.data.paymentsTotals).toBeNull();
  });

  it('includes payment totals for ADMIN', async () => {
    await createUser({ email: 'fin@test.com', role: ROLES.ADMIN });
    const agent = await loginAgent('fin@test.com');
    const res = await agent.get('/api/admin/dashboard/stats');
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveProperty('paymentsTotals');
  });
});

describe('SEC-004 CSRF origin', () => {
  it('rejects mutating requests with a foreign Origin', async () => {
    await createUser({ email: 'csrf@test.com', role: ROLES.USER });
    const agent = await loginAgent('csrf@test.com');
    const res = await agent
      .patch('/api/auth/me/profile')
      .set('Origin', 'https://evil.example')
      .send({ name: 'Hacked' });
    expect(res.status).toBe(403);
  });
});

describe('SEC-007 payment webhook HMAC', () => {
  it('returns 503 when provider is not configured', async () => {
    const res = await request(app)
      .post('/api/payments/webhook/stripe')
      .set('Content-Type', 'application/json')
      .send({ id: 'evt_1' });
    expect(res.status).toBe(503);
  });

  it('accepts a valid signature and ignores replays', async () => {
    const secret = 'webhook_test_secret_value_32chars!!';
    env.paymentProvider = 'stripe';
    env.paymentWebhookSecret = secret;
    const json = '{"id":"evt_replay","status":"PAID"}';
    const sig = crypto.createHmac('sha256', secret).update(json).digest('hex');
    const ok = await request(app)
      .post('/api/payments/webhook/stripe')
      .set('Content-Type', 'application/json')
      .set('x-signature', sig)
      .send(json);
    expect(ok.status).toBe(200);
    const replay = await request(app)
      .post('/api/payments/webhook/stripe')
      .set('Content-Type', 'application/json')
      .set('x-signature', sig)
      .send(json);
    expect(replay.status).toBe(200);
    expect(replay.body.data.duplicate).toBe(true);
    const tampered = await request(app)
      .post('/api/payments/webhook/stripe')
      .set('Content-Type', 'application/json')
      .set('x-signature', sig)
      .send('{"id":"evt_other"}');
    expect(tampered.status).toBe(401);
    env.paymentProvider = '';
    env.paymentWebhookSecret = '';
  });
});

describe('SEC-010 & Phase 2 email verification', () => {
  it('rejects another user confirming a token', async () => {
    const a = await createUser({ email: 'va@test.com', role: ROLES.USER });
    await createUser({ email: 'vb@test.com', role: ROLES.USER });
    const { EmailVerificationToken } = await import('../src/models/EmailVerificationToken.js');
    const raw = 'verify-token-aaaaaaaaaaaaaaaaaaaaaaaaaaaa';
    const tokenHash = crypto.createHash('sha256').update(raw).digest('hex');
    await EmailVerificationToken.create({
      user: a._id,
      tokenHash,
      expiresAt: new Date(Date.now() + 60 * 60 * 1000),
    });
    const b = await loginAgent('vb@test.com');
    const res = await b.post('/api/auth/verify-email/confirm').send({ token: raw });
    expect(res.status).toBe(400);
  });

  it('verifies email, rejects reused/expired tokens, enforces cooldown, and handles provider failure', async () => {
    const { setMailTransportForTests } = await import('../src/utils/mailer.js');
    const { EmailVerificationToken } = await import('../src/models/EmailVerificationToken.js');
    try {
      const sent = [];
      setMailTransportForTests(async (msg) => {
        sent.push(msg);
        return { queued: true, provider: 'test' };
      });

      await createUser({ email: 'verifyme@test.com', role: ROLES.USER });
      const agent = await loginAgent('verifyme@test.com');

      // Request verification email
      const req1 = await agent.post('/api/auth/verify-email/request');
      expect(req1.status).toBe(200);
      expect(req1.body.data.sent).toBe(true);
      expect(sent.length).toBe(1);
      expect(sent[0].subject).toContain('CUDA Solutions');

      const match = sent[0].text.match(/\/verify-email#token=([a-f0-9]+)/i);
      expect(match).toBeTruthy();
      const rawToken = match[1];

      // Cooldown prevents immediate second request
      const req2 = await agent.post('/api/auth/verify-email/request');
      expect(req2.status).toBe(429);

      // Invalid token rejected
      const badConfirm = await agent.post('/api/auth/verify-email/confirm').send({ token: 'invalid-token' });
      expect(badConfirm.status).toBe(400);

      // Successful verification
      const okConfirm = await agent.post('/api/auth/verify-email/confirm').send({ token: rawToken });
      expect(okConfirm.status).toBe(200);
      expect(okConfirm.body.data.user.emailVerifiedAt).toBeTruthy();

      // Reused token rejected
      const reuseConfirm = await agent.post('/api/auth/verify-email/confirm').send({ token: rawToken });
      expect(reuseConfirm.status).toBe(400);

      // Already verified account request does not resend
      const reqAfter = await agent.post('/api/auth/verify-email/request');
      expect(reqAfter.status).toBe(200);
      expect(reqAfter.body.data.alreadyVerified).toBe(true);

      // Expired token rejected
      const u2 = await createUser({ email: 'expired@test.com', role: ROLES.USER });
      const expiredRaw = 'expired-token-1234567890';
      await EmailVerificationToken.create({
        user: u2._id,
        tokenHash: crypto.createHash('sha256').update(expiredRaw).digest('hex'),
        expiresAt: new Date(Date.now() - 1000),
      });
      const u2Agent = await loginAgent('expired@test.com');
      const expRes = await u2Agent.post('/api/auth/verify-email/confirm').send({ token: expiredRaw });
      expect(expRes.status).toBe(400);

      // Email provider failure returns 502 and rolls back token
      setMailTransportForTests(async () => {
        throw new Error('SMTP connection refused');
      });
      const failReq = await u2Agent.post('/api/auth/verify-email/request');
      expect(failReq.status).toBe(502);
      const remainingTokens = await EmailVerificationToken.countDocuments({ user: u2._id, usedAt: null, expiresAt: { $gt: new Date() } });
      expect(remainingTokens).toBe(0);
    } finally {
      setMailTransportForTests(null);
    }
  });
});

describe('SEC-009 path traversal', () => {
  it('rejects storage keys that escape the upload root', () => {
    expect(() => storageService.absolutePath('..\\..\\windows\\win.ini')).toThrow();
    expect(() => storageService.absolutePath('../../etc/passwd')).toThrow();
  });
});

describe('Phase 3 8-character customer password policy', () => {
  it('rejects 7-character passwords and password mismatches', async () => {
    const tooShort = await request(app).post('/api/auth/register').send({
      name: 'Short',
      email: 'short7@test.com',
      password: 'Seven77',
      passwordConfirm: 'Seven77',
    });
    expect(tooShort.status).toBe(400);

    const mismatch = await request(app).post('/api/auth/register').send({
      name: 'Mismatch',
      email: 'mismatch@test.com',
      password: 'bluemoon',
      passwordConfirm: 'bluemoon2',
    });
    expect(mismatch.status).toBe(400);
  });

  it('allows 8-character passwords without special composition rules and longer passphrases', async () => {
    const eight = await request(app).post('/api/auth/register').send({
      name: 'Eight Char',
      email: 'eight@test.com',
      password: 'bluemoon',
      passwordConfirm: 'bluemoon',
    });
    expect(eight.status).toBe(201);

    const passphrase = await request(app).post('/api/auth/register').send({
      name: 'Passphrase User',
      email: 'phrase@test.com',
      password: 'correct horse battery staple',
      passwordConfirm: 'correct horse battery staple',
    });
    expect(passphrase.status).toBe(201);
  });

  it('rejects common compromised passwords and applies 8-char policy consistently to admin/staff accounts', async () => {
    const common = await request(app).post('/api/auth/register').send({
      name: 'Weak',
      email: 'weak@test.com',
      password: 'password',
      passwordConfirm: 'password',
    });
    expect(common.status).toBe(400);

    await createUser({ email: 'super@test.com', role: ROLES.SUPER_ADMIN });
    const superAgent = await loginAgent('super@test.com');

    const tooShortStaff = await superAgent.post('/api/admin/users').send({
      name: 'Staff Too Short',
      email: 'staff7@test.com',
      password: 'Seven77',
      role: ROLES.STAFF,
    });
    expect(tooShortStaff.status).toBe(400);

    const commonStaff = await superAgent.post('/api/admin/users').send({
      name: 'Staff Common',
      email: 'staffcommon@test.com',
      password: 'admin123',
      role: ROLES.ADMIN,
    });
    expect(commonStaff.status).toBe(400);

    const eightCharStaff = await superAgent.post('/api/admin/users').send({
      name: 'Staff Eight Char',
      email: 'staff8@test.com',
      password: 'bluemoon',
      role: ROLES.ADMIN,
    });
    expect(eightCharStaff.status).toBe(201);

    const staffLogin = await loginAgent('staff8@test.com', 'bluemoon');
    expect(staffLogin).toBeTruthy();

    const changeShort = await superAgent.post('/api/auth/change-password').send({
      currentPassword: 'StrongPassword123!',
      newPassword: 'short77',
    });
    expect(changeShort.status).toBe(400);

    const changeEight = await superAgent.post('/api/auth/change-password').send({
      currentPassword: 'StrongPassword123!',
      newPassword: 'starlight',
    });
    expect(changeEight.status).toBe(200);
  });
});

describe('env validator', () => {
  it('requires a 32+ JWT_SECRET', async () => {
    const { loadEnv } = await import('../src/config/env.js');
    expect(() => loadEnv({ ...process.env, NODE_ENV: 'development', JWT_SECRET: 'short' })).toThrow(
      /JWT_SECRET/,
    );
  });
});

describe('CORS allowlist', () => {
  it('does not reflect arbitrary origins', async () => {
    const res = await request(app)
      .get('/api/health')
      .set('Origin', 'https://attacker.example');
    expect(res.headers['access-control-allow-origin']).not.toBe('https://attacker.example');
  });
});
