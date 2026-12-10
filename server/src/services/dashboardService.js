import {
  ROLES,
  LEAD_STATUSES,
  TALK_STATUSES,
  WORK_PROJECT_STATUSES,
  MILESTONE_STATUSES,
  TASK_STATUSES,
  SERVICE_REQUEST_STATUSES,
  QUOTATION_STATUSES,
  PAYMENT_STATUSES,
  PERMISSIONS,
  roleHasPermission,
} from '@vignak/shared';
import { Lead } from '../models/Lead.js';
import { Inquiry } from '../models/Inquiry.js';
import { Project } from '../models/Project.js';
import { Talk } from '../models/Talk.js';
import { User } from '../models/User.js';
import { ServiceDefinition } from '../models/ServiceDefinition.js';
import { ServiceRequest } from '../models/ServiceRequest.js';
import { WorkProject } from '../models/WorkProject.js';
import { Milestone } from '../models/Milestone.js';
import { Task } from '../models/Task.js';
import { Quotation } from '../models/Quotation.js';
import { Payment } from '../models/Payment.js';

const FUNNEL_ORDER = [
  LEAD_STATUSES.NEW,
  LEAD_STATUSES.CONTACTED,
  LEAD_STATUSES.QUALIFIED,
  LEAD_STATUSES.PROPOSAL,
  LEAD_STATUSES.NEGOTIATION,
  LEAD_STATUSES.WON,
];

function resolveDateWindow(query = {}) {
  const now = new Date();
  const rawRange = String(query.range || 'all').trim().toLowerCase();
  const validRanges = new Set(['7d', '30d', 'month', '90d', 'custom', 'all']);
  const range = validRanges.has(rawRange) ? rawRange : 'all';

  let start = null;
  let end = null;

  if (range === '7d') {
    start = new Date(now.getTime() - 7 * 86400000);
    end = now;
  } else if (range === '30d') {
    start = new Date(now.getTime() - 30 * 86400000);
    end = now;
  } else if (range === 'month') {
    start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1, 0, 0, 0, 0));
    end = now;
  } else if (range === '90d') {
    start = new Date(now.getTime() - 90 * 86400000);
    end = now;
  } else if (range === 'custom') {
    if (query.from) {
      const parsedFrom = new Date(query.from);
      if (!Number.isNaN(parsedFrom.getTime())) start = parsedFrom;
    }
    if (query.to) {
      const parsedTo = new Date(query.to);
      if (!Number.isNaN(parsedTo.getTime())) {
        parsedTo.setUTCHours(23, 59, 59, 999);
        end = parsedTo;
      }
    }
  }

  return {
    range,
    start,
    end,
    from: start ? start.toISOString().slice(0, 10) : null,
    to: end ? end.toISOString().slice(0, 10) : null,
  };
}

function withCreatedAtRange(base, { start, end }, field = 'createdAt') {
  if (!start && !end) return { ...base };
  const rangeCond = {};
  if (start) rangeCond.$gte = start;
  if (end) rangeCond.$lte = end;
  return { ...base, [field]: rangeCond };
}

