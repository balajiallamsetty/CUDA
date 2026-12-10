import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { SERVICE_REQUEST_STATUS_VALUES, SERVICE_REQUEST_STATUS_LABELS, PA_DOMAIN_LABELS, SERVICE_SLUG_VALUES } from '@vignak/shared';
import * as api from '../../services/api';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import FilterBar from '../../components/ui/FilterBar';
import Pagination from '../../components/ui/Pagination';
import { Input, Select } from '../../components/ui/Field';
import { Loading } from '../../components/ui/Loading';
import { EmptyState, ErrorState } from '../../components/ui/States';
import DataTable from '../../components/ui/DataTable';
import styles from './AdminPages.module.css';

export default function AdminServiceRequestsPage() {
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [serviceSlug, setServiceSlug] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const qRef = useRef(q);
  qRef.current = q;

  const load = useCallback((nextPage = 1) => {
    setLoading(true);
    setError('');
    const params = { page: String(nextPage), limit: '20' };
    if (qRef.current.trim()) params.q = qRef.current.trim();
    if (status) params.status = status;
    if (serviceSlug) params.serviceSlug = serviceSlug;
    api.getAdminServiceRequests(params)
      .then((res) => {
        setItems(res.data || []);
        setMeta(res.meta || null);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [status, serviceSlug]);

  useEffect(() => {
    setPage(1);
    load(1);
  }, [status, serviceSlug, load]);

  const columns = [
    { key: 'title', label: 'Title', render: (row) => row.title },
    { key: 'user', label: 'Client', render: (row) => row.user?.name || '—' },
    { key: 'serviceSlug', label: 'Service', render: (row) => row.serviceSlug },
    { key: 'domain', label: 'Domain', render: (row) => PA_DOMAIN_LABELS[row.domain] || row.domain || '—' },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <Badge tone="accent">{SERVICE_REQUEST_STATUS_LABELS[row.status] || row.status}</Badge>,
    },
    {
      key: 'actions',
      label: '',
      render: (row) => <Button as={Link} to={`/admin/service-requests/${row._id}`} size="sm" variant="secondary">Open</Button>,
    },
  ];

  return (
    <div className={styles.stack}>
      <header className={styles.header}>
        <div>
          <h1>Service requests</h1>
          <p className={styles.sub}>Multi-service customer intake with filtering and pagination.</p>
        </div>
      </header>
      <FilterBar>
        <Input
          label="Search"
          placeholder="Request title"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && load(1)}
        />
        <Select label="Status" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All</option>
          {SERVICE_REQUEST_STATUS_VALUES.map((s) => (
            <option key={s} value={s}>{SERVICE_REQUEST_STATUS_LABELS[s]}</option>
          ))}
        </Select>
        <Select label="Service" value={serviceSlug} onChange={(e) => setServiceSlug(e.target.value)}>
          <option value="">All services</option>
          {SERVICE_SLUG_VALUES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </Select>
        <Button type="button" variant="secondary" onClick={() => { setPage(1); load(1); }}>Apply</Button>
      </FilterBar>
      {loading && <Loading label="Loading service requests…" />}
      {error && <ErrorState description={error} onRetry={() => load(page)} />}
      {!loading && !error && items.length === 0 && (
        <EmptyState title="No service requests" description="No requests match your current filters." />
      )}
      {!loading && !error && items.length > 0 && (
        <>
          <DataTable columns={columns} rows={items} />
          <Pagination meta={meta} onPageChange={(p) => { setPage(p); load(p); }} />
        </>
      )}
    </div>
  );
}
