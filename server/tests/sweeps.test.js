import { spawn } from 'node:child_process';
import crypto from 'crypto';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { User } from '../src/models/User.js';
import { WorkProject } from '../src/models/WorkProject.js';
import { ServiceRequest } from '../src/models/ServiceRequest.js';
import { Document } from '../src/models/Document.js';
import { Notification } from '../src/models/Notification.js';
import { Quotation } from '../src/models/Quotation.js';
import { Payment } from '../src/models/Payment.js';
import { Deliverable } from '../src/models/Deliverable.js';
import { PasswordResetToken } from '../src/models/PasswordResetToken.js';
import { Lead } from '../src/models/Lead.js';
import { Inquiry } from '../src/models/Inquiry.js';
import { containsForbiddenKey } from '../src/utils/dto.js';
import { isNonJsonRoute, listExpressRoutes, requiresSessionAuth } from '../src/utils/listRoutes.js';
import { parsePagination } from '../src/utils/pagination.js';
import { errorHandler } from '../src/middleware/errorHandler.js';
import { shouldRefuseProductionSeed } from '../src/utils/seedAdmin.js';
import {
  applyLoginBackoff,
  delayMsForFailures,
  recordFailedLogin,
  resetLoginLockoutForTests,
} from '../src/utils/loginLockout.js';
import {
  ROLES,
  SERVICE_SLUGS,
  PA_DOMAINS,
  QUOTATION_STATUSES,
  PAYMENT_STATUSES,
  DELIVERABLE_STATUSES,
  NOTIFICATION_TYPES,
  LEAD_SERVICES,
} from '@vignak/shared';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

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
  resetLoginLockoutForTests();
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
  const res = await agent.post('/api/auth/login').send({ email, password });
  if (res.status !== 200) {
    throw new Error(`login failed for ${email}: ${res.status}`);
  }
  return agent;
}

describe('phase-4 forbidden keys', () => {
  it('omits forbidden keys from public, auth, and admin JSON', async () => {
    const admin = await createUser({ email: 'adm@test.com', role: ROLES.ADMIN });
    const student = await createUser({ email: 'stu@test.com', role: ROLES.USER });
    await createProject({ client: student, admin });

    const health = await request(app).get('/api/health');
    expect(health.status).toBe(200);
    expect(containsForbiddenKey(health.body)).toBe(false);

    const agent = await loginAgent('stu@test.com');
    const me = await agent.get('/api/auth/me');
    expect(me.status).toBe(200);
    expect(containsForbiddenKey(me.body)).toBe(false);

    const adminAgent = await loginAgent('adm@test.com');
    const stats = await adminAgent.get('/api/admin/dashboard/stats');
    expect(stats.status).toBe(200);
    expect(containsForbiddenKey(stats.body)).toBe(false);
  });
});

