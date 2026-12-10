import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PERMISSIONS, SERVICE_CATALOG, WORK_PROJECT_STATUS_LABELS } from '@vignak/shared';
import * as api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import StatCard from '../../components/ui/StatCard';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import { Input, Select } from '../../components/ui/Field';
import { Loading } from '../../components/ui/Loading';
import { EmptyState, ErrorState } from '../../components/ui/States';
import styles from './AdminPages.module.css';

const SERVICE_NAME_MAP = Object.fromEntries(SERVICE_CATALOG.map((s) => [s.slug, s.title]));

function MonthlySvgChart({ data, valueKey = 'count', label, color = '#4F46E5', formatValue = (v) => String(v) }) {
  if (!data || data.length === 0) {
    return <p className={styles.sub}>No activity recorded for the selected period.</p>;
  }
  const max = Math.max(1, ...data.map((d) => Number(d[valueKey]) || 0));
  const width = 440;
  const height = 150;
  const paddingBottom = 26;
  const paddingTop = 18;
  const chartHeight = height - paddingBottom - paddingTop;
  const step = width / data.length;
  const barWidth = Math.min(36, Math.max(14, step * 0.56));

  return (
    <div className="overflow-x-auto">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full min-w-[280px]"
        role="img"
        aria-label={label}
      >
        <line x1="0" y1={height - paddingBottom} x2={width} y2={height - paddingBottom} stroke="#E2E8F0" strokeWidth="1" />
        {data.map((d, idx) => {
          const val = Number(d[valueKey]) || 0;
          const barH = Math.max(val > 0 ? 4 : 0, (val / max) * chartHeight);
          const x = idx * step + (step - barWidth) / 2;
          const y = height - paddingBottom - barH;
          return (
            <g key={d.month || idx}>
              <rect x={x} y={y} width={barWidth} height={barH} rx="3" fill={color} />
              <text x={x + barWidth / 2} y={Math.max(12, y - 4)} textAnchor="middle" fontSize="10" fill="#1E293B">
                {formatValue(val)}
              </text>
              <text x={x + barWidth / 2} y={height - 8} textAnchor="middle" fontSize="10" fill="#475569">
                {String(d.month || '').slice(2)}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export default function AdminDashboardPage() {
  const { can } = useAuth();
  const [stats, setStats] = useState(null);
  const [range, setRange] = useState('all');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback((opts = {}) => {
    const activeRange = opts.range ?? range;
    const activeFrom = opts.from ?? from;
    const activeTo = opts.to ?? to;
    setLoading(true);
    setError('');
    const params = { range: activeRange };
    if (activeRange === 'custom') {
      if (activeFrom) params.from = activeFrom;
      if (activeTo) params.to = activeTo;
    }
    api.getDashboardStats(params)
      .then((res) => setStats(res.data))
      .catch((err) => setError(err.message || 'Unable to load dashboard'))
      .finally(() => setLoading(false));
  }, [range, from, to]);

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading && !stats) return <Loading label="Loading dashboard…" />;
  if (error && !stats) return <ErrorState description={error} onRetry={() => load()} />;
  if (!stats) return null;

  const analytics = stats.analytics || {};
  const maxFunnel = Math.max(1, ...(analytics.leadConversionFunnel || []).map((s) => s.count));
  const maxProjStatus = Math.max(1, ...(analytics.projectStatusBreakdown || []).map((s) => s.count));
  const maxServiceReq = Math.max(1, ...(stats.requestsByService || []).map((s) => s.count));

  const formatCurrency = (val) => `₹${Number(val || 0).toLocaleString()}`;

  return (
    <div className={styles.stack}>
      <header className={styles.header}>
        <div>
          <h1>Operations dashboard</h1>
          <p className={styles.sub}>Live operational metrics, pending work queues, and business trends from the database.</p>
        </div>
        <Button type="button" size="sm" variant="secondary" onClick={() => load()} disabled={loading}>
          {loading ? 'Refreshing…' : 'Refresh'}
        </Button>
      </header>

      <nav className={styles.quickActions} aria-label="Quick actions">
        {can(PERMISSIONS.LEADS_READ) && (
          <Button as={Link} to="/admin/leads" size="sm">Review leads</Button>
        )}
        {can(PERMISSIONS.INQUIRIES_READ) && (
          <Button as={Link} to="/admin/inquiries" size="sm" variant="secondary">View inquiries</Button>
        )}
        {can(PERMISSIONS.SERVICE_REQUESTS_READ) && (
          <Button as={Link} to="/admin/service-requests" size="sm" variant="secondary">Manage requests</Button>
        )}
        {can(PERMISSIONS.WORK_PROJECTS_READ) && (
          <Button as={Link} to="/admin/work-projects" size="sm" variant="secondary">Client projects</Button>
        )}
        {can(PERMISSIONS.PROJECTS_WRITE) && (
          <Button as={Link} to="/admin/projects/new" size="sm" variant="secondary">Add portfolio project</Button>
        )}
        {can(PERMISSIONS.SERVICES_READ) && (
          <Button as={Link} to="/admin/service-definitions" size="sm" variant="secondary">Manage services</Button>
        )}
        {can(PERMISSIONS.USERS_READ) && (
          <Button as={Link} to="/admin/users" size="sm" variant="secondary">Manage users</Button>
        )}
      </nav>

      <div className={styles.stats}>
        <StatCard label="Registered users" value={stats.totalUsers ?? 0} hint="Active customer accounts" />
        <StatCard label="New leads" value={stats.newLeads ?? 0} hint={`${stats.totalLeads ?? 0} total leads`} />
        <StatCard label="Pending inquiries" value={stats.pendingInquiries ?? stats.inquiries ?? 0} hint="New or awaiting reply" />
        <StatCard label="Pending requests" value={stats.pendingServiceRequests ?? 0} hint={`${stats.totalRequests ?? 0} total intake`} />
        <StatCard label="Active projects" value={stats.activeProjects ?? 0} />
        <StatCard label="Completed projects" value={stats.completedProjects ?? 0} />
        <StatCard label="Overdue projects" value={stats.overdueProjects ?? 0} hint={`${stats.overdueMilestones ?? 0} overdue milestones`} />
        {stats.pendingQuotations !== null && stats.pendingQuotations !== undefined && (
          <StatCard label="Pending quotations" value={stats.pendingQuotations} hint="Draft or awaiting approval" />
        )}
        {stats.outstandingPayments && (
          <StatCard
            label="Outstanding payments"
            value={formatCurrency(stats.outstandingPayments.amount)}
            hint={`${stats.outstandingPayments.count} pending`}
          />
        )}
        {stats.confirmedRevenue && (
          <StatCard
            label="Confirmed revenue"
            value={formatCurrency(stats.confirmedRevenue.amount)}
            hint={`${stats.confirmedRevenue.count} paid records`}
          />
        )}
        <StatCard label="Published portfolio" value={stats.publishedPortfolio ?? stats.projects ?? 0} />
        {stats.activeServices !== undefined && (
          <StatCard label="Active services" value={stats.activeServices} />
        )}
      </div>

      <section className={styles.dashboardGrid}>
        <article className={styles.panel}>
          <div className={styles.panelHead}>
            <h2>Pending actions</h2>
            <Badge tone={(stats.pendingActions || []).length > 0 ? 'accent' : 'success'}>
              {(stats.pendingActions || []).length}
            </Badge>
          </div>
          {(stats.pendingActions || []).length === 0 ? (
            <EmptyState
              title="No pending actions"
              description="All inquiries, leads, service requests, milestones, and billing queues are up to date."
            />
          ) : (
            <ul className={styles.actionList}>
              {stats.pendingActions.map((item) => (
                <li key={item.key} className={styles.actionRow}>
                  <div>
                    <p className="m-0 text-sm font-medium text-ink">{item.label}</p>
                    <p className={styles.actionMeta}>{item.count} item{item.count === 1 ? '' : 's'} requiring attention</p>
                  </div>
                  <Button as={Link} to={item.to} size="sm" variant="secondary">Review</Button>
                </li>
              ))}
            </ul>
          )}
        </article>

        <article className={styles.panel}>
          <div className={styles.panelHead}>
            <h2>Recent activity</h2>
            <span className={styles.actionMeta}>Latest records across operations</span>
          </div>
          {(stats.recentActivity || []).length === 0 ? (
            <EmptyState
              title="No recent operational events"
              description="New registrations, inquiries, service requests, project updates, and payments will appear here."
            />
          ) : (
            <ul className={styles.activityList}>
              {stats.recentActivity.map((ev) => (
                <li key={ev.id} className={styles.activityRow}>
                  <div className="min-w-0 flex-1">
                    <Link to={ev.to} className="block truncate text-sm font-medium text-ink hover:text-accent hover:underline">
                      {ev.title}
                    </Link>
                    <p className={styles.actionMeta}>
                      {ev.timestamp ? new Date(ev.timestamp).toLocaleString() : '—'}
                    </p>
                  </div>
                  <Badge>{ev.status}</Badge>
                </li>
              ))}
            </ul>
          )}
        </article>
      </section>

      <section className={styles.panel} aria-label="Business analytics">
        <div className={styles.panelHead}>
          <div>
            <h2>Business analytics</h2>
            <p className={styles.sub}>Filter chart breakdowns by time window.</p>
          </div>
        </div>

        <form
          className={styles.filterRow}
          onSubmit={(e) => {
            e.preventDefault();
            load();
          }}
        >
          <Select
            label="Date range"
            value={range}
            onChange={(e) => {
              const next = e.target.value;
              setRange(next);
              if (next !== 'custom') load({ range: next });
            }}
          >
            <option value="all">All time</option>
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="month">Current month</option>
            <option value="90d">Last 90 days</option>
            <option value="custom">Custom range</option>
          </Select>
          {range === 'custom' && (
            <>
              <Input label="From" type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
              <Input label="To" type="date" value={to} onChange={(e) => setTo(e.target.value)} />
              <Button type="submit" size="sm" variant="secondary">Apply</Button>
            </>
          )}
        </form>

        <div className={styles.dashboardGrid}>
          <div className={styles.panel}>
            <div className={styles.panelHead}>
              <h3 className="m-0 text-base font-semibold">Monthly customer registrations</h3>
            </div>
            <MonthlySvgChart
              data={analytics.monthlyRegistrations}
              label="Monthly customer registrations"
              color="#4F46E5"
            />
          </div>

          {analytics.monthlyRevenue !== null && analytics.monthlyRevenue !== undefined && (
            <div className={styles.panel}>
              <div className={styles.panelHead}>
                <h3 className="m-0 text-base font-semibold">Monthly confirmed revenue (INR)</h3>
              </div>
              <MonthlySvgChart
                data={analytics.monthlyRevenue}
                valueKey="amount"
                label="Monthly confirmed revenue"
                color="#06B6D4"
                formatValue={(v) => (v >= 1000 ? `${(v / 1000).toFixed(1)}k` : String(v))}
              />
            </div>
          )}

          <div className={styles.panel}>
            <div className={styles.panelHead}>
              <h3 className="m-0 text-base font-semibold">Lead conversion funnel</h3>
            </div>
            {(analytics.leadConversionFunnel || []).every((s) => s.count === 0) ? (
              <p className={styles.sub}>No leads recorded in this period.</p>
            ) : (
              <div className={styles.bars}>
                {analytics.leadConversionFunnel.map((row) => (
                  <div key={row.stage} className={styles.barRow}>
                    <span>{row.stage}</span>
                    <div className={styles.barTrack} aria-hidden="true">
                      <div className={styles.barFill} style={{ width: `${(row.count / maxFunnel) * 100}%` }} />
                    </div>
                    <strong>{row.count}</strong>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className={styles.panel}>
            <div className={styles.panelHead}>
              <h3 className="m-0 text-base font-semibold">Project status distribution</h3>
            </div>
            {!(analytics.projectStatusBreakdown || []).length ? (
              <p className={styles.sub}>No work projects recorded in this period.</p>
            ) : (
              <div className={styles.bars}>
                {analytics.projectStatusBreakdown.map((row) => (
                  <div key={row.status} className={styles.barRow}>
                    <span>{WORK_PROJECT_STATUS_LABELS[row.status] || row.status}</span>
                    <div className={styles.barTrack} aria-hidden="true">
                      <div className={styles.barFillCyan} style={{ width: `${(row.count / maxProjStatus) * 100}%` }} />
                    </div>
                    <strong>{row.count}</strong>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className={styles.panel}>
            <div className={styles.panelHead}>
              <h3 className="m-0 text-base font-semibold">Most requested services</h3>
            </div>
            {!(stats.requestsByService || []).length ? (
              <p className={styles.sub}>No service requests recorded in this period.</p>
            ) : (
              <div className={styles.bars}>
                {stats.requestsByService.map((row) => (
                  <div key={row.serviceSlug} className={styles.barRow}>
                    <span>{SERVICE_NAME_MAP[row.serviceSlug] || row.serviceSlug}</span>
                    <div className={styles.barTrack} aria-hidden="true">
                      <div className={styles.barFill} style={{ width: `${(row.count / maxServiceReq) * 100}%` }} />
                    </div>
                    <strong>{row.count}</strong>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className={styles.panel}>
            <div className={styles.panelHead}>
              <h3 className="m-0 text-base font-semibold">Project completions by month</h3>
            </div>
            <MonthlySvgChart
              data={analytics.projectCompletionTrend}
              label="Project completion trends"
              color="#4F46E5"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
