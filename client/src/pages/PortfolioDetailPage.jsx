import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { SERVICE_SLUGS, CASE_STUDY_TYPES, CASE_STUDY_TYPE_LABELS } from '@vignak/shared';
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
          setIllustrative(item.projectType === CASE_STUDY_TYPES.ILLUSTRATIVE_DEMO);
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

  const images = project.images?.length
    ? project.images
    : [project.image || project.coverImage || '/portfolio/placeholder-web.svg'];
  const categoryLabel = project.categoryLabel || project.category;
  const typeLabel = illustrative
    ? CASE_STUDY_TYPE_LABELS.ILLUSTRATIVE_DEMO
    : CASE_STUDY_TYPE_LABELS[project.projectType] || CASE_STUDY_TYPE_LABELS.CLIENT_CASE_STUDY;
  const startTo = user ? `/dashboard/requests/new?service=${SERVICE_SLUGS.PROJECT_ASSISTANCE}` : startGuestTo;
  const hasApprovedTestimonial = Boolean(project.testimonial?.approved && project.testimonial?.quote);

  return (
    <>
      <PageMeta
        title={project.title}
        description={project.description?.slice(0, 160) || 'Project case study from CUDA Solutions.'}
        path={`/portfolio/${project.slug || slug}`}
      />
      <section className="page-hero">
        <div className="mx-auto max-w-container px-4 sm:px-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${illustrative ? 'bg-accent-soft text-accent-hover' : 'bg-white text-ink-soft border border-line'}`}>
              {typeLabel}
            </span>
            <span className="text-sm font-semibold uppercase tracking-wide text-accent">{categoryLabel}</span>
          </div>
          <h1 className="mt-3 max-w-3xl">{project.title}</h1>
          <p className="lead mt-4">{project.description}</p>
          {!illustrative && (project.client || project.industry || project.duration) && (
            <dl className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-vignak">
              {project.client && (
                <div><dt className="inline font-semibold text-ink">Client: </dt><dd className="inline">{project.client}</dd></div>
              )}
              {project.industry && (
                <div><dt className="inline font-semibold text-ink">Industry: </dt><dd className="inline">{project.industry}</dd></div>
              )}
              {project.duration && (
                <div><dt className="inline font-semibold text-ink">Duration: </dt><dd className="inline">{project.duration}</dd></div>
              )}
            </dl>
          )}
        </div>
      </section>

      <section className="py-12">
        <div className="mx-auto grid max-w-container gap-10 px-4 sm:px-6 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="space-y-4">
            <img src={images[0]} alt={`${project.title} preview`} className="w-full rounded-xl border border-line object-cover shadow-soft" />
            {images.length > 1 && (
              <div className="grid gap-4 sm:grid-cols-2">
                {images.slice(1).map((imgUrl, idx) => (
                  <img
                    key={`${imgUrl}-${idx}`}
                    src={imgUrl}
                    alt={`${project.title} screenshot ${idx + 2}`}
                    className="w-full rounded-lg border border-line object-cover"
                    loading="lazy"
                  />
                ))}
              </div>
            )}
          </div>
          <div>
            {(project.technologies || []).length > 0 && (
              <>
                <h2 className="!font-sans !text-xl !font-semibold">Technology stack</h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {project.technologies.map((tech) => (
                    <span key={tech} className="rounded-md border border-line bg-surface px-3 py-1 text-xs font-medium">{tech}</span>
                  ))}
                </div>
              </>
            )}
            {(project.deliverables || []).length > 0 && (
              <>
                <h2 className="mt-8 !font-sans !text-xl !font-semibold">Deliverables</h2>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-vignak">
                  {project.deliverables.map((d) => <li key={d}>{d}</li>)}
                </ul>
              </>
            )}
            {(project.problem || project.challenge) && (
              <>
                <h2 className="mt-8 !font-sans !text-xl !font-semibold">{project.problem ? 'Problem' : 'Business problem'}</h2>
                <p className="mt-2 text-sm">{project.problem || project.challenge}</p>
              </>
            )}
            {project.solution && (
              <>
                <h2 className="mt-8 !font-sans !text-xl !font-semibold">
                  {illustrative ? 'What this demonstration shows' : 'Solution'}
                </h2>
                <p className="mt-2 text-sm">{project.solution}</p>
              </>
            )}
            {project.results && (
              <>
                <h2 className="mt-8 !font-sans !text-xl !font-semibold">Results</h2>
                <p className="mt-2 text-sm">{project.results}</p>
              </>
            )}
            {hasApprovedTestimonial && (
              <blockquote className="mt-8 rounded-xl border border-line bg-surface p-4 text-sm text-ink">
                <p className="m-0 italic">“{project.testimonial.quote}”</p>
                {(project.testimonial.author || project.testimonial.role) && (
                  <footer className="mt-2 text-xs font-semibold text-muted">
                    — {[project.testimonial.author, project.testimonial.role].filter(Boolean).join(', ')}
                  </footer>
                )}
              </blockquote>
            )}
            {illustrative && (
              <p className="mt-8 rounded-lg border border-line bg-surface p-3.5 text-sm text-slate-vignak">
                This is an illustrative demonstration showing typical technical scope — not completed client work.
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
