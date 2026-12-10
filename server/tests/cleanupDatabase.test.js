import os from 'node:os';
import fs from 'node:fs';
import path from 'node:path';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import {
  ROLES,
  PROJECT_CATEGORIES,
  LEAD_SERVICES,
  NOTIFICATION_TYPES,
  PAYMENT_STATUSES,
  QUOTATION_STATUSES,
} from '@vignak/shared';
import { User } from '../src/models/User.js';
import { Project } from '../src/models/Project.js';
import { ServiceDefinition } from '../src/models/ServiceDefinition.js';
import { ServiceOffering } from '../src/models/ServiceOffering.js';
import { SiteSettings } from '../src/models/SiteSettings.js';
import { Lead } from '../src/models/Lead.js';
import { Inquiry } from '../src/models/Inquiry.js';
import { ServiceRequest } from '../src/models/ServiceRequest.js';
import { WorkProject } from '../src/models/WorkProject.js';
import { Milestone } from '../src/models/Milestone.js';
import { Task } from '../src/models/Task.js';
import { Quotation } from '../src/models/Quotation.js';
import { Payment } from '../src/models/Payment.js';
import { Notification } from '../src/models/Notification.js';
import { Talk } from '../src/models/Talk.js';
import { AuditLog } from '../src/models/AuditLog.js';
import { runDatabaseCleanup } from '../src/utils/cleanupDatabase.js';

let mongo;
let backupDir;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  backupDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cuda-cleanup-test-'));
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongo) await mongo.stop();
  fs.rmSync(backupDir, { recursive: true, force: true });
});

beforeEach(async () => {
  const collections = await mongoose.connection.db.collections();
  for (const col of collections) {
    await col.deleteMany({});
  }
});

async function seedSampleDatabase() {
  const superHash = await User.hashPassword('super-admin-passphrase');
  const superAdmin = await User.create({
    name: 'CUDA Solutions Admin',
    email: 'cudasolutionstech@gmail.com',
    passwordHash: superHash,
    role: ROLES.SUPER_ADMIN,
    isActive: true,
  });

  // Extra admin that must NOT be confused with SUPER_ADMIN
  await User.create({
    name: 'Secondary Admin',
    email: 'otheradmin@example.test',
    passwordHash: await User.hashPassword('other-passphrase'),
    role: ROLES.ADMIN,
    isActive: true,
  });

  const customer = await User.create({
    name: 'Demo Student',
    email: 'student@example.test',
    passwordHash: await User.hashPassword('studentpass'),
    role: ROLES.USER,
    isActive: true,
  });

  await Project.create({
    title: 'Smart Grid Analytics',
    slug: 'smart-grid-analytics',
    category: PROJECT_CATEGORIES.WEB,
    description: 'Protected published portfolio case study',
    published: true,
  });

  await ServiceDefinition.create({
    slug: 'project-assistance',
    title: 'Student Project Assistance',
    summary: 'Protected service definition',
    active: true,
  });

  await ServiceOffering.create({
    title: 'Web Engineering',
    slug: 'web-engineering',
    summary: 'Protected service offering',
    published: true,
  });

  await SiteSettings.create({
    key: 'default',
    companyName: 'CUDA Solutions',
    publicContactEmail: 'cudasolutionstech@gmail.com',
  });

  await Lead.create({
    name: 'Lead One',
    email: 'lead@example.test',
    service: LEAD_SERVICES.PROJECT_ASSISTANCE,
    description: 'Demo lead',
  });

  await Inquiry.create({
    name: 'Inquiry One',
    email: 'inq@example.test',
    subject: 'Question',
    message: 'Demo message',
  });

  const sr = await ServiceRequest.create({
    user: customer._id,
    title: 'Demo request',
    description: 'Test project request',
  });

  const wp = await WorkProject.create({
    client: customer._id,
    title: 'Demo WorkProject',
    serviceRequest: sr._id,
  });

  await Milestone.create({ workProject: wp._id, title: 'M1', order: 1, weight: 50 });
  await Task.create({ workProject: wp._id, title: 'T1' });
  await Notification.create({
    user: customer._id,
    type: NOTIFICATION_TYPES.ANNOUNCEMENT,
    title: 'Ping',
    message: 'Test',
  });
  await Talk.create({ title: 'Demo Talk', slug: 'demo-talk', description: 'Demo talk' });
  await AuditLog.create({ action: 'TEST_EVENT', success: true });

  await Quotation.create({
    serviceRequest: sr._id,
    client: customer._id,
    createdBy: superAdmin._id,
    total: 5000,
    status: QUOTATION_STATUSES.DRAFT,
  });

  await Payment.create({
    workProject: wp._id,
    client: customer._id,
    amount: 5000,
    status: PAYMENT_STATUSES.PENDING,
  });

  return { superAdmin, superHash };
}

