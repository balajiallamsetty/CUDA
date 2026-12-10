import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { WORK_PROJECT_STATUS_LABELS, WORK_PROJECT_STATUS_VALUES, PA_DOMAIN_LABELS } from '@vignak/shared';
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

export default function AdminWorkProjectsPage() {
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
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
    api.getAdminWorkProjects(params)
      .then((res) => {
        setItems(res.data || []);
        setMeta(res.meta || null);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [status]);

  useEffect(() => {
    setPage(1);
    load(1);
  }, [status, load]);

  const columns = [
    { key: 'title', label: 'Title', render: (row) => row.title },
    { key: 'client', label: 'Client', render: (row) => row.client?.name || '—' },
    { key: 'domain', label: 'Domain', render: (row) => PA_DOMAIN_LABELS[row.domain] || row.domain || '—' },
    { key: 'status', label: 'Status', render: (row) => <Badge tone={row.status === 'COMPLETED' ? 'success' : 'accent'}>{WORK_PROJECT_STATUS_LABELS[row.status] || row.status}</Badge> },
    { key: 'progress', label: 'Progress', render: (row) => `${row.progress || 0}%` },
    {
      key: 'actions',
      label: '',
      render: (row) => <Button as={Link} to={`/admin/work-projects/${row._id}`} size="sm" variant="secondary">Open</Button>,
    },
  ];

  return (
    <div className={styles.stack}>
      <header className={styles.header}>
        <div>
          <h1>Work projects</h1>
          <p className={styles.sub}>Active client delivery projects, milestones, and deliverables.</p>
        </div>
      </header>
      <FilterBar>
        <Input
          label="Search"
          placeholder="Project title"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && load(1)}
        />
        <Select label="Status" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All stages</option>
          {WORK_PROJECT_STATUS_VALUES.map((s) => (
            <option key={s} value={s}>{WORK_PROJECT_STATUS_LABELS[s] || s}</option>
          ))}
        </Select>
        <Button type="button" variant="secondary" onClick={() => { setPage(1); load(1); }}>Apply</Button>
      </FilterBar>
      {loading && <Loading label="Loading work projects…" />}
      {error && <ErrorState description={error} onRetry={() => load(page)} />}
      {!loading && !error && items.length === 0 && (
        <EmptyState title="No work projects" description="Convert an approved service request to start a client work project." />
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
