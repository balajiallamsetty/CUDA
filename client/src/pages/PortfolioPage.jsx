import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CASE_STUDY_TYPES, CASE_STUDY_TYPE_LABELS } from '@vignak/shared';
import PageMeta from '../components/common/PageMeta';
import { Loading } from '../components/ui/Loading';
import { EmptyState, ErrorState } from '../components/ui/States';
import { listProjects } from '../services/portfolioService';
import { PORTFOLIO_PLACEHOLDERS } from '../data/portfolioPlaceholders';
import { PROJECT_CATEGORIES } from '../data/projectCategories';

function badgeForProject(project, fallbackIllustrative) {
  if (fallbackIllustrative || project.illustrative || project.projectType === CASE_STUDY_TYPES.ILLUSTRATIVE_DEMO) {
    return { label: CASE_STUDY_TYPE_LABELS.ILLUSTRATIVE_DEMO, tone: 'bg-accent-soft text-accent-hover' };
  }
  if (project.projectType === CASE_STUDY_TYPES.INTERNAL_PROJECT) {
    return { label: CASE_STUDY_TYPE_LABELS.INTERNAL_PROJECT, tone: 'bg-cyan-50 text-ink-soft' };
  }
  return {
    label: project.client ? `Case study · ${project.client}` : CASE_STUDY_TYPE_LABELS.CLIENT_CASE_STUDY,
    tone: 'bg-line-soft text-ink-soft',
  };
}

export default function PortfolioPage() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [usingPlaceholders, setUsingPlaceholders] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    listProjects()
      .then((items) => {
        if (items?.length) {
          setProjects(items);
          setUsingPlaceholders(false);
        } else {
          setProjects(PORTFOLIO_PLACEHOLDERS);
          setUsingPlaceholders(true);
        }
      })
      .catch((err) => {
        setError(err.message || 'Unable to load projects');
        setProjects(PORTFOLIO_PLACEHOLDERS);
        setUsingPlaceholders(true);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  const items = useMemo(() => {
    if (!usingPlaceholders || filter === 'all') return projects;
    return projects.filter((p) => p.category === filter);
  }, [projects, filter, usingPlaceholders]);

  return (
    <>
      <PageMeta
        title="Portfolio"
        description="Published client case studies, internal projects, and illustrative technical demonstrations from CUDA Solutions."
        path="/portfolio"
      />
      <section className="page-hero">
        <div className="mx-auto max-w-container px-4 sm:px-6">
          <p className="eyebrow">Portfolio</p>
          <h1>Project directions across AI, web, and full stack.</h1>
          <p className="lead mt-3">
            {usingPlaceholders
              ? 'Illustrative demonstrations showing typical problem scopes, workflows, and stacks. Published client case studies appear separately when approved and released.'
              : 'Published case studies and technical work from CUDA Solutions.'}
          </p>
        </div>
      </section>

      <section className="py-14">
        <div className="mx-auto max-w-container px-4 sm:px-6">
          {loading && <Loading />}
          {!loading && error && usingPlaceholders && (
            <p className="mb-4 text-sm text-muted">Showing illustrative demonstrations.</p>
          )}
          {!loading && error && !usingPlaceholders && (
            <ErrorState title="Portfolio unavailable" description={error} onRetry={load} />
          )}

          {usingPlaceholders && (
            <div className="mb-6 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setFilter('all')}
                className={`min-h-11 rounded-full px-4 py-2 text-xs font-semibold transition ${
                  filter === 'all' ? 'bg-accent text-white' : 'border border-line bg-white text-ink hover:border-ink'
                }`}
              >
                All
              </button>
              {PROJECT_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setFilter(cat.id)}
                  className={`min-h-11 rounded-full px-4 py-2 text-xs font-semibold transition ${
                    filter === cat.id ? 'bg-accent text-white' : 'border border-line bg-white text-ink hover:border-ink'
                  }`}
                >
                  {cat.title}
                </button>
              ))}
            </div>
          )}

          {!loading && items.length === 0 && (
            <EmptyState
              title="No examples in this domain"
              description="Show all illustrative demonstrations or contact us to discuss a custom topic."
              actionLabel="Show all projects"
              onAction={() => setFilter('all')}
            />
          )}

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((project) => {
              const slug = project.slug;
              const image = project.image || project.images?.[0] || project.coverImage || '/portfolio/placeholder-web.svg';
              const categoryLabel = project.categoryLabel || project.category;
              const techs = project.technologies || [];
              const badge = badgeForProject(project, usingPlaceholders);
              return (
                <Link
                  key={project.id || project._id || slug}
                  to={`/portfolio/${slug}`}
                  className="overflow-hidden rounded-xl border border-line bg-white shadow-soft transition hover:border-accent/40"
                >
                  <img src={image} alt="" className="h-44 w-full object-cover" loading="lazy" />
                  <div className="p-5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${badge.tone}`}>
                        {badge.label}
                      </span>
                      <span className="text-xs font-semibold uppercase tracking-wide text-accent">{categoryLabel}</span>
                    </div>
                    <h2 className="mt-2 !font-sans !text-lg !font-semibold">{project.title}</h2>
                    <p className="mt-1.5 line-clamp-2 text-sm">{project.description}</p>
                    {(project.problem || project.challenge) && (
                      <p className="mt-2 line-clamp-2 text-xs text-muted">
                        <strong className="text-ink">Problem:</strong> {project.problem || project.challenge}
                      </p>
                    )}
                    {project.duration && (
                      <p className="mt-1 text-xs text-muted">Duration: {project.duration}</p>
                    )}
                    {techs.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {techs.slice(0, 4).map((tech) => (
                          <span key={tech} className="rounded-md border border-line bg-surface px-2 py-0.5 text-xs font-medium">{tech}</span>
                        ))}
                      </div>
                    )}
                    <span className="mt-4 inline-block text-sm font-semibold text-accent">View details →</span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
