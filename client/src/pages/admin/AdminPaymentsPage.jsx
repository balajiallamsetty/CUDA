import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PAYMENT_STATUSES, PAYMENT_STATUS_VALUES, PERMISSIONS } from '@vignak/shared';
import * as api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Button from '../../components/ui/Button';
import DataTable from '../../components/ui/DataTable';
import FilterBar from '../../components/ui/FilterBar';
import Pagination from '../../components/ui/Pagination';
import Badge from '../../components/ui/Badge';
import { Input, Select } from '../../components/ui/Field';
import { Loading } from '../../components/ui/Loading';
import { EmptyState, ErrorState } from '../../components/ui/States';
import { useToast } from '../../components/ui/Toast';
import styles from './AdminPages.module.css';

export default function AdminPaymentsPage() {
  const { can } = useAuth();
  const { push } = useToast();
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState(null);
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [projects, setProjects] = useState([]);
  const [form, setForm] = useState({
    workProject: '',
    amount: '',
    currency: 'INR',
    status: PAYMENT_STATUSES.PAID,
    stage: '',
    method: 'bank_transfer',
    note: '',
  });

  const load = useCallback((nextPage = 1) => {
    setLoading(true);
    setError('');
    const params = { page: String(nextPage), limit: '20' };
    if (status) params.status = status;
    api.getAdminPayments(params)
      .then((res) => {
        setRows(res.data || []);
        setMeta(res.meta || null);
      })
      .catch((err) => setError(err.message || 'Unable to load payments'))
      .finally(() => setLoading(false));
  }, [status]);

  useEffect(() => {
    setPage(1);
    load(1);
  }, [status, load]);

  useEffect(() => {
    if (!can(PERMISSIONS.PAYMENTS_WRITE)) return;
    api.getAdminWorkProjects({ limit: '50' })
      .then((res) => setProjects(res.data || []))
      .catch(() => {});
  }, [can]);

  async function onRecordPayment(e) {
    e.preventDefault();
    if (!form.workProject) {
      push('Select a work project first.', 'error');
      return;
    }
    const amt = Number(form.amount);
    if (!Number.isFinite(amt) || amt <= 0) {
      push('Enter a valid positive amount.', 'error');
      return;
    }
    setSubmitting(true);
    try {
      await api.recordAdminPayment({
        workProject: form.workProject,
        amount: amt,
        currency: form.currency || 'INR',
        status: form.status,
        stage: form.stage,
        method: form.method || 'admin_recorded',
        note: form.note,
      });
      push('Payment recorded.', 'success');
      setForm({
        workProject: '',
        amount: '',
        currency: 'INR',
        status: PAYMENT_STATUSES.PAID,
        stage: '',
        method: 'bank_transfer',
        note: '',
      });
      load(1);
    } catch (err) {
      push(err.message || 'Unable to record payment', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  const columns = [
    {
      key: 'workProject',
      label: 'Work project',
      render: (r) => r.workProject?.title || '—',
    },
    {
      key: 'client',
      label: 'Client',
      render: (r) => r.client?.name || r.client?.email || '—',
    },
    {
      key: 'amount',
      label: 'Amount',
      render: (r) => `${r.currency || 'INR'} ${Number(r.amount || 0).toLocaleString()}`,
    },
    {
      key: 'status',
      label: 'Status',
      render: (r) => (
        <Badge tone={r.status === PAYMENT_STATUSES.PAID ? 'success' : r.status === PAYMENT_STATUSES.FAILED ? 'danger' : 'accent'}>
          {r.status}
        </Badge>
      ),
    },
    {
      key: 'method',
      label: 'Method / Stage',
      render: (r) => [r.method, r.stage].filter(Boolean).join(' · ') || '—',
    },
    {
      key: 'createdAt',
      label: 'Recorded',
      render: (r) => (r.createdAt ? new Date(r.createdAt).toLocaleDateString() : '—'),
    },
    {
      key: 'actions',
      label: '',
      render: (r) =>
        r.workProject?._id ? (
          <Button as={Link} to={`/admin/work-projects/${r.workProject._id}`} size="sm" variant="secondary">
            Project
          </Button>
        ) : null,
    },
  ];

  return (
    <div className={styles.stack}>
      <header className={styles.header}>
        <div>
          <h1>Payments</h1>
          <p className={styles.sub}>Track project payments and confirmed revenue milestones.</p>
        </div>
      </header>

      {can(PERMISSIONS.PAYMENTS_WRITE) && (
        <section className={styles.panel}>
          <h2>Record payment</h2>
          <form className={styles.stack} onSubmit={onRecordPayment}>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Select
                label="Work project"
                value={form.workProject}
                onChange={(e) => setForm((p) => ({ ...p, workProject: e.target.value }))}
                required
              >
                <option value="">Select work project…</option>
                {projects.map((wp) => (
                  <option key={wp._id} value={wp._id}>
                    {wp.title}{wp.client?.name ? ` (${wp.client.name})` : ''}
                  </option>
                ))}
              </Select>
              <Input
                label="Amount"
                type="number"
                min="1"
                step="0.01"
                value={form.amount}
                onChange={(e) => setForm((p) => ({ ...p, amount: e.target.value }))}
                required
              />
              <Select
                label="Status"
                value={form.status}
                onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
              >
                {PAYMENT_STATUS_VALUES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </Select>
              <Input
                label="Milestone / Stage"
                placeholder="e.g. Advance, Final"
                value={form.stage}
                onChange={(e) => setForm((p) => ({ ...p, stage: e.target.value }))}
              />
              <Input
                label="Method"
                placeholder="e.g. bank_transfer, upi"
                value={form.method}
                onChange={(e) => setForm((p) => ({ ...p, method: e.target.value }))}
              />
              <Input
                label="Note"
                value={form.note}
                onChange={(e) => setForm((p) => ({ ...p, note: e.target.value }))}
              />
            </div>
            <div>
              <Button type="submit" disabled={submitting}>
                {submitting ? 'Recording…' : 'Record payment'}
              </Button>
            </div>
          </form>
        </section>
      )}

      <FilterBar>
        <Select label="Status" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          {PAYMENT_STATUS_VALUES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </Select>
      </FilterBar>

      {loading && <Loading label="Loading payments…" />}
      {error && <ErrorState description={error} onRetry={() => load(page)} />}
      {!loading && !error && rows.length === 0 && (
        <EmptyState
          title="No payments recorded"
          description="Confirmed or pending payments linked to client projects appear here."
        />
      )}
      {!loading && !error && rows.length > 0 && (
        <>
          <DataTable columns={columns} rows={rows} />
          <Pagination meta={meta} onPageChange={(p) => { setPage(p); load(p); }} />
        </>
      )}
    </div>
  );
}
