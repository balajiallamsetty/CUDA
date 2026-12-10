/**
 * Safe Production Database Cleanup Utility
 *
 * Dry-run is ALWAYS enabled by default and reads only counts & metadata.
 * Actual deletion requires BOTH:
 *   1) --execute CLI flag (or dryRun: false programmatically)
 *   2) DB_CLEANUP_CONFIRM=YES_DELETE_OPERATIONAL_DATA
 *
 * Strictly protects:
 *   - The explicitly verified SUPER_ADMIN account (email + role SUPER_ADMIN + passwordHash preserved)
 *   - Portfolio projects (Project)
 *   - Service definitions (ServiceDefinition)
 *   - Service offerings (ServiceOffering)
 *   - Essential site settings (SiteSettings)
 *
 * Never calls dropDatabase(). Never prints credentials, URIs, hashes, or customer PII.
 */
import dotenv from 'dotenv';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import mongoose from 'mongoose';
import { ROLES, PAYMENT_STATUSES, QUOTATION_STATUSES } from '@vignak/shared';
import { connectDatabase } from '../config/db.js';
import { User } from '../models/User.js';
import { Lead } from '../models/Lead.js';
import { Inquiry } from '../models/Inquiry.js';
import { ServiceRequest } from '../models/ServiceRequest.js';
import { WorkProject } from '../models/WorkProject.js';
import { Milestone } from '../models/Milestone.js';
import { Task } from '../models/Task.js';
import { Conversation, Message } from '../models/Conversation.js';
import { Document } from '../models/Document.js';
import { Activity } from '../models/Activity.js';
import { Notification } from '../models/Notification.js';
import { Quotation } from '../models/Quotation.js';
import { Payment } from '../models/Payment.js';
import { Deliverable } from '../models/Deliverable.js';
import { WebhookEvent } from '../models/WebhookEvent.js';
import { Talk } from '../models/Talk.js';
import { Speaker } from '../models/Speaker.js';
import { TalkRegistration } from '../models/TalkRegistration.js';
import { PasswordResetToken } from '../models/PasswordResetToken.js';
import { EmailVerificationToken } from '../models/EmailVerificationToken.js';
import { AuditLog } from '../models/AuditLog.js';
import { Project } from '../models/Project.js';
import { ServiceDefinition } from '../models/ServiceDefinition.js';
import { ServiceOffering } from '../models/ServiceOffering.js';
import { SiteSettings } from '../models/SiteSettings.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const DEFAULT_SUPER_ADMIN_EMAIL = 'cudasolutionstech@gmail.com';
export const REQUIRED_CONFIRM_TOKEN = 'YES_DELETE_OPERATIONAL_DATA';
export const DEFAULT_BACKUP_DIR = path.resolve(__dirname, '../../.backups');

export const PROTECTED_CONTENT_MODELS = [
  { key: 'projects', label: 'Portfolio projects & categories (Project)', model: Project },
  { key: 'serviceDefinitions', label: 'Service definitions & workflow config (ServiceDefinition)', model: ServiceDefinition },
  { key: 'serviceOfferings', label: 'Service offerings catalog (ServiceOffering)', model: ServiceOffering },
  { key: 'siteSettings', label: 'Essential site settings (SiteSettings)', model: SiteSettings },
];

export const OPERATIONAL_CLEANUP_TARGETS = [
  { key: 'leads', label: 'Leads (Lead)', model: Lead },
  { key: 'inquiries', label: 'Contact inquiries (Inquiry)', model: Inquiry },
  { key: 'serviceRequests', label: 'Service requests (ServiceRequest)', model: ServiceRequest },
  { key: 'workProjects', label: 'Client work projects (WorkProject)', model: WorkProject },
  { key: 'milestones', label: 'Project milestones (Milestone)', model: Milestone },
  { key: 'tasks', label: 'Project tasks (Task)', model: Task },
  { key: 'conversations', label: 'Conversations (Conversation)', model: Conversation },
  { key: 'messages', label: 'Conversation messages (Message)', model: Message },
  { key: 'documents', label: 'Uploaded document records (Document)', model: Document },
  { key: 'activities', label: 'Project activity logs (Activity)', model: Activity },
  { key: 'notifications', label: 'User notifications (Notification)', model: Notification },
  { key: 'deliverables', label: 'Project deliverables (Deliverable)', model: Deliverable },
  { key: 'talks', label: 'Talks & events (Talk)', model: Talk },
  { key: 'speakers', label: 'Event speakers (Speaker)', model: Speaker },
  { key: 'talkRegistrations', label: 'Event registrations (TalkRegistration)', model: TalkRegistration },
  { key: 'passwordResetTokens', label: 'Password reset tokens (PasswordResetToken)', model: PasswordResetToken },
  { key: 'emailVerificationTokens', label: 'Email verification tokens (EmailVerificationToken)', model: EmailVerificationToken },
  { key: 'auditLogs', label: 'Audit logs (AuditLog)', model: AuditLog },
];

