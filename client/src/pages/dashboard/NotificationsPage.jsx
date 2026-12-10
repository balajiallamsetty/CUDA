import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import * as api from '../../services/api';
import Button from '../../components/ui/Button';
import { Loading } from '../../components/ui/Loading';
import { EmptyState, ErrorState } from '../../components/ui/States';
import PageMeta from '../../components/common/PageMeta';
import { useToast } from '../../components/ui/Toast';
import { sanitizeInternalPath } from '../../utils/safeRedirect';

export default function NotificationsPage() {
  const { push } = useToast();
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [markingAll, setMarkingAll] = useState(false);

  function load() {
    setLoading(true);
    setError('');
    api.getMyNotifications()
      .then((res) => setItems(res.data || []))
      .catch((err) => setError(err.message || 'Unable to load notifications'))
      .finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, []);

  async function markAll() {
    setMarkingAll(true);
    try {
      await api.readAllMyNotifications();
      push('All marked as read.', 'success');
      load();
    } catch (err) {
      push(err.message, 'error');
    } finally {
      setMarkingAll(false);
    }
  }

  return (
    <div>
      <PageMeta title="Notifications" path="/dashboard/notifications" noIndex />
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Inbox</p>
          <h1 className="!text-3xl">Notifications</h1>
        </div>
        {items.some((n) => !n.readAt) && (
          <Button variant="secondary" size="sm" onClick={markAll} disabled={markingAll}>
            {markingAll ? 'Updating…' : 'Mark all read'}
          </Button>
        )}
      </div>
      {loading && <Loading />}
      {error && <ErrorState description={error} onRetry={load} />}
      {!loading && !error && items.length === 0 && (
        <EmptyState title="No notifications" description="Updates about requests and projects will appear here." />
      )}
      <div className="grid gap-3">
        {items.map((n) => (
          <button
            key={n._id}
            type="button"
            className={`rounded-xl border p-4 text-left transition hover:border-accent/40 ${n.readAt ? 'border-line bg-white' : 'border-accent/30 bg-accent-soft/40'}`}
            onClick={async () => {
              if (!n.readAt) await api.readMyNotification(n._id).catch(() => {});
              const safeLink = sanitizeInternalPath(n.link);
              if (safeLink) navigate(safeLink);
              else load();
            }}
          >
            <p className="font-semibold text-ink">{n.title}</p>
            <p className="text-sm text-muted">{n.body}</p>
            <p className="mt-1 mb-0 text-xs text-muted">{new Date(n.createdAt).toLocaleString()}</p>
          </button>
        ))}
      </div>
      <p className="mt-4 text-sm">
        <Link className="font-semibold text-accent" to="/dashboard">Back to overview</Link>
      </p>
    </div>
  );
}