describe('phase-4 IDOR', () => {
  it('returns 404 when user B reads user A resources', async () => {
    const admin = await createUser({ email: 'adm-idor@test.com', role: ROLES.ADMIN });
    const a = await createUser({ email: 'owner@test.com', role: ROLES.USER });
    const b = await createUser({ email: 'other@test.com', role: ROLES.USER });
    const project = await createProject({ client: a, admin });
    const sr = await ServiceRequest.findOne({ user: a._id });
    const quote = await Quotation.create({
      serviceRequest: sr._id,
      client: a._id,
      createdBy: admin._id,
      lineItems: [{ description: 'Work', quantity: 1, unitAmount: 100, amount: 100 }],
      total: 100,
      status: QUOTATION_STATUSES.SENT,
    });
    const payment = await Payment.create({
      workProject: project._id,
      client: a._id,
      amount: 100,
      status: PAYMENT_STATUSES.PENDING,
    });
    const deliverable = await Deliverable.create({
      workProject: project._id,
      client: a._id,
      title: 'Build',
      status: DELIVERABLE_STATUSES.SUBMITTED,
    });
    const note = await Notification.create({
      user: a._id,
      type: NOTIFICATION_TYPES.NEW_MESSAGE,
      title: 'Hello',
      body: 'Private',
    });
    const doc = await Document.create({
      workProject: project._id,
      uploadedBy: admin._id,
      title: 'Spec',
      originalName: 'spec.pdf',
      storageKey: 'docs/idor.pdf',
      mimeType: 'application/pdf',
      size: 12,
      clientVisible: true,
    });
    const lead = await Lead.create({
      name: 'Owner Lead',
      email: 'owner@test.com',
      service: LEAD_SERVICES.WEBSITE,
      description: 'Need a brochure site for the company homepage.',
      user: a._id,
    });

    const other = await loginAgent('other@test.com');
    const checks = [
      ['get', `/api/auth/me/leads/${lead._id}`],
      ['get', `/api/auth/me/service-requests/${sr._id}`],
      ['get', `/api/auth/me/work-projects/${project._id}`],
      ['post', `/api/auth/me/work-projects/${project._id}/messages`],
      ['get', `/api/auth/me/quotations/${quote._id}`],
      ['post', `/api/auth/me/quotations/${quote._id}/approve`],
      ['post', `/api/auth/me/quotations/${quote._id}/reject`],
      ['get', `/api/auth/me/payments/${payment._id}`],
      ['get', `/api/auth/me/deliverables/${deliverable._id}`],
      ['post', `/api/auth/me/deliverables/${deliverable._id}/approve`],
      ['post', `/api/auth/me/deliverables/${deliverable._id}/request-changes`],
      ['patch', `/api/auth/me/notifications/${note._id}/read`],
      ['get', `/api/auth/me/documents/${doc._id}/download`],
    ];
    expect(b.email).toBe('other@test.com');
    for (const [method, p] of checks) {
      const req = other[method](p);
      const res = method === 'get' || method === 'patch'
        ? await req
        : await req.send({ body: 'Hello from the other account.', reason: 'nope' });
      expect(`${method.toUpperCase()} ${p}:${res.status}`).toMatch(/:(403|404)$/);
    }
  });
});

describe('phase-4 mass assignment', () => {
  it('ignores role on register and status/assignedTo on public lead and inquiry', async () => {
    const decoy = new mongoose.Types.ObjectId();
    const reg = await request(app).post('/api/auth/register').send({
      name: 'Mallory',
      email: 'mallory@test.com',
      password: 'StrongPassword123!',
      passwordConfirm: 'StrongPassword123!',
      role: ROLES.SUPER_ADMIN,
    });
    expect(reg.status).toBe(201);
    const user = await User.findOne({ email: 'mallory@test.com' });
    expect(user.role).toBe(ROLES.USER);

    const leadRes = await request(app).post('/api/leads').send({
      name: 'Lead',
      email: 'lead@test.com',
      service: LEAD_SERVICES.WEBSITE,
      description: 'Need a brochure site for the company homepage.',
      status: 'WON',
      assignedTo: String(decoy),
    });
    expect(leadRes.status).toBe(201);
    const lead = await Lead.findOne({ email: 'lead@test.com' });
    expect(lead.status).toBe('NEW');
    expect(lead.assignedTo).toBeFalsy();

    const inqRes = await request(app).post('/api/contact').send({
      name: 'Inq',
      email: 'inq@test.com',
      subject: 'Hello',
      message: 'Please call me about a project.',
      status: 'REPLIED',
      assignedTo: String(decoy),
    });
    expect(inqRes.status).toBe(201);
    const inquiry = await Inquiry.findOne({ email: 'inq@test.com' });
    expect(inquiry.status).toBe('NEW');
    expect(inquiry.assignedTo).toBeFalsy();
  });
});

describe('phase-4 NoSQL operators', () => {
  it('rejects $ne and $gt in query, body, and params', async () => {
    const q = await request(app).get('/api/health').query({ $ne: '1' });
    expect(q.status).toBe(400);

    const body = await request(app).post('/api/leads').send({
      name: { $gt: '' },
      email: 'nosql@test.com',
      service: LEAD_SERVICES.WEBSITE,
      description: 'operator injection attempt',
    });
    expect(body.status).toBe(400);

    const params = await request(app).get('/api/auth/me/work-projects/$ne');
    expect([400, 401]).toContain(params.status);
  });
});

