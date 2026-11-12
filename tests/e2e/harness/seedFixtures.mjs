import crypto from 'node:crypto';
import {
  ROLES,
  SERVICE_SLUGS,
  PA_DOMAINS,
  LEAD_SERVICES,
  PROJECT_CATEGORIES,
  TASK_VISIBILITY,
  ACTIVITY_VISIBILITY,
  MESSAGE_VISIBILITY,
  NOTIFICATION_TYPES,
  CUSTOMER_TYPES,
} from '@vignak/shared';

const INTERNAL_TASK_TITLE = 'SECRET-INTERNAL-TASK-TITLE';

function assertNotProduction() {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('E2E fixtures refuse to run when NODE_ENV=production');
  }
}

function runtimePassword() {
  return `Aa1!${crypto.randomBytes(12).toString('base64url')}`;
}

export async function seedFixtures(mongoose) {
  assertNotProduction();
  const { User } = await import('../../../server/src/models/User.js');
  const { ServiceRequest } = await import('../../../server/src/models/ServiceRequest.js');
  const { WorkProject } = await import('../../../server/src/models/WorkProject.js');
  const { Task } = await import('../../../server/src/models/Task.js');
  const { Milestone } = await import('../../../server/src/models/Milestone.js');
  const { Document } = await import('../../../server/src/models/Document.js');
  const { Activity } = await import('../../../server/src/models/Activity.js');
  const { Conversation, Message } = await import('../../../server/src/models/Conversation.js');
  const { Notification } = await import('../../../server/src/models/Notification.js');
  const { Quotation } = await import('../../../server/src/models/Quotation.js');
  const { Payment } = await import('../../../server/src/models/Payment.js');
  const { Deliverable } = await import('../../../server/src/models/Deliverable.js');
  const { Lead } = await import('../../../server/src/models/Lead.js');
  const { Inquiry } = await import('../../../server/src/models/Inquiry.js');
  const { Project } = await import('../../../server/src/models/Project.js');
  const { Talk } = await import('../../../server/src/models/Talk.js');
  const { PasswordResetToken } = await import('../../../server/src/models/PasswordResetToken.js');
  const { ensureDefaultServices } = await import('../../../server/src/models/ServiceDefinition.js');

  const passwords = {
    user: runtimePassword(),
    staff: runtimePassword(),
    admin: runtimePassword(),
    content: runtimePassword(),
  };

  async function makeUser(email, role, name, extra = {}) {
    const passwordHash = await User.hashPassword(passwords[role === ROLES.USER ? 'user' : role === ROLES.STAFF ? 'staff' : role === ROLES.ADMIN ? 'admin' : 'content']);
    return User.create({ name, email, passwordHash, role, customerType: CUSTOMER_TYPES.STUDENT, ...extra });
  }

  const user = await makeUser('user@e2e.cuda.test', ROLES.USER, "Zoë O'Brien");
  const staff = await makeUser('staff@e2e.cuda.test', ROLES.STAFF, 'Staff Reviewer');
  const admin = await makeUser('admin@e2e.cuda.test', ROLES.ADMIN, 'Admin Operator');
  const content = await makeUser('content@e2e.cuda.test', ROLES.CONTENT_MANAGER, 'Content Manager');
  const resetUser = await User.create({
    name: 'Reset Target',
    email: 'reset@e2e.cuda.test',
    passwordHash: await User.hashPassword(runtimePassword()),
    role: ROLES.USER,
    customerType: CUSTOMER_TYPES.STUDENT,
  });

  const longTitle = `${'Long title '.repeat(16)}end`.slice(0, 180);
  const unbroken = 'X'.repeat(180);

  const requestDoc = await ServiceRequest.create({
    user: user._id,
    title: longTitle,
    description: `Need help. Special chars: <>&"' and ${unbroken}`,
    serviceSlug: SERVICE_SLUGS.PROJECT_ASSISTANCE,
    domain: PA_DOMAINS.WEB,
    assignedTo: staff._id,
  });

  const project = await WorkProject.create({
    client: user._id,
    title: longTitle,
    summary: unbroken,
    serviceSlug: SERVICE_SLUGS.PROJECT_ASSISTANCE,
    domain: PA_DOMAINS.WEB,
    assignees: [staff._id, admin._id],
    serviceRequest: requestDoc._id,
  });

  await Task.create({
    workProject: project._id,
    title: 'Client visible task',
    visibility: TASK_VISIBILITY.CLIENT,
    assignee: staff._id,
  });
  await Task.create({
    workProject: project._id,
    title: INTERNAL_TASK_TITLE,
    visibility: TASK_VISIBILITY.INTERNAL,
    assignee: admin._id,
  });
  await Milestone.create({
    workProject: project._id,
    title: 'Discovery',
    order: 1,
  });
  await Document.create({
    workProject: project._id,
    uploadedBy: admin._id,
    title: 'Brief',
    originalName: 'brief.pdf',
    storageKey: 'e2e/brief.pdf',
    mimeType: 'application/pdf',
    size: 128,
    clientVisible: true,
  });
  const conversation = await Conversation.create({ workProject: project._id });
  await Message.create({
    conversation: conversation._id,
    workProject: project._id,
    sender: staff._id,
    body: 'Hello from the team.',
    visibility: MESSAGE_VISIBILITY.CLIENT,
  });
  await Message.create({
    conversation: conversation._id,
    workProject: project._id,
    sender: admin._id,
    body: 'INTERNAL-ONLY-MESSAGE',
    visibility: MESSAGE_VISIBILITY.INTERNAL,
  });
  await Activity.create({
    workProject: project._id,
    actor: admin._id,
    type: 'PROJECT_CREATED',
    message: 'Project created for the client',
    visibility: ACTIVITY_VISIBILITY.CLIENT,
  });
  await Activity.create({
    workProject: project._id,
    actor: admin._id,
    type: 'TASK_UPDATED',
    message: INTERNAL_TASK_TITLE,
    visibility: ACTIVITY_VISIBILITY.INTERNAL,
  });
  await Notification.create({
    user: user._id,
    type: NOTIFICATION_TYPES.PROJECT_CREATED,
    title: 'Your project is ready',
    body: 'Open the dashboard to review it.',
    link: `/dashboard/projects/${project._id}`,
  });
  const quotation = await Quotation.create({
    serviceRequest: requestDoc._id,
    client: user._id,
    createdBy: admin._id,
    lineItems: [{ description: 'Project assistance', quantity: 1, unitAmount: 1000, amount: 1000 }],
    subtotal: 1000,
    total: 1000,
  });
  await Payment.create({
    workProject: project._id,
    quotation: quotation._id,
    client: user._id,
    recordedBy: admin._id,
    amount: 500,
  });
  await Deliverable.create({
    workProject: project._id,
    client: user._id,
    title: 'Draft report',
    submittedBy: staff._id,
  });

  const stressLead = await Lead.create({
    name: "Zoë O'Brien & Co <qa>",
    email: 'stress.user+tag@example.test',
    service: LEAD_SERVICES.PROJECT_ASSISTANCE,
    description: unbroken,
  });
  const leads = [stressLead];
  for (let i = 0; i < 110; i += 1) {
    leads.push(await Lead.create({
      name: `Lead ${i}`,
      email: `lead${i}@example.test`,
      service: LEAD_SERVICES.OTHER,
      description: 'List stress row',
    }));
  }

  const inquiry = await Inquiry.create({
    name: 'Inquiry Person',
    email: 'inquiry@example.test',
    subject: 'Question about talks',
    message: 'Please tell me more.',
  });

  const cms = await Project.create({
    title: 'Campus portal',
    slug: 'campus-portal-demo',
    category: PROJECT_CATEGORIES.WEB,
    description: 'Published portfolio item for e2e.',
    published: true,
  });
  const talk = await Talk.create({
    title: 'Welcome session',
    slug: 'welcome-session',
    description: 'Published talk for e2e.',
    published: true,
  });

  const resetRaw = crypto.randomBytes(24).toString('hex');
  await PasswordResetToken.create({
    user: resetUser._id,
    tokenHash: crypto.createHash('sha256').update(resetRaw).digest('hex'),
    expiresAt: new Date(Date.now() + 60 * 60 * 1000),
  });

  await ensureDefaultServices();

  return {
    passwords,
    internalTaskTitle: INTERNAL_TASK_TITLE,
    users: {
      user: { email: user.email, password: passwords.user, id: user._id.toString() },
      staff: { email: staff.email, password: passwords.staff, id: staff._id.toString() },
      admin: { email: admin.email, password: passwords.admin, id: admin._id.toString() },
      content: { email: content.email, password: passwords.content, id: content._id.toString() },
    },
    ids: {
      serviceRequest: requestDoc._id.toString(),
      workProject: project._id.toString(),
      lead: stressLead._id.toString(),
      inquiry: inquiry._id.toString(),
      portfolio: cms._id.toString(),
      portfolioSlug: cms.slug,
      talk: talk._id.toString(),
      talkSlug: talk.slug,
      quotation: quotation._id.toString(),
    },
    resetToken: resetRaw,
    counts: { leads: leads.length },
    mongooseReady: mongoose.connection.readyState,
  };
}
