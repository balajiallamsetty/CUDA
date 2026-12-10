import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import PageMeta from '../components/common/PageMeta';
import { Loading } from '../components/ui/Loading';
import { EmptyState, ErrorState } from '../components/ui/States';
import { listProjects } from '../services/portfolioService';
import { PORTFOLIO_PLACEHOLDERS } from '../data/portfolioPlaceholders';
import { PROJECT_CATEGORIES } from '../data/projectCategories';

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
        description="Illustrative project examples and published work from CUDA Solutions."
        path="/portfolio"
      />
      <section className="page-hero">
        <div className="mx-auto max-w-container px-4 sm:px-6">
          <p className="eyebrow">Portfolio</p>
          <h1>Project directions across AI, web, and full stack.</h1>
          <p className="lead mt-3">
            {usingPlaceholders
              ? 'Illustrative projects showing sample problems, workflows, and stacks. Published client work appears separately when released.'
              : 'Published client work from CUDA Solutions.'}
          </p>
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto max-w-container px-4 sm:px-6">
          {loading && <Loading />}
          {!loading && error && usingPlaceholders && (
            <p className="mb-4 text-sm text-muted">Showing illustrative projects.</p>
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
              description="Show all illustrative projects or contact us to discuss a custom topic."
              actionLabel="Show all projects"
              onAction={() => setFilter('all')}
            />
          )}

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((project) => {
              const slug = project.slug;
              const image = project.image || project.coverImage || '/portfolio/placeholder-web.svg';
              const categoryLabel = project.categoryLabel || project.category;
              const techs = project.technologies || [];
              const isIllustrative = Boolean(project.illustrative || usingPlaceholders);
              return (
                <Link
                  key={project.id || project._id || slug}
                  to={`/portfolio/${slug}`}
                  className="overflow-hidden rounded-2xl border border-line-soft bg-white shadow-soft transition hover:-translate-y-0.5 hover:shadow-card"
                >
                  <img src={image} alt="" className="h-44 w-full object-cover" />
                  <div className="p-5">
                    <div className="flex flex-wrap items-center gap-2">
                      {isIllustrative ? (
                        <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-semibold text-accent-hover">
                          Illustrative project
                        </span>
                      ) : (
                        <span className="rounded-full bg-line-soft px-2.5 py-0.5 text-xs font-semibold text-ink-soft">
                          {project.client ? `Client: ${project.client}` : 'Client project'}
                        </span>
                      )}
                      <span className="text-xs font-semibold uppercase tracking-wide text-accent">{categoryLabel}</span>
                    </div>
                    <h2 className="mt-2 !font-sans !text-lg !font-semibold">{project.title}</h2>
                    <p className="mt-1.5 line-clamp-2 text-sm">{project.description}</p>
                    {project.problem && (
                      <p className="mt-2 line-clamp-2 text-xs text-muted">
                        <strong className="text-ink">Problem:</strong> {project.problem}
                      </p>
                    )}
                    {techs.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {techs.slice(0, 4).map((tech) => (
                          <span key={tech} className="rounded-full border border-line px-2 py-0.5 text-xs font-medium">{tech}</span>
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
