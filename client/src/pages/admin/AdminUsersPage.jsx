import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ROLE_VALUES,
  ROLES,
  CUSTOMER_TYPE_VALUES,
  CUSTOMER_TYPE_LABELS,
  ADMIN_MIN_PASSWORD_LENGTH,
  ROLE_PERMISSIONS,
} from '@vignak/shared';
import * as api from '../../services/api';
import Button from '../../components/ui/Button';
import DataTable from '../../components/ui/DataTable';
import FilterBar from '../../components/ui/FilterBar';
import Pagination from '../../components/ui/Pagination';
import Modal from '../../components/ui/Modal';
import { Input, Select } from '../../components/ui/Field';
import Badge from '../../components/ui/Badge';
import { Loading } from '../../components/ui/Loading';
import { EmptyState, ErrorState } from '../../components/ui/States';
import { useToast } from '../../components/ui/Toast';
import styles from './AdminPages.module.css';

export default function AdminUsersPage() {
  const { push } = useToast();
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState(null);
  const [q, setQ] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [confirmUser, setConfirmUser] = useState(null);
  const [toggling, setToggling] = useState(false);
  const [error, setError] = useState('');
  const qRef = useRef(q);
  qRef.current = q;

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: ROLES.STAFF,
  });

  const load = useCallback((page = 1) => {
    setLoading(true);
    setError('');
    const params = { page: String(page), limit: '20' };
    if (qRef.current.trim()) params.q = qRef.current.trim();
    if (roleFilter) params.role = roleFilter;
    api.getAdminUsers(params)
      .then((res) => { setRows(res.data); setMeta(res.meta); })
      .catch((err) => setError(err.message || 'Unable to load users'))
      .finally(() => setLoading(false));
  }, [roleFilter]);

  useEffect(() => { load(1); }, [load]);

  async function createUser(e) {
    e.preventDefault();
    if (form.password.length < ADMIN_MIN_PASSWORD_LENGTH) {
      push(`Staff accounts require at least ${ADMIN_MIN_PASSWORD_LENGTH} characters.`, 'error');
      return;
    }
    setCreating(true);
    try {
      await api.createAdminUser(form);
      push('User created.', 'success');
      setForm({ name: '', email: '', password: '', role: ROLES.STAFF });
      load(1);
    } catch (err) {
      push(err.message, 'error');
    } finally {
      setCreating(false);
    }
  }

  async function executeToggleActive() {
    if (!confirmUser) return;
    setToggling(true);
    try {
      await api.updateAdminUser(confirmUser.id || confirmUser._id, { isActive: !confirmUser.isActive });
      push(`Account ${confirmUser.isActive ? 'disabled' : 'reactivated'}.`, 'success');
      setConfirmUser(null);
      load(meta?.page || 1);
    } catch (err) {
      push(err.message, 'error');
    } finally {
      setToggling(false);
    }
  }

  return (
    <div className={styles.stack}>
      <header className={styles.header}>
        <div>
          <h1>Users</h1>
          <p className={styles.sub}>Staff accounts, customer accounts, and role assignments.</p>
        </div>
      </header>

      <section className={styles.panel}>
        <h2>Create staff user</h2>
        <form className={styles.stack} onSubmit={createUser}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Name" value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} required />
            <Input label="Email" type="email" value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} required />
            <Input
              label="Temporary password"
              type="password"
              value={form.password}
              onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
              hint={`At least ${ADMIN_MIN_PASSWORD_LENGTH} characters. Passphrases and spaces are supported.`}
              minLength={ADMIN_MIN_PASSWORD_LENGTH}
              required
            />
            <Select label="Role" value={form.role} onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}>
              {ROLE_VALUES.filter((r) => r !== ROLES.USER).map((r) => <option key={r} value={r}>{r}</option>)}
            </Select>
          </div>
          <div>
            <Button type="submit" disabled={creating}>{creating ? 'Creating…' : 'Create user'}</Button>
          </div>
        </form>
      </section>

      <FilterBar>
        <Input
          label="Search"
          placeholder="Name or email"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && load(1)}
        />
        <Select label="Role" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
          <option value="">All roles</option>
          {ROLE_VALUES.map((r) => <option key={r} value={r}>{r}</option>)}
        </Select>
        <Button type="button" variant="secondary" onClick={() => load(1)}>Apply</Button>
      </FilterBar>

      {loading && <Loading />}
      {error && <ErrorState description={error} onRetry={() => load(meta?.page || 1)} />}
      {!loading && !error && rows.length === 0 && (
        <EmptyState title="No users found" description="Try adjusting the search or role filter." />
      )}
      {!loading && !error && rows.length > 0 && (
        <>
          <DataTable
            columns={[
              { key: 'name', label: 'Name' },
              { key: 'email', label: 'Email' },
              { key: 'role', label: 'Role', render: (r) => <Badge>{r.role}</Badge> },
              {
                key: 'customerType',
                label: 'Customer',
                render: (r) => (r.role === ROLES.USER ? (CUSTOMER_TYPE_LABELS[r.customerType] || r.customerType || 'Student') : '—'),
              },
              {
                key: 'isActive',
                label: 'Status',
                render: (r) => (
                  <div className={styles.actions}>
                    {r.role === ROLES.USER && (
                      <Select
                        label="Type"
                        value={r.customerType || 'STUDENT'}
                        onChange={async (e) => {
                          try {
                            await api.updateAdminUser(r.id || r._id, { customerType: e.target.value });
                            push('Customer type updated.', 'success');
                            load(meta?.page || 1);
                          } catch (err) {
                            push(err.message, 'error');
                          }
                        }}
                      >
                        {CUSTOMER_TYPE_VALUES.map((t) => (
                          <option key={t} value={t}>{CUSTOMER_TYPE_LABELS[t]}</option>
                        ))}
                      </Select>
                    )}
                    <Button size="sm" variant="secondary" onClick={(e) => { e.stopPropagation(); setConfirmUser(r); }}>
                      {r.isActive ? 'Active' : 'Disabled'}
                    </Button>
                  </div>
                ),
              },
            ]}
            rows={rows}
            rowKey="id"
          />
          <Pagination meta={meta} onPageChange={load} />
        </>
      )}

      <section className={styles.panel}>
        <h2>Roles & permissions overview</h2>
        <p className={styles.sub}>Server-enforced capabilities assigned to each role.</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {ROLE_VALUES.map((r) => (
            <div key={r} className="rounded-lg border border-line-soft bg-surface p-3 text-sm">
              <p className="m-0 font-semibold text-ink">{r}</p>
              <p className="mt-1 mb-0 text-xs text-muted">
                {(ROLE_PERMISSIONS[r] || []).length} permission{(ROLE_PERMISSIONS[r] || []).length === 1 ? '' : 's'}
              </p>
            </div>
          ))}
        </div>
      </section>

      <Modal
        open={Boolean(confirmUser)}
        onClose={() => !toggling && setConfirmUser(null)}
        title={confirmUser?.isActive ? 'Disable user account?' : 'Reactivate user account?'}
      >
        <p className="text-sm text-slate-vignak">
          {confirmUser?.isActive
            ? `Disabling ${confirmUser?.email} immediately blocks sign-in for that account.`
            : `Reactivating ${confirmUser?.email} restores sign-in access.`}
        </p>
        <div className="mt-4 flex justify-end gap-2">
          <Button type="button" variant="secondary" size="sm" onClick={() => setConfirmUser(null)} disabled={toggling}>
            Cancel
          </Button>
          <Button type="button" size="sm" onClick={executeToggleActive} disabled={toggling}>
            {toggling ? 'Saving…' : confirmUser?.isActive ? 'Disable account' : 'Reactivate'}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
