import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { SERVICE_SLUGS } from '@vignak/shared';
import Button from '../components/ui/Button';
import { Loading } from '../components/ui/Loading';
import { ErrorState } from '../components/ui/States';
import { getProjectBySlug } from '../services/portfolioService';
import PageMeta from '../components/common/PageMeta';
import { PORTFOLIO_PLACEHOLDERS } from '../data/portfolioPlaceholders';
import { useAuth } from '../context/AuthContext';

const startGuestTo = `/register?next=${encodeURIComponent('/dashboard/requests/new')}&service=${SERVICE_SLUGS.PROJECT_ASSISTANCE}`;

export default function PortfolioDetailPage() {
  const { slug } = useParams();
  const { user } = useAuth();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [illustrative, setIllustrative] = useState(false);

  useEffect(() => {
    setLoading(true);
    getProjectBySlug(slug)
      .then((item) => {
        if (item) {
          setProject(item);
          setIllustrative(false);
        } else {
          const placeholder = PORTFOLIO_PLACEHOLDERS.find((p) => p.slug === slug);
          setProject(placeholder || null);
          setIllustrative(Boolean(placeholder));
        }
      })
      .catch(() => {
        const placeholder = PORTFOLIO_PLACEHOLDERS.find((p) => p.slug === slug);
        setProject(placeholder || null);
        setIllustrative(Boolean(placeholder));
      })
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <>
        <PageMeta title="Project details" description="Project details from CUDA Solutions." path={`/portfolio/${slug}`} />
        <div className="mx-auto max-w-container px-4 py-16 sm:px-6">
          <Loading />
        </div>
      </>
    );
  }

  if (!project) {
    return (
      <>
        <PageMeta title="Project not found" description="This project may be unpublished or the link is incorrect." path={`/portfolio/${slug}`} />
        <div className="mx-auto max-w-container px-4 py-16 sm:px-6">
          <ErrorState title="Project not found" description="This project may be unpublished or the link is incorrect." />
          <div className="mt-4">
            <Button as={Link} to="/portfolio" variant="secondary">Back to portfolio</Button>
          </div>
        </div>
      </>
    );
  }

  const image = project.image || project.coverImage || '/portfolio/placeholder-web.svg';
  const categoryLabel = project.categoryLabel || project.category;
  const startTo = user ? `/dashboard/requests/new?service=${SERVICE_SLUGS.PROJECT_ASSISTANCE}` : startGuestTo;

  return (
    <>
      <PageMeta
        title={project.title}
        description={project.description?.slice(0, 160) || 'Illustrative project example from CUDA Solutions.'}
        path={`/portfolio/${project.slug || slug}`}
      />
      <section className="page-hero">
        <div className="mx-auto max-w-container px-4 sm:px-6">
          <div className="flex flex-wrap items-center gap-2">
            {illustrative ? (
              <span className="rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold text-accent-hover">
                Illustrative project
              </span>
            ) : (
              <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-ink-soft">
                Client project
              </span>
            )}
            <span className="text-sm font-semibold uppercase tracking-wide text-accent">{categoryLabel}</span>
          </div>
          <h1 className="mt-3 max-w-3xl">{project.title}</h1>
          <p className="lead mt-4">{project.description}</p>
          {!illustrative && project.client && <p className="mt-2 text-sm text-muted">Client: {project.client}</p>}
        </div>
      </section>

      <section className="py-12">
        <div className="mx-auto grid max-w-container gap-10 px-4 sm:px-6 lg:grid-cols-[1.2fr_0.8fr]">
          <img src={image} alt="" className="w-full rounded-2xl border border-line-soft object-cover shadow-soft" />
          <div>
            {(project.technologies || []).length > 0 && (
              <>
                <h2 className="!font-sans !text-xl">Technologies</h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {project.technologies.map((tech) => (
                    <span key={tech} className="rounded-full border border-line px-3 py-1 text-xs font-medium">{tech}</span>
                  ))}
                </div>
              </>
            )}
            {(project.problem || project.challenge) && (
              <>
                <h2 className="mt-8 !font-sans !text-xl">{project.problem ? 'Problem' : 'Challenge'}</h2>
                <p className="mt-2 text-sm">{project.problem || project.challenge}</p>
              </>
            )}
            {project.solution && (
              <>
                <h2 className="mt-8 !font-sans !text-xl">
                  {illustrative ? 'What this example demonstrates' : 'Solution'}
                </h2>
                <p className="mt-2 text-sm">{project.solution}</p>
              </>
            )}
            {project.results && (
              <>
                <h2 className="mt-8 !font-sans !text-xl">Results</h2>
                <p className="mt-2 text-sm">{project.results}</p>
              </>
            )}
            {illustrative && (
              <p className="mt-8 rounded-xl border border-line-soft bg-surface p-3.5 text-sm text-slate-vignak">
                This is an illustrative project example — not completed client work.
              </p>
            )}
            <div className="mt-8 flex flex-wrap gap-3">
              <Button as={Link} to={startTo}>Start a project</Button>
              <Button as={Link} to="/portfolio" variant="secondary">Back to portfolio</Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
