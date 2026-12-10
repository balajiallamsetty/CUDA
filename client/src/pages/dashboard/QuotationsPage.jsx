import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PageMeta from '../../components/common/PageMeta';
import { EmptyState, ErrorState } from '../../components/ui/States';
import { Loading } from '../../components/ui/Loading';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import * as api from '../../services/api';
import { useToast } from '../../components/ui/Toast';

export default function QuotationsPage() {
  const { push } = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState('');
  const [pendingAction, setPendingAction] = useState(null); // { id, title, type: 'approve'|'reject' }

  function load() {
    setLoading(true);
    setError('');
    api.getMyQuotations()
      .then((res) => setItems(res.data || []))
      .catch((err) => setError(err.message || 'Unable to load quotations'))
      .finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, []);

  async function confirmAction() {
    if (!pendingAction) return;
    const { id, type } = pendingAction;
    setBusyId(id);
    try {
      if (type === 'approve') {
        await api.approveMyQuotation(id);
        push('Quotation approved.', 'success');
      } else {
        await api.rejectMyQuotation(id);
        push('Quotation rejected.', 'success');
      }
      setPendingAction(null);
      load();
    } catch (err) {
      push(err.message || 'Action failed', 'error');
    } finally {
      setBusyId('');
    }
  }

  return (
    <div>
      <PageMeta title="Quotations" path="/dashboard/quotations" noIndex />
      <p className="eyebrow">Commercial</p>
      <h1 className="!text-3xl">Quotations</h1>
      {loading && <Loading />}
      {error && <ErrorState description={error} onRetry={load} />}
      {!loading && !error && !items.length && (
        <EmptyState title="No quotations" description="Quotations for services that require approval will appear here." />
      )}
      <ul className="mt-4 grid gap-4 p-0 list-none">
        {items.map((q) => (
          <li key={q._id} className="rounded-xl border border-line bg-white p-4 shadow-soft">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-semibold text-ink">{q.serviceRequest?.title || 'Quotation'}</p>
                <p className="text-sm text-muted">
                  {q.currency} {Number(q.total).toLocaleString()} · {q.status}
                </p>
              </div>
              <Badge>{q.status}</Badge>
            </div>
            {q.status === 'SENT' && (
              <div className="mt-3 flex flex-wrap gap-2">
                <Button
                  size="sm"
                  disabled={busyId === q._id}
                  onClick={() => setPendingAction({ id: q._id, title: q.serviceRequest?.title || 'Quotation', type: 'approve' })}
                >
                  Approve
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={busyId === q._id}
                  onClick={() => setPendingAction({ id: q._id, title: q.serviceRequest?.title || 'Quotation', type: 'reject' })}
                >
                  Reject
                </Button>
              </div>
            )}
            {q.serviceRequest?.workProject && (
              <Link className="mt-3 inline-block text-sm font-semibold text-accent" to={`/dashboard/projects/${q.serviceRequest.workProject}`}>
                View project →
              </Link>
            )}
          </li>
        ))}
      </ul>

      <Modal
        open={Boolean(pendingAction)}
        title={pendingAction?.type === 'approve' ? 'Approve quotation' : 'Reject quotation'}
        onClose={() => !busyId && setPendingAction(null)}
      >
        <p className="text-sm text-slate-vignak">
          {pendingAction?.type === 'approve'
            ? `Confirm approval of the quotation for “${pendingAction?.title}”? This enables project kick-off.`
            : `Confirm rejection of the quotation for “${pendingAction?.title}”?`}
        </p>
        <div className="mt-4 flex flex-wrap justify-end gap-2">
          <Button variant="secondary" size="sm" onClick={() => setPendingAction(null)} disabled={Boolean(busyId)}>
            Cancel
          </Button>
          <Button
            variant={pendingAction?.type === 'approve' ? 'primary' : 'danger'}
            size="sm"
            onClick={confirmAction}
            disabled={Boolean(busyId)}
          >
            {busyId ? 'Saving…' : pendingAction?.type === 'approve' ? 'Confirm approval' : 'Confirm rejection'}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