describe('phase-4 pagination and body limit', () => {
  it('caps limit at 100', () => {
    expect(parsePagination({ limit: '999' }).limit).toBe(100);
    expect(parsePagination({ limit: '20' }).limit).toBe(20);
  });

  it('rejects JSON bodies over 100kb', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .set('Content-Type', 'application/json')
      .send({ name: 'Big', email: 'big@test.com', password: 'x'.repeat(110000) });
    expect(res.status).toBe(413);
  });
});

describe('phase-4 production error handler', () => {
  it('omits stack from production 500 responses', () => {
    const prev = process.env.NODE_ENV;
    process.env.NODE_ENV = 'production';
    let payload;
    const res = {
      status() {
        return this;
      },
      json(body) {
        payload = body;
        return this;
      },
    };
    errorHandler(new Error('boom-secret'), { id: 'req1', method: 'GET', originalUrl: '/api/x' }, res);
    process.env.NODE_ENV = prev;
    expect(payload.stack).toBeUndefined();
    expect(payload.message).toBe('Internal server error');
  });
});

describe('phase-4 seed guard', () => {
  it('refuses production seed without SEED_CONFIRM=true', () => {
    expect(shouldRefuseProductionSeed({ NODE_ENV: 'production' })).toBe(true);
    expect(shouldRefuseProductionSeed({ NODE_ENV: 'production', SEED_CONFIRM: 'true' })).toBe(false);
    expect(shouldRefuseProductionSeed({ NODE_ENV: 'development' })).toBe(false);
  });

  it('exits 1 when the seed script is spawned in production without confirm', async () => {
    const script = path.resolve(__dirname, '../src/utils/seedAdmin.js');
    const code = await new Promise((resolve, reject) => {
      const child = spawn(process.execPath, [script], {
        env: {
          ...process.env,
          NODE_ENV: 'production',
          SEED_CONFIRM: 'false',
          ADMIN_EMAIL: 'seed@test.com',
          ADMIN_PASSWORD: 'StrongPassword123!',
        },
        stdio: 'pipe',
      });
      child.on('error', reject);
      child.on('close', resolve);
    });
    expect(code).toBe(1);
  });
});

describe('SEC-013 progressive delay lockout', () => {
  it('increases delay after repeated failures', async () => {
    expect(delayMsForFailures(1)).toBe(0);
    expect(delayMsForFailures(3)).toBeGreaterThan(0);
    expect(delayMsForFailures(6)).toBeGreaterThan(delayMsForFailures(3));
    for (let i = 0; i < 3; i += 1) recordFailedLogin('delay@test.com');
    const started = Date.now();
    const waited = await applyLoginBackoff('delay@test.com');
    expect(waited).toBeGreaterThan(0);
    expect(Date.now() - started).toBeGreaterThanOrEqual(waited - 5);
  });

  it('returns the same 401 message for unknown and known emails', async () => {
    await createUser({ email: 'known@test.com', role: ROLES.USER });
    const unknown = await request(app).post('/api/auth/login').send({
      email: 'nobody@test.com',
      password: 'StrongPassword123!',
    });
    const known = await request(app).post('/api/auth/login').send({
      email: 'known@test.com',
      password: 'WrongPassword123!',
    });
    expect(unknown.status).toBe(401);
    expect(known.status).toBe(401);
    expect(unknown.body.message).toBe(known.body.message);
    expect(unknown.body.message).toBe('Invalid email or password');
  });
});

describe('SEC-008 token expiry and single-use', () => {
  it('rejects expired and reused reset tokens', async () => {
    const user = await createUser({ email: 'reset@test.com', role: ROLES.USER });
    const raw = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(raw).digest('hex');
    await PasswordResetToken.create({
      user: user._id,
      tokenHash,
      expiresAt: new Date(Date.now() - 1000),
    });
    const expired = await request(app).post('/api/auth/reset-password').send({
      token: raw,
      password: 'AnotherStrong123!',
    });
    expect(expired.status).toBe(400);

    const raw2 = crypto.randomBytes(32).toString('hex');
    const hash2 = crypto.createHash('sha256').update(raw2).digest('hex');
    await PasswordResetToken.create({
      user: user._id,
      tokenHash: hash2,
      expiresAt: new Date(Date.now() + 60 * 60 * 1000),
    });
    const first = await request(app).post('/api/auth/reset-password').send({
      token: raw2,
      password: 'AnotherStrong123!',
    });
    expect(first.status).toBe(200);
    const reuse = await request(app).post('/api/auth/reset-password').send({
      token: raw2,
      password: 'ThirdStrongPass1!',
    });
    expect(reuse.status).toBe(400);
  });
});

