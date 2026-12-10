import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import PageMeta from '../components/common/PageMeta';
import Button from '../components/ui/Button';
import { Loading } from '../components/ui/Loading';
import { ErrorState, EmptyState } from '../components/ui/States';
import * as api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { formatDeliverables, isLiveService } from '../constants/liveServices';

export default function ServicesCatalogPage() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    api.getCatalogServices()
      .then((res) => setItems(res.data || []))
      .catch((err) => setError(err.message || 'Unable to load services'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const { activeServices, upcomingServices } = useMemo(() => {
    const active = [];
    const upcoming = [];
    for (const svc of items) {
      if (isLiveService(svc.slug)) active.push(svc);
      else upcoming.push(svc);
    }
    return { activeServices: active, upcomingServices: upcoming };
  }, [items]);

  return (
    <>
      <PageMeta
        title="Services"
        description="Project Assistance for students and Web Development for teams, plus upcoming CUDA Solutions service lines."
        path="/services"
      />
      <section className="page-hero">
        <div className="mx-auto max-w-container px-4 sm:px-6">
          <p className="eyebrow">Services</p>
          <h1 className="max-w-3xl">Services for students, teams and campuses.</h1>
          <p className="lead mt-3 max-w-2xl">
            Project Assistance and Web Development &amp; Digital Solutions are open for requests today. Additional
            service lines below are marked Coming soon until they open.
          </p>
        </div>
      </section>

      <section className="py-14">
        <div className="mx-auto max-w-container px-4 sm:px-6">
          {loading && <Loading label="Loading services…" />}
          {!loading && error && <ErrorState description={error} onRetry={load} />}
          {!loading && !error && !items.length && (
            <EmptyState
              title="No services published"
              description="Check back soon or reach out to our team with your question."
              actionLabel="Contact us"
              onAction={() => { window.location.assign('/contact'); }}
            />
          )}

          {!loading && !error && activeServices.length > 0 && (
            <div>
              <h2>Available now</h2>
              <p className="mt-1 text-sm text-slate-vignak">
                Submit a brief to start scoping and track milestones in your dashboard.
              </p>
              <div className="mt-6 grid gap-5 md:grid-cols-2">
                {activeServices.map((svc) => {
                  const requestTo = user
                    ? `/dashboard/requests/new?service=${svc.slug}`
                    : `/register?next=${encodeURIComponent('/dashboard/requests/new')}&service=${svc.slug}`;
                  const audienceText = (svc.audience || []).join(', ');
                  const deliverablesText = formatDeliverables(svc.workflowConfig?.deliverableTypes);
                  const ctaLabel = svc.slug === 'project-assistance' ? 'Start a project' : (svc.ctaLabel || 'Request service');

                  return (
                    <article
                      key={svc.slug}
                      className="flex flex-col rounded-2xl border border-line-soft bg-white p-6 shadow-soft"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-semibold text-accent-hover">
                          Available now
                        </span>
                        <span className="text-xs font-semibold uppercase tracking-wide text-accent">
                          {svc.category || 'Service'}
                        </span>
                      </div>
                      <h3 className="mt-3 !font-sans !text-xl">{svc.title}</h3>
                      <p className="mt-2 text-sm text-slate-vignak">{svc.summary}</p>
                      {(audienceText || deliverablesText) && (
                        <dl className="mt-4 grid gap-2 border-t border-line-soft pt-4 text-sm">
                          {audienceText && (
                            <div>
                              <dt className="inline font-semibold text-ink">Audience: </dt>
                              <dd className="inline text-slate-vignak">{audienceText}</dd>
                            </div>
                          )}
                          {deliverablesText && (
                            <div>
                              <dt className="inline font-semibold text-ink">Deliverables: </dt>
                              <dd className="inline text-slate-vignak">{deliverablesText}</dd>
                            </div>
                          )}
                        </dl>
                      )}
                      <div className="mt-6 flex flex-wrap gap-3">
                        <Button as={Link} to={requestTo} size="sm">
                          {ctaLabel}
                        </Button>
                        <Button as={Link} to={`/services/${svc.slug}`} size="sm" variant="secondary">
                          View details
                        </Button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}

          {!loading && !error && upcomingServices.length > 0 && (
            <div className={activeServices.length > 0 ? 'mt-14 border-t border-line-soft pt-12' : ''}>
              <h2>Coming soon</h2>
              <p className="mt-1 text-sm text-slate-vignak">
                These service lines are in preparation and not yet open for direct requests. Need something similar?{' '}
                <Link to="/contact" className="font-semibold text-accent underline">Contact us</Link>.
              </p>
              <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {upcomingServices.map((svc) => {
                  const audienceText = (svc.audience || []).join(', ');
                  const comingSoonTo = `/services/coming-soon?service=${encodeURIComponent(svc.slug)}`;
                  return (
                    <article
                      key={svc.slug}
                      className="flex flex-col rounded-2xl border border-line-soft bg-surface p-5"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full border border-line bg-white px-2.5 py-0.5 text-xs font-semibold text-ink-soft">
                          Coming soon
                        </span>
                        <span className="text-xs font-semibold uppercase tracking-wide text-muted">
                          {svc.category || 'Service'}
                        </span>
                      </div>
                      <h3 className="mt-2.5 !font-sans !text-lg">{svc.title}</h3>
                      <p className="mt-1.5 flex-1 text-sm text-muted">{svc.summary}</p>
                      {audienceText && (
                        <p className="mt-3 text-xs text-slate-vignak">
                          <strong className="text-ink">For:</strong> {audienceText}
                        </p>
                      )}
                      <div className="mt-4 flex flex-wrap gap-2">
                        <Button as={Link} to={`/services/${svc.slug}`} size="sm" variant="secondary">
                          View details
                        </Button>
                        <Button as={Link} to={comingSoonTo} size="sm" variant="ghost">
                          Availability
                        </Button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
