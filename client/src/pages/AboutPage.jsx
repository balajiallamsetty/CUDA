import { Link } from 'react-router-dom';
import { SERVICE_SLUGS } from '@vignak/shared';
import Button from '../components/ui/Button';
import Container from '../components/layout/Container';
import Section from '../components/layout/Section';
import Card from '../components/ui/Card';
import PageMeta from '../components/common/PageMeta';

const startGuestTo = `/register?next=${encodeURIComponent('/dashboard/requests/new')}&service=${SERVICE_SLUGS.PROJECT_ASSISTANCE}`;

export default function AboutPage() {
  return (
    <>
      <PageMeta
        title="About"
        description="CUDA Solutions helps B.Tech, B.E., and M.Tech students scope, build, document, and present technical projects, and supports teams and institutions with digital systems."
        path="/about"
      />
      <section className="page-hero">
        <Container>
          <p className="eyebrow">About CUDA Solutions</p>
          <h1>Practical technical project support for students, teams, and campuses.</h1>
          <p className="lead">
            Our primary focus is Project Assistance for B.Tech, B.E., and M.Tech students — from scoping and feature
            development to documentation and demo preparation. We also build websites and web applications for startups,
            colleges, and businesses.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button as={Link} to="/project-assistance">Explore project assistance</Button>
            <Button as={Link} to="/services" variant="secondary">Browse services</Button>
          </div>
        </Container>
      </section>

      <Section title="How we work">
        <div className="grid-2">
          <Card>
            <h3>Clear scope and milestones</h3>
            <p>
              Every request moves through scoped stages, documented milestones, and direct review in your dashboard
              so progress reflects actual delivery.
            </p>
          </Card>
          <Card>
            <h3>Built for handover</h3>
            <p>
              Student projects include walkthroughs, architecture notes, and demo readiness. Team projects focus on
              maintainable web applications and clean handover.
            </p>
          </Card>
        </div>
      </Section>

      <Section tone="elevated" title="Who we work with">
        <ul className="list-clean">
          <li>B.Tech, B.E., and M.Tech students completing final-year or postgraduate technical projects.</li>
          <li>Colleges, departments, and campus teams building internal portals or event tools.</li>
          <li>Startups and businesses needing websites or custom web applications.</li>
        </ul>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button as={Link} to={startGuestTo}>Start a project</Button>
          <Button as={Link} to="/contact" variant="secondary">Contact</Button>
        </div>
      </Section>
    </>
  );
}
