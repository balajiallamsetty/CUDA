import mongoose from 'mongoose';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import {
  ROLES,
  LEAD_SERVICES,
  LEAD_STATUSES,
  PAYMENT_STATUSES,
  QUOTATION_STATUSES,
  MILESTONE_STATUSES,
} from '@vignak/shared';

process.env.JWT_SECRET = 'test_jwt_secret_value_1234567890ab';
process.env.CLIENT_URL = 'http://localhost:5173';

const { createApp } = await import('../src/app.js');
const app = createApp();
const { User } = await import('../src/models/User.js');
const { Lead } = await import('../src/models/Lead.js');
const { Inquiry } = await import('../src/models/Inquiry.js');
const { ServiceRequest } = await import('../src/models/ServiceRequest.js');
const { WorkProject } = await import('../src/models/WorkProject.js');
const { Milestone } = await import('../src/models/Milestone.js');
const { Quotation } = await import('../src/models/Quotation.js');
const { Payment } = await import('../src/models/Payment.js');
const { ServiceDefinition } = await import('../src/models/ServiceDefinition.js');

let mongo;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongo) await mongo.stop();
});

beforeEach(async () => {
  const collections = await mongoose.connection.db.collections();
  for (const col of collections) {
    await col.deleteMany({});
  }
});

async function createAndLogin(role, email) {
  const password = 'adminpass'; // 9 chars (verifies 8+ admin policy too)
  await User.create({
    name: `${role} User`,
    email,
    passwordHash: await User.hashPassword(password),
    role,
    isActive: true,
  });
  const agent = request.agent(app);
  const res = await agent.post('/api/auth/login').send({ email, password });
  expect(res.status).toBe(200);
  return agent;
}

describe('Admin dashboard API & analytics', () => {
  it('returns genuine zero metrics and clean empty analytics when database has no operational records', async () => {
    await ServiceDefinition.create({
      slug: 'project-assistance',
      title: 'Project Assistance',
      active: true,
    });
    const admin = await createAndLogin(ROLES.SUPER_ADMIN, 'super@test.com');

    const res = await admin.get('/api/admin/dashboard/stats?range=30d');
    expect(res.status).toBe(200);
    const d = res.body.data;
    expect(d.totalUsers).toBe(0);
    expect(d.newLeads).toBe(0);
    expect(d.pendingInquiries).toBe(0);
    expect(d.pendingServiceRequests).toBe(0);
    expect(d.activeProjects).toBe(0);
    expect(d.completedProjects).toBe(0);
    expect(d.overdueProjects).toBe(0);
    expect(d.pendingQuotations).toBe(0);
    expect(d.confirmedRevenue).toEqual({ count: 0, amount: 0 });
    expect(d.outstandingPayments).toEqual({ count: 0, amount: 0 });
    expect(d.activeServices).toBe(1);
    expect(d.pendingActions).toEqual([]);
    expect(d.recentActivity).toEqual([]);
    expect(d.analytics.dateRange.range).toBe('30d');
    expect(d.analytics.monthlyRegistrations).toEqual([]);
    expect(d.analytics.monthlyRevenue).toEqual([]);
  });

  it('aggregates confirmed revenue, pending actions, activity, and enforces financial permissions', async () => {
    const admin = await createAndLogin(ROLES.ADMIN, 'admin@test.com');
    const contentAgent = await createAndLogin(ROLES.CONTENT_MANAGER, 'content@test.com');

    const customer = await User.create({
      name: 'Alice Student',
      email: 'alice@example.test',
      passwordHash: await User.hashPassword('bluemoon'),
      role: ROLES.USER,
      isActive: true,
    });

    await Lead.create({
      name: 'Lead One',
      email: 'lead1@example.test',
      service: LEAD_SERVICES.PROJECT_ASSISTANCE,
      description: 'Need capstone project assistance.',
      status: LEAD_STATUSES.NEW,
    });
    await Inquiry.create({
      name: 'Inq One',
      email: 'inq1@example.test',
      subject: 'Need quote',
      message: 'Details',
      status: 'NEW',
    });

    const sr = await ServiceRequest.create({
      user: customer._id,
      title: 'AI Capstone',
      description: 'Need guidance',
    });

    const adminUser = await User.findOne({ email: 'admin@test.com' });
    await Quotation.create({
      serviceRequest: sr._id,
      client: customer._id,
      createdBy: adminUser._id,
      total: 8500,
      status: QUOTATION_STATUSES.SENT,
    });

    const wp = await WorkProject.create({
      client: customer._id,
      title: 'AI Capstone Build',
      serviceRequest: sr._id,
    });

    await Milestone.create({
      workProject: wp._id,
      title: 'Overdue Milestone',
      order: 1,
      weight: 50,
      status: MILESTONE_STATUSES.PENDING,
      dueDate: new Date(Date.now() - 86400000),
    });

    await Payment.create({
      workProject: wp._id,
      client: customer._id,
      amount: 5000,
      status: PAYMENT_STATUSES.PAID,
      paidAt: new Date(),
    });
    await Payment.create({
      workProject: wp._id,
      client: customer._id,
      amount: 3500,
      status: PAYMENT_STATUSES.PENDING,
    });

    const adminRes = await admin.get('/api/admin/dashboard/stats?range=7d');
    expect(adminRes.status).toBe(200);
    const ad = adminRes.body.data;
    expect(ad.totalUsers).toBe(1);
    expect(ad.newLeads).toBe(1);
    expect(ad.pendingInquiries).toBe(1);
    expect(ad.pendingServiceRequests).toBe(1);
    expect(ad.overdueProjects).toBe(1);
    expect(ad.pendingQuotations).toBe(1);
    expect(ad.confirmedRevenue).toEqual({ count: 1, amount: 5000 });
    expect(ad.outstandingPayments).toEqual({ count: 1, amount: 3500 });
    expect(ad.analytics.monthlyRevenue.length).toBe(1);
    expect(ad.pendingActions.length).toBeGreaterThanOrEqual(4);
    expect(ad.recentActivity.length).toBeGreaterThanOrEqual(4);

    // CONTENT_MANAGER does NOT have PAYMENTS_READ or QUOTATIONS_READ
    const contentRes = await contentAgent.get('/api/admin/dashboard/stats');
    expect(contentRes.status).toBe(200);
    expect(contentRes.body.data.confirmedRevenue).toBeNull();
    expect(contentRes.body.data.outstandingPayments).toBeNull();
    expect(contentRes.body.data.analytics.monthlyRevenue).toBeNull();
    expect(contentRes.body.data.pendingQuotations).toBeNull();
  });
});