function instantiatePath(routePath) {
  return routePath
    .replace(/:provider/g, 'stripe')
    .replace(/:slug/g, 'missing-slug')
    .replace(/:id/g, 'aaaaaaaaaaaaaaaaaaaaaaaa');
}

describe('phase-4 route coverage', () => {
  it('lists every Express route in forbidden-key or IDOR/auth sweeps', async () => {
    const routes = listExpressRoutes(app);
    expect(routes.length).toBeGreaterThan(20);
    expect(routes).toEqual(expect.arrayContaining([
      'GET /api/health',
      'GET /api/auth/me',
      'GET /api/admin/me',
      'POST /api/payments/webhook/:provider',
    ]));

    const idorKeys = [
      'GET /api/auth/me/leads/:id',
      'GET /api/auth/me/service-requests/:id',
      'GET /api/auth/me/work-projects/:id',
      'POST /api/auth/me/work-projects/:id/messages',
      'GET /api/auth/me/quotations/:id',
      'POST /api/auth/me/quotations/:id/approve',
      'POST /api/auth/me/quotations/:id/reject',
      'GET /api/auth/me/payments/:id',
      'GET /api/auth/me/deliverables/:id',
      'POST /api/auth/me/deliverables/:id/approve',
      'POST /api/auth/me/deliverables/:id/request-changes',
      'PATCH /api/auth/me/notifications/:id/read',
      'GET /api/auth/me/documents/:id/download',
    ];
    const meIdRoutes = routes.filter((key) => key.includes('/api/auth/me/') && key.includes(':'));
    const missingIdor = meIdRoutes.filter((key) => !idorKeys.includes(key));
    expect(missingIdor).toEqual([]);

    const dummy = 'aaaaaaaaaaaaaaaaaaaaaaaa';
    const student = await createUser({ email: 'cov@test.com', role: ROLES.USER });
    const admin = await createUser({ email: 'cov-admin@test.com', role: ROLES.ADMIN });
    await createProject({ client: student, admin, title: 'Coverage' });
    const userAgent = await loginAgent('cov@test.com');
    const adminAgent = await loginAgent('cov-admin@test.com');

    const uncoveredForbidden = [];
    const uncoveredAuth = [];

    for (const key of routes) {
      const [method, path] = key.split(' ');
      const url = instantiatePath(path);
      const verb = method.toLowerCase();

      if (requiresSessionAuth(key)) {
        const anon = request(app)[verb](url);
        const unauth = ['post', 'patch', 'put'].includes(verb)
          ? await anon.send({})
          : await anon;
        if (![401, 403].includes(unauth.status)) {
          uncoveredAuth.push(`${key} unauth=${unauth.status}`);
        }
      }

      if (isNonJsonRoute(key)) continue;

      let sampled;
      if (requiresSessionAuth(key) && path.startsWith('/api/admin')) {
        sampled = ['post', 'patch', 'put'].includes(verb)
          ? await adminAgent[verb](url).send({})
          : await adminAgent[verb](url);
      } else if (requiresSessionAuth(key)) {
        sampled = ['post', 'patch', 'put'].includes(verb)
          ? await userAgent[verb](url).send({ message: 'hi', token: dummy, reason: 'n' })
          : await userAgent[verb](url);
      } else {
        sampled = ['post', 'patch', 'put'].includes(verb)
          ? await request(app)[verb](url).send({})
          : await request(app)[verb](url);
      }

      if (sampled.body && typeof sampled.body === 'object') {
        if (containsForbiddenKey(sampled.body)) {
          uncoveredForbidden.push(`${key} leaked forbidden key status=${sampled.status}`);
        }
      } else if (!isNonJsonRoute(key) && sampled.status >= 500) {
        uncoveredForbidden.push(`${key} server error ${sampled.status}`);
      }
    }

    expect(uncoveredAuth).toEqual([]);
    expect(uncoveredForbidden).toEqual([]);
  });
});

