import { useState } from 'react';
import { Link } from 'react-router-dom';
import { SERVICE_SLUGS } from '@vignak/shared';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Container from '../components/layout/Container';
import Section from '../components/layout/Section';
import { Input, Textarea } from '../components/ui/Field';
import { useToast } from '../components/ui/Toast';
import { createContact } from '../services/api';
import { validateEmail, validateRequired } from '../utils/validation';
import { SITE, siteFullAddress, siteTelHref, siteWhatsAppHref } from '../constants/site';
import PageMeta from '../components/common/PageMeta';
import { useAuth } from '../context/AuthContext';

const initial = {
  name: '',
  email: '',
  phone: '',
  subject: '',
  message: '',
  company_website: '',
};

const startGuestTo = `/register?next=${encodeURIComponent('/dashboard/requests/new')}&service=${SERVICE_SLUGS.PROJECT_ASSISTANCE}`;

export default function ContactPage() {
  const { push } = useToast();
  const { user } = useAuth();
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const startTo = user
    ? `/dashboard/requests/new?service=${SERVICE_SLUGS.PROJECT_ASSISTANCE}`
    : startGuestTo;

  function onChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function onSubmit(e) {
    e.preventDefault();
    const next = {
      name: validateRequired(form.name, 'Name'),
      email: validateRequired(form.email, 'Email') || (!validateEmail(form.email) ? 'Enter a valid email' : ''),
      subject: validateRequired(form.subject, 'Subject'),
      message: validateRequired(form.message, 'Message'),
    };
    setErrors(next);
    if (Object.values(next).some(Boolean)) return;

    setSubmitting(true);
    try {
      await createContact(form);
      setDone(true);
      setForm(initial);
      push('Message sent successfully.', 'success');
    } catch (err) {
      if (err.details) {
        const mapped = {};
        err.details.forEach((d) => {
          mapped[d.field] = d.message;
        });
        setErrors(mapped);
      }
      push(err.message || 'Unable to send message.', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <PageMeta
        title="Contact"
        description={`Contact ${SITE.legalName} — ask a general question, or start a tracked project brief.`}
        path="/contact"
      />
      <section className="page-hero">
        <Container>
          <p className="eyebrow">Contact</p>
          <h1>Tell us what you are working on.</h1>
          <p className="lead">
            Choose a general question below, or start a tracked project brief if you are ready to scope a project.
          </p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-line bg-white p-4 shadow-soft">
              <h2 className="!font-sans !text-base !font-semibold">General question</h2>
              <p className="mt-1 text-sm text-slate-vignak">
                Use the form below for questions about eligibility, partnerships, or Talks.
              </p>
            </div>
            <div className="rounded-xl border border-line bg-white p-4 shadow-soft">
              <h2 className="!font-sans !text-base !font-semibold">Project brief</h2>
              <p className="mt-1 text-sm text-slate-vignak">
                Share your topic, stack preference, and timeline in your dashboard, or send an untracked brief.
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <Button as={Link} to={startTo} size="sm">Start a project</Button>
                <Link to="/start-project" className="text-sm font-semibold text-accent underline">
                  Untracked project inquiry
                </Link>
              </div>
            </div>
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-ink">
            <a className="inline-flex min-h-11 items-center font-medium underline hover:text-accent" href={`mailto:${SITE.email}`}>
              {SITE.email}
            </a>
            <a className="inline-flex min-h-11 items-center font-medium underline hover:text-accent" href={siteTelHref()}>
              {SITE.phone}
            </a>
            <a className="inline-flex min-h-11 items-center font-medium underline hover:text-accent" href={siteWhatsAppHref()} target="_blank" rel="noreferrer">
              WhatsApp
            </a>
            <span className="text-slate-vignak">{siteFullAddress()}</span>
          </div>
        </Container>
      </section>
      <Section>
        <div style={{ maxWidth: 640 }}>
          {done ? (
            <Card>
              <h3>Message received</h3>
              <p>Thank you. We will respond as soon as we can.</p>
              <div className="mt-4 flex flex-wrap gap-3">
                <Button onClick={() => setDone(false)} variant="secondary">Send another message</Button>
                <Button as={Link} to={startTo}>Start a project</Button>
              </div>
            </Card>
          ) : (
            <form className="stack" onSubmit={onSubmit} noValidate>
              <Input label="Name" name="name" autoComplete="name" value={form.name} onChange={onChange} error={errors.name} required />
              <Input label="Email" name="email" type="email" autoComplete="email" inputMode="email" value={form.email} onChange={onChange} error={errors.email} required />
              <Input label="Phone (optional)" name="phone" type="tel" autoComplete="tel" inputMode="tel" value={form.phone} onChange={onChange} error={errors.phone} />
              <Input label="Subject" name="subject" value={form.subject} onChange={onChange} error={errors.subject} required />
              <Textarea label="Message" name="message" value={form.message} onChange={onChange} error={errors.message} required />
              <input
                type="text"
                name="company_website"
                value={form.company_website}
                onChange={onChange}
                tabIndex={-1}
                autoComplete="off"
                className="sr-only"
                aria-hidden="true"
              />
              <p className="m-0 text-xs text-muted">
                By sending this message, you agree to our{' '}
                <Link to="/privacy" className="font-semibold text-accent underline">Privacy Policy</Link>.
              </p>
              <div>
                <Button type="submit" disabled={submitting}>
                  {submitting ? 'Sending…' : 'Send message'}
                </Button>
              </div>
            </form>
          )}
        </div>
      </Section>
    </>
  );
}