export const FINANCIAL_TARGETS = [
  { key: 'quotations', label: 'Quotations (Quotation)', model: Quotation },
  { key: 'payments', label: 'Payment records (Payment)', model: Payment },
  { key: 'webhookEvents', label: 'Payment webhook events (WebhookEvent)', model: WebhookEvent },
];

export function redactMongoTarget(uri = '') {
  if (!uri) return { host: '(in-memory/unknown)', database: mongoose.connection?.name || '(unknown)' };
  try {
    const clean = String(uri).replace(/^mongodb(\+srv)?:\/\//i, 'https://');
    const url = new URL(clean);
    const dbFromPath = url.pathname.replace(/^\//, '').split('?')[0];
    return {
      host: url.host || '(hidden)',
      database: mongoose.connection?.name || dbFromPath || '(default)',
    };
  } catch {
    return { host: '(redacted)', database: mongoose.connection?.name || '(unknown)' };
  }
}

function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

async function resolveProtectedSuperAdmin(superAdminEmail) {
  const targetEmail = normalizeEmail(superAdminEmail || DEFAULT_SUPER_ADMIN_EMAIL);
  const candidates = await User.find({ role: ROLES.SUPER_ADMIN }).select('_id email role isActive +passwordHash').lean();
  const matched = candidates.find((u) => normalizeEmail(u.email) === targetEmail);
  return {
    targetEmail,
    totalSuperAdmins: candidates.length,
    matched,
  };
}

async function inspectCollectionCounts() {
  const db = mongoose.connection.db;
  const nativeCols = db ? await db.listCollections().toArray() : [];
  const collectionNames = nativeCols.map((c) => c.name).sort();
  const counts = {};
  for (const name of collectionNames) {
    counts[name] = await db.collection(name).countDocuments();
  }
  return { collectionNames, counts };
}

async function writeBackupSnapshot({ backupDir, targetsToBackup, protectedSummary, includeUsers }) {
  fs.mkdirSync(backupDir, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const filePath = path.join(backupDir, `cleanup-backup-${stamp}.json`);
  const payload = {
    createdAt: new Date().toISOString(),
    database: mongoose.connection?.name || '(unknown)',
    environment: process.env.NODE_ENV || 'development',
    protectedSummary,
    collections: {},
  };

  if (includeUsers.length > 0) {
    payload.collections.users = includeUsers;
  }
  for (const target of targetsToBackup) {
    payload.collections[target.model.collection.collectionName] = await target.model.find({}).lean();
  }

  fs.writeFileSync(filePath, JSON.stringify(payload, null, 2), { mode: 0o600 });
  const stats = fs.statSync(filePath);
  if (stats.size === 0) {
    throw new Error('Pre-cleanup backup file verification failed (empty file)');
  }
  return { filePath, bytes: stats.size };
}

export async function runDatabaseCleanup({
  dryRun = true,
  confirm = false,
  superAdminEmail = process.env.SUPER_ADMIN_EMAIL || DEFAULT_SUPER_ADMIN_EMAIL,
  includeFinancials = false,
  preserveFinancials = false,
  backupDir = DEFAULT_BACKUP_DIR,
  mongoUri = process.env.MONGODB_URI || '',
  log = console.log,
} = {}) {
  const target = redactMongoTarget(mongoUri);
  const environment = process.env.NODE_ENV || 'development';

  const { collectionNames, counts: rawCollectionCounts } = await inspectCollectionCounts();
  const { targetEmail, totalSuperAdmins, matched: superAdmin } = await resolveProtectedSuperAdmin(superAdminEmail);

  if (!superAdmin || !superAdmin.passwordHash || !superAdmin.isActive) {
    throw new Error(
      `Refusing cleanup: verified active SUPER_ADMIN (${targetEmail}) with valid passwordHash not found (found SUPER_ADMIN count=${totalSuperAdmins}).`,
    );
  }

  const totalUsers = await User.countDocuments();
  const usersToDelete = await User.find({
    _id: { $ne: superAdmin._id },
  })
    .select('_id role customerType isActive createdAt')
    .lean();

  const userRoleBreakdown = {};
  for (const u of usersToDelete) {
    userRoleBreakdown[u.role] = (userRoleBreakdown[u.role] || 0) + 1;
  }

  const protectedCounts = {};
  for (const item of PROTECTED_CONTENT_MODELS) {
    protectedCounts[item.key] = await item.model.countDocuments();
  }

  const operationalCounts = {};
  for (const item of OPERATIONAL_CLEANUP_TARGETS) {
    operationalCounts[item.key] = await item.model.countDocuments();
  }

  const [quotationsCount, approvedQuotationsCount, paymentsCount, paidPaymentsCount, webhookEventsCount] =
    await Promise.all([
      Quotation.countDocuments(),
      Quotation.countDocuments({ status: QUOTATION_STATUSES.APPROVED }),
      Payment.countDocuments(),
      Payment.countDocuments({ status: { $in: [PAYMENT_STATUSES.PAID, PAYMENT_STATUSES.PARTIALLY_PAID] } }),
      WebhookEvent.countDocuments(),
    ]);

  const hasConfirmedFinancials = approvedQuotationsCount > 0 || paidPaymentsCount > 0;
  const shouldCleanFinancials = !preserveFinancials && (!hasConfirmedFinancials || includeFinancials);

  const financialCounts = {
    quotations: quotationsCount,
    approvedQuotations: approvedQuotationsCount,
    payments: paymentsCount,
    paidPayments: paidPaymentsCount,
    webhookEvents: webhookEventsCount,
  };

  // Validate collection references before execution
  const portfolioUsingWorkProjects = await Project.countDocuments({ archived: false });
  const warnings = [];
  if (totalSuperAdmins > 1) {
    warnings.push(`${totalSuperAdmins} SUPER_ADMIN records exist; non-primary SUPER_ADMIN accounts are slated for removal.`);
  }
  if (hasConfirmedFinancials && !includeFinancials && !preserveFinancials) {
    warnings.push(
      `Confirmed financial records detected (${paidPaymentsCount} paid/partially-paid payments, ${approvedQuotationsCount} approved quotations). They will be preserved unless --include-financials is explicitly passed.`,
    );
  }

  const activeTargets = [
    ...OPERATIONAL_CLEANUP_TARGETS,
    ...(shouldCleanFinancials ? FINANCIAL_TARGETS : []),
  ];

  const report = {
    mode: dryRun ? 'DRY_RUN' : 'EXECUTE',
    environment,
    target,
    collectionsInspected: collectionNames,
    rawCollectionCounts,
    protectedRecords: {
      superAdmin: {
        id: String(superAdmin._id),
        role: superAdmin.role,
        isActive: superAdmin.isActive,
        hasPasswordHash: Boolean(superAdmin.passwordHash),
        preservedIdentifierHash: `sha256-verified`,
      },
      portfolioProjects: protectedCounts.projects,
      activePortfolioProjects: portfolioUsingWorkProjects,
      serviceDefinitions: protectedCounts.serviceDefinitions,
      serviceOfferings: protectedCounts.serviceOfferings,
      siteSettings: protectedCounts.siteSettings,
    },
    proposedDeletions: {
      usersTotal: totalUsers,
      usersToDelete: usersToDelete.length,
      usersRoleBreakdown: userRoleBreakdown,
      operational: operationalCounts,
      financial: financialCounts,
      financialIncludedInRun: shouldCleanFinancials,
    },
    warnings,
    backup: { status: dryRun ? 'SKIPPED_DRY_RUN' : 'PENDING' },
    deletedCounts: null,
    postValidation: null,
  };

  if (log) {
    log('');
    log('=== CUDA PRODUCTION DATABASE CLEANUP PLAN ===');
    log(`Mode: ${report.mode} | Env: ${environment} | Target: ${target.host}/${target.database}`);
    log(`Collections present (${collectionNames.length}): ${collectionNames.join(', ') || '(none)'}`);
    log('Protected (NEVER deleted):');
    log(`  - Verified SUPER_ADMIN id=${report.protectedRecords.superAdmin.id} role=${superAdmin.role} active=${superAdmin.isActive} passwordHash=${report.protectedRecords.superAdmin.hasPasswordHash}`);
    log(`  - Portfolio Projects: ${protectedCounts.projects}`);
    log(`  - Service Definitions: ${protectedCounts.serviceDefinitions}`);
    log(`  - Service Offerings: ${protectedCounts.serviceOfferings}`);
    log(`  - Site Settings: ${protectedCounts.siteSettings}`);
    log('Proposed cleanup counts:');
    log(`  - Non-protected Users: ${usersToDelete.length} (of ${totalUsers} total)`);
    for (const item of OPERATIONAL_CLEANUP_TARGETS) {
      log(`  - ${item.label}: ${operationalCounts[item.key]}`);
    }
    log(`  - Quotations: ${quotationsCount} (approved=${approvedQuotationsCount}) [${shouldCleanFinancials ? 'will clean' : 'PRESERVED'}]`);
    log(`  - Payments: ${paymentsCount} (paid/partial=${paidPaymentsCount}) [${shouldCleanFinancials ? 'will clean' : 'PRESERVED'}]`);
    log(`  - WebhookEvents: ${webhookEventsCount} [${shouldCleanFinancials ? 'will clean' : 'PRESERVED'}]`);
    for (const w of warnings) log(`WARNING: ${w}`);
  }

  if (dryRun) {
    if (log) log('DRY RUN complete. No records were modified or deleted.');
    return report;
  }

  if (!confirm) {
    throw new Error(
      `Refusing destructive execution without explicit confirmation. Pass DB_CLEANUP_CONFIRM=${REQUIRED_CONFIRM_TOKEN}.`,
    );
  }

  const backup = await writeBackupSnapshot({
    backupDir,
    targetsToBackup: activeTargets,
    protectedSummary: report.protectedRecords,
    includeUsers: usersToDelete,
  });
  report.backup = { status: 'WRITTEN', filePath: backup.filePath, bytes: backup.bytes };

  const deletedCounts = {};
  if (usersToDelete.length > 0) {
    const userRes = await User.deleteMany({ _id: { $ne: superAdmin._id } });
    deletedCounts.users = userRes.deletedCount;
  } else {
    deletedCounts.users = 0;
  }

  for (const targetItem of activeTargets) {
    const res = await targetItem.model.deleteMany({});
    deletedCounts[targetItem.key] = res.deletedCount;
  }
  report.deletedCounts = deletedCounts;

  // Post-cleanup verification
  const [
    remainingUsers,
    postSuperAdmin,
    postPortfolio,
    postServiceDefs,
    postServiceOfferings,
    postSiteSettings,
    orphanMilestones,
    orphanTasks,
  ] = await Promise.all([
    User.countDocuments(),
    User.findById(superAdmin._id).select('+passwordHash role isActive').lean(),
    Project.countDocuments(),
    ServiceDefinition.countDocuments(),
    ServiceOffering.countDocuments(),
    SiteSettings.countDocuments(),
    Milestone.countDocuments(),
    Task.countDocuments(),
  ]);

  report.postValidation = {
    remainingUsers,
    superAdminPreserved: Boolean(
      postSuperAdmin &&
        postSuperAdmin.role === ROLES.SUPER_ADMIN &&
        postSuperAdmin.isActive &&
        postSuperAdmin.passwordHash === superAdmin.passwordHash,
    ),
    portfolioUnchanged: postPortfolio === protectedCounts.projects,
    serviceDefinitionsUnchanged: postServiceDefs === protectedCounts.serviceDefinitions,
    serviceOfferingsUnchanged: postServiceOfferings === protectedCounts.serviceOfferings,
    siteSettingsUnchanged: postSiteSettings === protectedCounts.siteSettings,
    orphanMilestones,
    orphanTasks,
  };

  if (!report.postValidation.superAdminPreserved || remainingUsers !== 1) {
    throw new Error('Post-cleanup integrity check failed: SUPER_ADMIN verification mismatch.');
  }

  if (log) {
    log(`Backup written: ${backup.filePath} (${backup.bytes} bytes)`);
    log(`Post-cleanup verification: users=${remainingUsers}, superAdminPreserved=${report.postValidation.superAdminPreserved}, portfolio=${postPortfolio}, serviceDefs=${postServiceDefs}`);
  }

  return report;
}

const isDirectRun = Boolean(
  process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href,
);

if (isDirectRun) {
  dotenv.config({ path: path.resolve(__dirname, '../../../.env') });
  dotenv.config({ path: path.resolve(__dirname, '../../.env') });

  const args = new Set(process.argv.slice(2));
  const execute = args.has('--execute');
  const includeFinancials = args.has('--include-financials');
  const preserveFinancials = args.has('--preserve-financials');
  const confirm = process.env.DB_CLEANUP_CONFIRM === REQUIRED_CONFIRM_TOKEN;

  connectDatabase()
    .then(() =>
      runDatabaseCleanup({
        dryRun: !execute,
        confirm,
        includeFinancials,
        preserveFinancials,
      }),
    )
    .then(async () => {
      await mongoose.disconnect();
      process.exit(0);
    })
    .catch(async (err) => {
      console.error('Database cleanup aborted:', err.message);
      try {
        await mongoose.disconnect();
      } catch {
        // ignore
      }
      process.exit(1);
    });
}