export async function getDashboardStats(user, query = {}) {
  const dateWindow = resolveDateWindow(query);
  const leadFilter = { archived: false };
  const requestFilter = { archived: false };
  const projectFilter = { archived: false };
  if (user.role === ROLES.STAFF) {
    leadFilter.assignedTo = user._id;
    requestFilter.assignedTo = user._id;
    projectFilter.assignees = user._id;
  }

  const now = new Date();
  const soon = new Date(now.getTime() + 7 * 86400000);
  const scopedProjectIds = await WorkProject.find(projectFilter).distinct('_id');

  const canLeads = roleHasPermission(user.role, PERMISSIONS.LEADS_READ);
  const canInquiries = roleHasPermission(user.role, PERMISSIONS.INQUIRIES_READ);
  const canRequests = roleHasPermission(user.role, PERMISSIONS.SERVICE_REQUESTS_READ);
  const canProjects = roleHasPermission(user.role, PERMISSIONS.WORK_PROJECTS_READ);
  const canUsers = roleHasPermission(user.role, PERMISSIONS.USERS_READ);
  const canPortfolio = roleHasPermission(user.role, PERMISSIONS.PROJECTS_READ);
  const canServices = roleHasPermission(user.role, PERMISSIONS.SERVICES_READ);
  const canQuotations = roleHasPermission(user.role, PERMISSIONS.QUOTATIONS_READ);
  const canPayments = roleHasPermission(user.role, PERMISSIONS.PAYMENTS_READ);

  const [
    totalLeads,
    newLeads,
    qualifiedLeads,
    unassignedLeads,
    projects,
    activeServices,
    upcomingTalks,
    inquiries,
    pendingInquiries,
    totalUsers,
    totalRequests,
    pendingServiceRequests,
    activeProjects,
    completedProjects,
  ] = await Promise.all([
    Lead.countDocuments(leadFilter),
    Lead.countDocuments({ ...leadFilter, status: LEAD_STATUSES.NEW }),
    Lead.countDocuments({ ...leadFilter, status: LEAD_STATUSES.QUALIFIED }),
    Lead.countDocuments({ ...leadFilter, assignedTo: null }),
    Project.countDocuments({ archived: false, published: true }),
    ServiceDefinition.countDocuments({ active: true }),
    Talk.countDocuments({
      archived: false,
      published: true,
      status: { $in: [TALK_STATUSES.UPCOMING, TALK_STATUSES.REGISTRATION_OPEN] },
    }),
    Inquiry.countDocuments({ archived: false, status: 'NEW' }),
    Inquiry.countDocuments({ archived: false, status: { $in: ['NEW', 'READ'] } }),
    User.countDocuments({ role: ROLES.USER, isActive: true }),
    ServiceRequest.countDocuments(requestFilter),
    ServiceRequest.countDocuments({
      ...requestFilter,
      status: { $in: [SERVICE_REQUEST_STATUSES.SUBMITTED, SERVICE_REQUEST_STATUSES.UNDER_REVIEW] },
    }),
    WorkProject.countDocuments({
      ...projectFilter,
      status: { $ne: WORK_PROJECT_STATUSES.COMPLETED },
    }),
    WorkProject.countDocuments({ ...projectFilter, status: WORK_PROJECT_STATUSES.COMPLETED }),
  ]);

  const scopedLeadFilter = withCreatedAtRange(leadFilter, dateWindow);
  const scopedRequestFilter = withCreatedAtRange(requestFilter, dateWindow);
  const scopedProjectFilter = withCreatedAtRange(projectFilter, dateWindow);

  const [
    statusBreakdown,
    requestsByService,
    requestsByStatus,
    projectStatusBreakdown,
    overdueMilestones,
    approachingMilestones,
    overdueProjectIds,
    overdueTasks,
    workload,
    monthlyRegistrations,
    projectCompletionTrend,
  ] = await Promise.all([
    Lead.aggregate([{ $match: scopedLeadFilter }, { $group: { _id: '$status', count: { $sum: 1 } } }]),
    ServiceRequest.aggregate([
      { $match: scopedRequestFilter },
      { $group: { _id: '$serviceSlug', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    ServiceRequest.aggregate([
      { $match: scopedRequestFilter },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    WorkProject.aggregate([
      { $match: scopedProjectFilter },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Milestone.countDocuments({
      workProject: { $in: scopedProjectIds },
      status: { $ne: MILESTONE_STATUSES.COMPLETED },
      dueDate: { $lt: now },
    }),
    Milestone.countDocuments({
      workProject: { $in: scopedProjectIds },
      status: { $ne: MILESTONE_STATUSES.COMPLETED },
      dueDate: { $gte: now, $lte: soon },
    }),
    Milestone.distinct('workProject', {
      workProject: { $in: scopedProjectIds },
      status: { $ne: MILESTONE_STATUSES.COMPLETED },
      dueDate: { $lt: now },
    }),
    Task.countDocuments({
      workProject: { $in: scopedProjectIds },
      status: { $nin: [TASK_STATUSES.COMPLETED] },
      dueDate: { $lt: now },
    }),
    WorkProject.aggregate([
      { $match: projectFilter },
      { $unwind: '$assignees' },
      { $group: { _id: '$assignees', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 20 },
    ]),
    canUsers
      ? User.aggregate([
          { $match: withCreatedAtRange({ role: ROLES.USER }, dateWindow) },
          {
            $group: {
              _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
              count: { $sum: 1 },
            },
          },
          { $sort: { _id: 1 } },
          { $limit: 12 },
        ])
      : Promise.resolve([]),
    canProjects
      ? WorkProject.aggregate([
          {
            $match: withCreatedAtRange(
              { ...projectFilter, status: WORK_PROJECT_STATUSES.COMPLETED },
              dateWindow,
              'updatedAt',
            ),
          },
          {
            $group: {
              _id: { $dateToString: { format: '%Y-%m', date: '$updatedAt' } },
              count: { $sum: 1 },
            },
          },
          { $sort: { _id: 1 } },
          { $limit: 12 },
        ])
      : Promise.resolve([]),
  ]);

  let pendingQuotations = null;
  if (canQuotations) {
    const qFilter = { status: { $in: [QUOTATION_STATUSES.DRAFT, QUOTATION_STATUSES.SENT] } };
    if (user.role === ROLES.STAFF) {
      const assignedReqIds = await ServiceRequest.find(requestFilter).distinct('_id');
      qFilter.serviceRequest = { $in: assignedReqIds };
    }
    pendingQuotations = await Quotation.countDocuments(qFilter);
  }

  let paymentsTotals = null;
  let confirmedRevenue = null;
  let outstandingPayments = null;
  let monthlyRevenue = null;

  if (canPayments) {
    const paymentFilter = user.role === ROLES.STAFF
      ? { workProject: { $in: scopedProjectIds } }
      : {};
    const totals = await Payment.aggregate([
      { $match: paymentFilter },
      { $group: { _id: '$status', count: { $sum: 1 }, amount: { $sum: '$amount' } } },
    ]);
    if (totals.length > 0) {
      paymentsTotals = totals.map((row) => ({
        status: row._id,
        count: row.count,
        amount: row.amount,
      }));
    }

    const paidRow = totals.find((t) => t._id === PAYMENT_STATUSES.PAID);
    confirmedRevenue = {
      count: paidRow?.count || 0,
      amount: paidRow?.amount || 0,
    };

    const pendingRows = totals.filter((t) =>
      [PAYMENT_STATUSES.PENDING, PAYMENT_STATUSES.PARTIALLY_PAID].includes(t._id),
    );
    outstandingPayments = {
      count: pendingRows.reduce((s, r) => s + r.count, 0),
      amount: pendingRows.reduce((s, r) => s + r.amount, 0),
    };

    const revMatch = withCreatedAtRange(
      { ...paymentFilter, status: PAYMENT_STATUSES.PAID },
      dateWindow,
    );
    const revAgg = await Payment.aggregate([
      { $match: revMatch },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          count: { $sum: 1 },
          amount: { $sum: '$amount' },
        },
      },
      { $sort: { _id: 1 } },
      { $limit: 12 },
    ]);
    monthlyRevenue = revAgg.map((row) => ({
      month: row._id,
      count: row.count,
      amount: row.amount,
    }));
  }

  const assigneeIds = workload.map((w) => w._id);
  const assignees = await User.find({ _id: { $in: assigneeIds } })
    .select('name email role')
    .lean();
  const assigneeMap = Object.fromEntries(assignees.map((a) => [String(a._id), a]));

  const statusCountMap = Object.fromEntries(statusBreakdown.map((row) => [row._id, row.count]));
  const leadConversionFunnel = FUNNEL_ORDER.map((stage) => ({
    stage,
    count: statusCountMap[stage] || 0,
  }));

  const pendingActions = [];
  if (canInquiries && pendingInquiries > 0) {
    pendingActions.push({
      key: 'unanswered_inquiries',
      label: 'Unanswered inquiries awaiting reply',
      count: pendingInquiries,
      to: '/admin/inquiries',
      severity: 'high',
    });
  }
  if (canLeads && unassignedLeads > 0) {
    pendingActions.push({
      key: 'unassigned_leads',
      label: 'Leads awaiting owner assignment',
      count: unassignedLeads,
      to: '/admin/leads',
      severity: 'medium',
    });
  }
  if (canRequests && pendingServiceRequests > 0) {
    pendingActions.push({
      key: 'unreviewed_requests',
      label: 'Service requests awaiting review',
      count: pendingServiceRequests,
      to: '/admin/service-requests',
      severity: 'high',
    });
  }
  if (canProjects && (overdueProjectIds.length > 0 || overdueMilestones > 0)) {
    pendingActions.push({
      key: 'overdue_milestones',
      label: `Overdue project milestones (${overdueProjectIds.length} projects)`,
      count: overdueMilestones,
      to: '/admin/work-projects',
      severity: 'high',
    });
  }
  if (canProjects && approachingMilestones > 0) {
    pendingActions.push({
      key: 'approaching_deadlines',
      label: 'Milestones due within 7 days',
      count: approachingMilestones,
      to: '/admin/work-projects',
      severity: 'medium',
    });
  }
  if (canQuotations && pendingQuotations > 0) {
    pendingActions.push({
      key: 'pending_quotations',
      label: 'Draft or pending client quotations',
      count: pendingQuotations,
      to: '/admin/quotations',
      severity: 'medium',
    });
  }
  if (canPayments && outstandingPayments?.count > 0) {
    pendingActions.push({
      key: 'outstanding_payments',
      label: 'Payments awaiting settlement or confirmation',
      count: outstandingPayments.count,
      to: '/admin/payments',
      severity: 'medium',
    });
  }

  // Recent authorized activity items derived from live collections
  const recentQueries = await Promise.all([
    canUsers
      ? User.find({ role: ROLES.USER }).sort({ createdAt: -1 }).limit(4).select('name role createdAt').lean()
      : Promise.resolve([]),
    canInquiries
      ? Inquiry.find({ archived: false }).sort({ createdAt: -1 }).limit(4).select('subject status createdAt').lean()
      : Promise.resolve([]),
    canLeads
      ? Lead.find(leadFilter).sort({ createdAt: -1 }).limit(4).select('name service status createdAt').lean()
      : Promise.resolve([]),
    canRequests
      ? ServiceRequest.find(requestFilter).sort({ createdAt: -1 }).limit(4).select('title status createdAt').lean()
      : Promise.resolve([]),
    canProjects
      ? WorkProject.find(projectFilter).sort({ updatedAt: -1 }).limit(4).select('title status updatedAt').lean()
      : Promise.resolve([]),
    canQuotations
      ? Quotation.find({}).sort({ updatedAt: -1 }).limit(3).select('status total currency updatedAt').lean()
      : Promise.resolve([]),
    canPayments
      ? Payment.find({ status: PAYMENT_STATUSES.PAID }).sort({ updatedAt: -1 }).limit(3).select('amount currency status updatedAt').lean()
      : Promise.resolve([]),
    canPortfolio
      ? Project.find({ archived: false, published: true }).sort({ updatedAt: -1 }).limit(3).select('title updatedAt').lean()
      : Promise.resolve([]),
  ]);

  const [rUsers, rInquiries, rLeads, rRequests, rProjects, rQuotes, rPayments, rPortfolio] = recentQueries;
  const recentActivity = [
    ...rUsers.map((u) => ({
      id: `user-${u._id}`,
      type: 'REGISTRATION',
      title: `Customer registered: ${u.name}`,
      status: u.role,
      timestamp: u.createdAt,
      to: '/admin/users',
    })),
    ...rInquiries.map((inq) => ({
      id: `inq-${inq._id}`,
      type: 'INQUIRY',
      title: `Inquiry: ${inq.subject}`,
      status: inq.status,
      timestamp: inq.createdAt,
      to: `/admin/inquiries/${inq._id}`,
    })),
    ...rLeads.map((l) => ({
      id: `lead-${l._id}`,
      type: 'LEAD',
      title: `Lead: ${l.name} (${l.service})`,
      status: l.status,
      timestamp: l.createdAt,
      to: `/admin/leads/${l._id}`,
    })),
    ...rRequests.map((sr) => ({
      id: `req-${sr._id}`,
      type: 'SERVICE_REQUEST',
      title: `Service request: ${sr.title}`,
      status: sr.status,
      timestamp: sr.createdAt,
      to: `/admin/service-requests/${sr._id}`,
    })),
    ...rProjects.map((wp) => ({
      id: `wp-${wp._id}`,
      type: 'WORK_PROJECT',
      title: `Project updated: ${wp.title}`,
      status: wp.status,
      timestamp: wp.updatedAt,
      to: `/admin/work-projects/${wp._id}`,
    })),
    ...rQuotes.map((q) => ({
      id: `quote-${q._id}`,
      type: 'QUOTATION',
      title: `Quotation (${q.currency} ${Number(q.total || 0).toLocaleString()})`,
      status: q.status,
      timestamp: q.updatedAt,
      to: '/admin/quotations',
    })),
    ...rPayments.map((p) => ({
      id: `pay-${p._id}`,
      type: 'PAYMENT',
      title: `Confirmed payment (${p.currency} ${Number(p.amount || 0).toLocaleString()})`,
      status: p.status,
      timestamp: p.updatedAt,
      to: '/admin/payments',
    })),
    ...rPortfolio.map((pf) => ({
      id: `port-${pf._id}`,
      type: 'PORTFOLIO',
      title: `Published portfolio: ${pf.title}`,
      status: 'PUBLISHED',
      timestamp: pf.updatedAt,
      to: `/admin/projects`,
    })),
  ]
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
    .slice(0, 12);

  return {
    totalLeads,
    newLeads,
    qualifiedLeads,
    unassignedLeads,
    projects,
    publishedPortfolio: projects,
    activeServices: canServices ? activeServices : undefined,
    upcomingTalks,
    inquiries,
    pendingInquiries,
    totalUsers,
    totalRequests,
    pendingServiceRequests,
    activeProjects,
    completedProjects,
    overdueProjects: overdueProjectIds.length,
    overdueMilestones,
    approachingMilestones,
    overdueTasks,
    pendingQuotations,
    confirmedRevenue,
    outstandingPayments,
    leadStatusBreakdown: statusBreakdown.map((row) => ({
      status: row._id,
      count: row.count,
    })),
    requestsByService: requestsByService.map((row) => ({
      serviceSlug: row._id,
      count: row.count,
    })),
    requestsByStatus: requestsByStatus.map((row) => ({
      status: row._id,
      count: row.count,
    })),
    workloadByAssignee: workload.map((row) => ({
      user: assigneeMap[String(row._id)] || { id: row._id },
      count: row.count,
    })),
    paymentsTotals,
    analytics: {
      dateRange: {
        range: dateWindow.range,
        from: dateWindow.from,
        to: dateWindow.to,
      },
      monthlyRegistrations: monthlyRegistrations.map((row) => ({
        month: row._id,
        count: row.count,
      })),
      monthlyRevenue,
      projectStatusBreakdown: projectStatusBreakdown.map((row) => ({
        status: row._id,
        count: row.count,
      })),
      projectCompletionTrend: projectCompletionTrend.map((row) => ({
        month: row._id,
        count: row.count,
      })),
      leadConversionFunnel,
    },
    pendingActions,
    recentActivity,
  };
}
