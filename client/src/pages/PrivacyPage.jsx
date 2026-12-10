import Container from '../components/layout/Container';
import Section from '../components/layout/Section';
import { SITE } from '../constants/site';
import PageMeta from '../components/common/PageMeta';

export default function PrivacyPage() {
  return (
    <>
      <PageMeta
        title="Privacy Policy"
        description={`How ${SITE.legalName} handles information you share through our website and forms.`}
        path="/privacy"
      />
      <section className="page-hero">
        <Container>
          <p className="eyebrow">Legal</p>
          <h1>Privacy Policy</h1>
          <p className="lead">How {SITE.legalName} handles information you share through our website and forms.</p>
        </Container>
      </section>
      <Section className="prose-block">
        <h2 className="!font-sans !text-xl !font-semibold">Information we collect</h2>
        <p>
          When you contact us, register an account, or submit a project request, we collect details you submit such as
          name, email, phone, organization or institution, course details, and project information. Technical metadata
          such as IP address and user agent may be stored for security and abuse prevention.
        </p>
        <h2 className="!font-sans !text-xl !font-semibold">How we use information</h2>
        <p>
          We use inquiry and account data to respond to requests, scope and deliver requested services, operate your
          dashboard, and protect our systems. We do not sell personal information.
        </p>
        <h2 className="!font-sans !text-xl !font-semibold">Security, cookies, and retention</h2>
        <p>
          Data is stored in secured databases with access limited to authorized roles. Account authentication uses
          hashed passwords and HttpOnly session cookies. Security tokens expire automatically after short windows
          (password reset links expire after 1 hour; email verification links expire after 24 hours).
        </p>
        <p>
          A fixed deletion schedule for inquiries, accounts, and logs has not yet been published. You can contact us at{' '}
          <a className="font-semibold text-accent underline" href={`mailto:${SITE.email}?subject=${encodeURIComponent('Privacy or deletion request')}`}>
            {SITE.email}
          </a>{' '}
          to ask what data is on file or request review and removal.
        </p>
        <h2 className="!font-sans !text-xl !font-semibold">Contact</h2>
        <p>
          Privacy questions and data requests:{' '}
          <a className="font-semibold text-accent underline" href={`mailto:${SITE.email}?subject=${encodeURIComponent('Privacy inquiry')}`}>
            {SITE.email}
          </a>
        </p>
      </Section>
    </>
  );
}