describe('Safe production database cleanup utility', () => {
  it('defaults to dry-run, never deletes data, and identifies protected vs operational records', async () => {
    await seedSampleDatabase();
    const logs = [];
    const report = await runDatabaseCleanup({
      log: (line) => logs.push(line),
      mongoUri: 'mongodb+srv://secretuser:secretpass@cluster0.example.net/cuda-prod?retryWrites=true',
    });

    expect(report.mode).toBe('DRY_RUN');
    expect(report.target.host).toBe('cluster0.example.net');
    expect(report.target.database).toBeTruthy();
    expect(logs.join('\n')).not.toContain('secretpass');
    expect(logs.join('\n')).not.toContain('secretuser');
    expect(logs.join('\n')).not.toContain('student@example.test');

    expect(report.protectedRecords.portfolioProjects).toBe(1);
    expect(report.protectedRecords.serviceDefinitions).toBe(1);
    expect(report.protectedRecords.serviceOfferings).toBe(1);
    expect(report.protectedRecords.siteSettings).toBe(1);
    expect(report.proposedDeletions.usersToDelete).toBe(2);
    expect(report.proposedDeletions.operational.leads).toBe(1);

    // Dry run left everything untouched
    expect(await User.countDocuments()).toBe(3);
    expect(await Lead.countDocuments()).toBe(1);
  });

  it('refuses execution without explicit confirmation token', async () => {
    await seedSampleDatabase();
    await expect(
      runDatabaseCleanup({ dryRun: false, confirm: false, backupDir, log: null }),
    ).rejects.toThrow(/confirmation/i);
    expect(await User.countDocuments()).toBe(3);
  });

  it('refuses execution if verified SUPER_ADMIN is missing', async () => {
    await User.create({
      name: 'Only Normal Admin',
      email: 'cudasolutionstech@gmail.com',
      passwordHash: await User.hashPassword('testpass'),
      role: ROLES.ADMIN,
      isActive: true,
    });
    await expect(
      runDatabaseCleanup({ dryRun: false, confirm: true, backupDir, log: null }),
    ).rejects.toThrow(/SUPER_ADMIN/i);
  });

  it('preserves paid payments unless includeFinancials is true', async () => {
    const { superAdmin } = await seedSampleDatabase();
    const customer = await User.findOne({ role: ROLES.USER });
    await Payment.create({
      client: customer._id,
      amount: 12000,
      status: PAYMENT_STATUSES.PAID,
      paidAt: new Date(),
    });

    const report = await runDatabaseCleanup({
      dryRun: false,
      confirm: true,
      includeFinancials: false,
      backupDir,
      log: null,
    });
    expect(report.proposedDeletions.financialIncludedInRun).toBe(false);
    expect(await Payment.countDocuments()).toBe(2);
    expect(await Lead.countDocuments()).toBe(0);
    expect(await User.countDocuments()).toBe(1);
    const remainingAdmin = await User.findById(superAdmin._id).select('+passwordHash');
    expect(remainingAdmin).toBeTruthy();
  });

  it('creates backup, removes all operational/demo records, preserves portfolio & services, and is idempotent', async () => {
    const { superAdmin, superHash } = await seedSampleDatabase();

    const first = await runDatabaseCleanup({
      dryRun: false,
      confirm: true,
      backupDir,
      log: null,
    });

    expect(first.backup.status).toBe('WRITTEN');
    expect(fs.existsSync(first.backup.filePath)).toBe(true);
    expect(first.postValidation.remainingUsers).toBe(1);
    expect(first.postValidation.superAdminPreserved).toBe(true);
    expect(first.postValidation.portfolioUnchanged).toBe(true);
    expect(first.postValidation.serviceDefinitionsUnchanged).toBe(true);
    expect(first.postValidation.serviceOfferingsUnchanged).toBe(true);
    expect(first.postValidation.siteSettingsUnchanged).toBe(true);

    const adminAfter = await User.findById(superAdmin._id).select('+passwordHash role');
    expect(adminAfter.passwordHash).toBe(superHash);
    expect(adminAfter.role).toBe(ROLES.SUPER_ADMIN);
    expect(await Project.countDocuments()).toBe(1);
    expect(await ServiceDefinition.countDocuments()).toBe(1);
    expect(await ServiceOffering.countDocuments()).toBe(1);
    expect(await SiteSettings.countDocuments()).toBe(1);
    expect(await WorkProject.countDocuments()).toBe(0);
    expect(await Milestone.countDocuments()).toBe(0);
    expect(await Task.countDocuments()).toBe(0);
    expect(await Lead.countDocuments()).toBe(0);

    // Second run is cleanly idempotent
    const second = await runDatabaseCleanup({
      dryRun: false,
      confirm: true,
      backupDir,
      log: null,
    });
    expect(second.deletedCounts.users).toBe(0);
    expect(second.postValidation.remainingUsers).toBe(1);
    expect(await Project.countDocuments()).toBe(1);
  });
});
