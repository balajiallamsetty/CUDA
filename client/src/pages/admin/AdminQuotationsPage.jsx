import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { QUOTATION_STATUS_VALUES } from '@vignak/shared';
import * as api from '../../services/api';
import Button from '../../components/ui/Button';
import DataTable from '../../components/ui/DataTable';
import FilterBar from '../../components/ui/FilterBar';
import Pagination from '../../components/ui/Pagination';
import Badge from '../../components/ui/Badge';
import { Select } from '../../components/ui/Field';
import { Loading } from '../../components/ui/Loading';
import { EmptyState, ErrorState } from '../../components/ui/States';
import styles from './AdminPages.module.css';

export default function AdminQuotationsPage() {
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState(null);
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback((nextPage = 1) => {
    setLoading(true);
    setError('');
    const params = { page: String(nextPage), limit: '20' };
    if (status) params.status = status;
    api.getAdminQuotations(params)
      .then((res) => {
        setRows(res.data || []);
        setMeta(res.meta || null);
      })
      .catch((err) => setError(err.message || 'Unable to load quotations'))
      .finally(() => setLoading(false));
  }, [status]);

  useEffect(() => {
    setPage(1);
    load(1);
  }, [status, load]);

  const columns = [
    {
      key: 'serviceRequest',
      label: 'Service request',
      render: (r) => r.serviceRequest?.title || '—',
    },
    {
      key: 'client',
      label: 'Client',
      render: (r) => r.client?.name || r.client?.email || '—',
    },
    {
      key: 'total',
      label: 'Total',
      render: (r) => `${r.currency || 'INR'} ${Number(r.total || 0).toLocaleString()}`,
    },
    {
      key: 'status',
      label: 'Status',
      render: (r) => (
        <Badge tone={r.status === 'APPROVED' ? 'success' : r.status === 'REJECTED' ? 'danger' : 'accent'}>
          {r.status}
        </Badge>
      ),
    },
    {
      key: 'createdAt',
      label: 'Created',
      render: (r) => (r.createdAt ? new Date(r.createdAt).toLocaleDateString() : '—'),
    },
    {
      key: 'actions',
      label: '',
      render: (r) =>
        r.serviceRequest?._id ? (
          <Button as={Link} to={`/admin/service-requests/${r.serviceRequest._id}`} size="sm" variant="secondary">
            Open request
          </Button>
        ) : null,
    },
  ];

  return (
    <div className={styles.stack}>
      <header className={styles.header}>
        <div>
          <h1>Quotations</h1>
          <p className={styles.sub}>Review client project quotes and approval status. Create new quotes inside a Service Request.</p>
        </div>
        <Button as={Link} to="/admin/service-requests" size="sm" variant="secondary">
          Service requests
        </Button>
      </header>

      <FilterBar>
        <Select label="Status" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          {QUOTATION_STATUS_VALUES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </Select>
      </FilterBar>

      {loading && <Loading label="Loading quotations…" />}
      {error && <ErrorState description={error} onRetry={() => load(page)} />}
      {!loading && !error && rows.length === 0 && (
        <EmptyState
          title="No quotations found"
          description="Open an incoming service request to prepare and send a quotation."
          action={<Button as={Link} to="/admin/service-requests" size="sm">View service requests</Button>}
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
