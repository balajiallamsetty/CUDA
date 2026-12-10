import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import PageMeta from '../components/common/PageMeta';
import Button from '../components/ui/Button';
import { Loading } from '../components/ui/Loading';
import { ErrorState } from '../components/ui/States';
import * as api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { formatDeliverables, isLiveService } from '../constants/liveServices';

export default function ServiceDetailPage() {
  const { slug } = useParams();
  const { user } = useAuth();
  const [svc, setSvc] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    api.getCatalogService(slug)
      .then((res) => setSvc(res.data))
      .catch((err) => setError(err.message || 'Unable to load service'))
      .finally(() => setLoading(false));
  }, [slug]);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) {
    return (
      <>
        <PageMeta title="Service" description="CUDA Solutions service details." path={`/services/${slug}`} />
        <div className="mx-auto max-w-container px-4 py-12 sm:px-6"><Loading /></div>
      </>
    );
  }
  if (error) {
    return (
      <>
        <PageMeta title="Service unavailable" description="CUDA Solutions service details." path={`/services/${slug}`} />
        <div className="mx-auto max-w-container px-4 py-12 sm:px-6">
          <ErrorState description={error} onRetry={load} />
          <div className="mt-4">
            <Button as={Link} to="/services" variant="secondary">Back to services</Button>
          </div>
        </div>
      </>
    );
  }
  if (!svc) return null;

  const live = isLiveService(svc.slug);
  const requestTo = user
    ? `/dashboard/requests/new?service=${svc.slug}`
    : `/register?next=${encodeURIComponent('/dashboard/requests/new')}&service=${svc.slug}`;
  const comingSoonTo = `/services/coming-soon?service=${encodeURIComponent(svc.slug)}`;
  const deliverablesText = formatDeliverables(svc.workflowConfig?.deliverableTypes);
  const ctaLabel = svc.slug === 'project-assistance' ? 'Start a project' : (svc.ctaLabel || 'Request this service');

  return (
    <>
      <PageMeta title={svc.title} description={svc.summary} path={`/services/${svc.slug}`} />
      <section className="border-b border-line-soft bg-gradient-to-br from-ink via-ink to-accent/30 py-16 text-white">
        <div className="mx-auto max-w-container px-4 sm:px-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white">
              {live ? 'Available now' : 'Coming soon'}
            </span>
            <span className="text-sm font-semibold uppercase tracking-wide text-accent-mist">{svc.category}</span>
          </div>
          <h1 className="mt-3 max-w-3xl !text-white">{svc.title}</h1>
          <p className="mt-4 max-w-2xl text-lg text-white/80">{svc.summary}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            {live ? (
              <Button as={Link} to={requestTo} variant="inverse" size="lg">
                {ctaLabel}
              </Button>
            ) : (
              <Button as={Link} to={comingSoonTo} variant="inverse" size="lg">
                Coming soon
              </Button>
            )}
            <Button as={Link} to="/services" variant="outlineInverse" size="lg">All services</Button>
          </div>
        </div>
      </section>
      <section className="py-14">
        <div className="mx-auto grid max-w-container gap-10 px-4 sm:px-6 lg:grid-cols-2">
          <div>
            <h2 className="!text-2xl">Who it’s for</h2>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-sm">
              {(svc.audience || []).map((a) => <li key={a}>{a}</li>)}
            </ul>
            {deliverablesText && (
              <>
                <h2 className="mt-8 !text-2xl">Deliverables</h2>
                <p className="mt-2 text-sm text-slate-vignak">{deliverablesText}</p>
              </>
            )}
          </div>
          <div>
            <h2 className="!text-2xl">Process</h2>
            <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm">
              {(svc.process || []).map((p) => <li key={p}>{p}</li>)}
            </ol>
          </div>
        </div>
      </section>
      {(svc.faq || []).length > 0 && (
        <section className="bg-accent-panel py-14">
          <div className="mx-auto max-w-container px-4 sm:px-6">
            <h2 className="!text-2xl">FAQ</h2>
            <div className="mt-6 grid gap-3">
              {svc.faq.map((f) => (
                <details key={f.q} className="rounded-xl border border-line-soft bg-white p-4">
                  <summary className="cursor-pointer font-semibold">{f.q}</summary>
                  <p className="mt-2 text-sm">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
