import { Link } from 'react-router-dom';
import { useEffect, useMemo, useState } from 'react';
import { SERVICE_SLUGS } from '@vignak/shared';
import Button from '../components/ui/Button';
import PageMeta from '../components/common/PageMeta';
import { PROJECT_ASSISTANCE } from '../data/projectAssistance';
import { PROJECT_CATEGORIES } from '../data/projectCategories';
import { PORTFOLIO_PLACEHOLDERS } from '../data/portfolioPlaceholders';
import { listProjects } from '../services/portfolioService';
import { useAuth } from '../context/AuthContext';

const pa = PROJECT_ASSISTANCE;
const startGuestTo = `/register?next=${encodeURIComponent('/dashboard/requests/new')}&service=${SERVICE_SLUGS.PROJECT_ASSISTANCE}`;

export default function HomePage() {
  const { user } = useAuth();
  const [cmsProjects, setCmsProjects] = useState([]);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    listProjects({ featuredOnly: true })
      .then(setCmsProjects)
      .catch(() => setCmsProjects([]));
  }, []);

  const portfolioItems = useMemo(() => {
    if (cmsProjects.length > 0) {
      return cmsProjects.slice(0, 6).map((p) => ({
        id: p._id || p.id,
        slug: p.slug,
        title: p.title,
        categoryLabel: p.category,
        description: p.description,
        technologies: p.technologies || [],
        image: p.images?.[0] || p.coverImage || '/portfolio/placeholder-web.svg',
        client: p.client || '',
        illustrative: false,
      }));
    }
    return PORTFOLIO_PLACEHOLDERS;
  }, [cmsProjects]);

  const filtered = filter === 'all'
    ? portfolioItems
    : portfolioItems.filter((item) => item.category === filter || item.categoryLabel === filter);

  const startTo = user
    ? `/dashboard/requests/new?service=${SERVICE_SLUGS.PROJECT_ASSISTANCE}`
    : startGuestTo;

  return (
    <>
      <PageMeta
        title="Student Project Assistance | CUDA Solutions"
        description="CUDA Solutions helps B.Tech, B.E., and M.Tech students scope, build, document, and present technical projects."
        path="/"
      />

      <section className="border-b border-white/10 bg-ink text-white">
        <div className="mx-auto grid max-w-container gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:gap-12 lg:py-20">
          <div>
            <p className="mb-3 text-sm font-semibold tracking-wide text-accent-mist">
              {pa.hero.audienceTag}
            </p>
            <h1 className="max-w-2xl !text-white md:!text-5xl lg:!text-[3.25rem] lg:!leading-[1.12]">
              {pa.hero.headline}
            </h1>
            <p className="mt-4 max-w-xl text-lg text-white/85">
              {pa.hero.support}
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-4">
              <Button as={Link} to={startTo} variant="inverse" size="lg">
                {pa.hero.primaryCta.label}
              </Button>
              <Link
                to={pa.hero.secondaryCta.to}
                className="inline-flex min-h-11 items-center rounded-md px-3 text-base font-semibold text-white/95 underline decoration-white/50 underline-offset-4 transition hover:text-white hover:decoration-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
              >
                {pa.hero.secondaryCta.label}
              </Link>
            </div>
          </div>

          <aside
            aria-label="Project assistance workflow summary"
            className="rounded-xl border border-white/15 bg-ink-soft p-6"
          >
            <p className="m-0 text-xs font-semibold uppercase tracking-[0.08em] text-accent-cyan">
              Delivery workflow
            </p>
            <h2 className="mt-2 !font-sans !text-lg !font-semibold !text-white">
              From topic selection to final demo
            </h2>
            <ol className="mt-4 grid gap-3 p-0 list-none">
              {pa.inquiryFlow.map((step) => (
                <li key={step.step} className="flex items-start gap-3 border-b border-white/10 pb-3 last:border-b-0 last:pb-0">
                  <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-accent text-xs font-semibold text-white">
                    {step.step}
                  </span>
                  <div className="min-w-0">
                    <p className="m-0 text-sm font-semibold text-white">{step.title}</p>
                    <p className="mt-0.5 mb-0 text-xs text-white/75">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="mt-4 border-t border-white/10 pt-3">
              <p className="m-0 text-xs text-white/75">
                Core stacks: Python, React, Node.js, FastAPI, MongoDB, PyTorch, and Cloud.
              </p>
            </div>
          </aside>
        </div>
      </section>

      <section className="border-b border-line bg-white py-14">
        <div className="mx-auto max-w-container px-4 sm:px-6">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
            {pa.values.map((item) => (
              <article key={item.title} className="border-t-2 border-line pt-4">
                <h2 className="!font-sans !text-base !font-semibold">{item.title}</h2>
                <p className="mt-1.5 mb-0 text-sm">{item.text}</p>
              </article>
            ))}
          </div>

          <div className="mt-10 border-t border-line pt-8">
            <h2 className="!font-sans !text-lg !font-semibold">Project domains</h2>
            <p className="mt-1 text-sm text-slate-vignak">
              Select a domain to see scope examples and supported stacks.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {PROJECT_CATEGORIES.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/project-assistance/domains/${cat.id}`}
                  className={`inline-flex min-h-11 items-center rounded-md border px-3.5 py-2 text-xs font-semibold transition hover:border-accent ${cat.color}`}
                >
                  {cat.title}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-line bg-surface py-16">
        <div className="mx-auto max-w-container px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2>Sample project directions</h2>
              <p className="mt-2 max-w-2xl text-base text-slate-vignak">
                {cmsProjects.length > 0
                  ? 'Published client case studies from CUDA Solutions.'
                  : 'Illustrative demonstrations showing typical problem scopes and technology stacks.'}
              </p>
            </div>
            <Button as={Link} to="/portfolio" variant="secondary">View portfolio</Button>
          </div>

          {cmsProjects.length === 0 && (
            <div className="mt-5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setFilter('all')}
                className={`min-h-11 rounded-md px-4 py-2 text-xs font-semibold transition ${
                  filter === 'all' ? 'bg-accent text-white' : 'border border-line bg-white text-ink hover:border-ink'
                }`}
              >
                All
              </button>
              {PROJECT_CATEGORIES.slice(0, 6).map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setFilter(cat.id)}
                  className={`min-h-11 rounded-md px-4 py-2 text-xs font-semibold transition ${
                    filter === cat.id ? 'bg-accent text-white' : 'border border-line bg-white text-ink hover:border-ink'
                  }`}
                >
                  {cat.title}
                </button>
              ))}
            </div>
          )}

          <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.slice(0, 6).map((item) => (
              <Link
                key={item.id}
                to={`/portfolio/${item.slug}`}
                className="min-w-0 overflow-hidden rounded-xl border border-line bg-white shadow-soft transition hover:border-accent/40"
              >
                <img src={item.image} alt="" className="h-40 w-full max-w-full object-cover" loading="lazy" />
                <div className="p-5">
                  <div className="flex flex-wrap items-center gap-2">
                    {item.illustrative ? (
                      <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-semibold text-accent-hover">
                        Illustrative project
                      </span>
                    ) : (
                      <span className="rounded-full bg-line-soft px-2.5 py-0.5 text-xs font-semibold text-ink-soft">
                        {item.client ? `Client: ${item.client}` : 'Client project'}
                      </span>
                    )}
                    <span className="text-xs font-semibold uppercase tracking-wide text-accent">{item.categoryLabel}</span>
                  </div>
                  <h3 className="mt-2 !font-sans !text-lg">{item.title}</h3>
                  <p className="mt-1.5 line-clamp-2 text-sm">{item.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-line bg-white py-16">
        <div className="mx-auto max-w-container px-4 sm:px-6">
          <h2>What happens after you submit a project brief</h2>
          <p className="lead mt-2">
            Submit your topic once, align on scope and deliverables, and track milestones in your dashboard.
          </p>
          <ol className="mt-8 grid gap-4 p-0 list-none sm:grid-cols-2 lg:grid-cols-4">
            {pa.inquiryFlow.map((step) => (
              <li key={step.step} className="rounded-xl border border-line bg-surface p-5">
                <span className="text-sm font-semibold text-accent">Step {step.step}</span>
                <h3 className="mt-1.5 !font-sans !text-lg">{step.title}</h3>
                <p className="mt-2 mb-0 text-sm">{step.text}</p>
              </li>
            ))}
          </ol>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button as={Link} to={startTo}>Start a project</Button>
            <Button as={Link} to="/project-assistance" variant="secondary">Explore project assistance</Button>
          </div>
        </div>
      </section>

      <section className="border-b border-line bg-surface py-14">
        <div className="mx-auto flex max-w-container flex-col justify-between gap-6 px-4 sm:px-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <h2>Services for teams and campuses</h2>
            <p className="mt-2 text-base text-slate-vignak">
              Need a website, portal, or web application for a startup, college department, or business? Web Development
              &amp; Digital Solutions is open for requests alongside student Project Assistance.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button as={Link} to="/services">Explore services</Button>
            <Button as={Link} to="/services/web-development" variant="secondary">Web Development</Button>
          </div>
        </div>
      </section>

      <section className="bg-white py-16">
        <div className="mx-auto max-w-container px-4 sm:px-6">
          <h2>Common questions</h2>
          <div className="mt-6 grid gap-3">
            {pa.faqs.map((faq) => (
              <details key={faq.q} className="rounded-xl border border-line bg-surface p-5">
                <summary className="cursor-pointer font-semibold text-ink">{faq.q}</summary>
                <p className="mt-3 mb-0 text-sm">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-ink py-14 text-white">
        <div className="mx-auto flex max-w-container flex-col items-start justify-between gap-6 px-4 sm:px-6 lg:flex-row lg:items-center">
          <div>
            <h2 className="!text-white">Ready to start your project?</h2>
            <p className="mt-2 mb-0 max-w-xl text-white/80">
              Create an account to submit a tracked project brief, or send a general question to our team.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button as={Link} to={startTo} variant="inverse" size="lg">Start a project</Button>
            <Button as={Link} to="/contact" variant="outlineInverse" size="lg">Contact us</Button>
          </div>
        </div>
      </section>
    </>
  );
}
