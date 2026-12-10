import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LEAD_SERVICE_VALUES,
  ORGANIZATION_TYPE_VALUES,
  CONTACT_METHOD_VALUES,
  BUDGET_RANGES,
  TIMELINE_OPTIONS,
  SERVICE_SLUGS,
} from '@vignak/shared';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Container from '../components/layout/Container';
import Section from '../components/layout/Section';
import { Input, Textarea, Select } from '../components/ui/Field';
import { useToast } from '../components/ui/Toast';
import { createLead } from '../services/api';
import { validateEmail, validateRequired } from '../utils/validation';
import PageMeta from '../components/common/PageMeta';
import { useAuth } from '../context/AuthContext';

const initial = {
  name: '',
  email: '',
  phone: '',
  organization: '',
  organizationType: '',
  service: '',
  description: '',
  budget: '',
  timeline: '',
  preferredContactMethod: '',
  company_website: '',
};

export default function StartProjectPage() {
  const { push } = useToast();
  const { user } = useAuth();
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  function onChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function onSubmit(e) {
    e.preventDefault();
    const next = {
      name: validateRequired(form.name, 'Name'),
      email: validateRequired(form.email, 'Email') || (!validateEmail(form.email) ? 'Enter a valid email' : ''),
      service: validateRequired(form.service, 'Service'),
      description: validateRequired(form.description, 'Description'),
    };
    setErrors(next);
    if (Object.values(next).some(Boolean)) return;

    setSubmitting(true);
    try {
      await createLead(form);
      setDone(true);
      setForm(initial);
      push('General inquiry submitted.', 'success');
    } catch (err) {
      if (err.details) {
        const mapped = {};
        err.details.forEach((d) => {
          mapped[d.field] = d.message;
        });
        setErrors(mapped);
      }
      push(err.message || 'Unable to submit inquiry.', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  const trackedTo = user
    ? `/dashboard/requests/new?service=${SERVICE_SLUGS.PROJECT_ASSISTANCE}`
    : `/register?next=${encodeURIComponent('/dashboard/requests/new')}&service=${SERVICE_SLUGS.PROJECT_ASSISTANCE}`;

  return (
    <>
      <PageMeta
        title="General Inquiry"
        description="Send a general inquiry to CUDA Solutions. For tracked Project Assistance, create an account and submit a service request."
        path="/start-project"
      />
      <section className="page-hero">
        <Container>
          <p className="eyebrow">General inquiry</p>
          <h1>Share a brief. We will follow up.</h1>
          <p className="lead">
            This form is a general inquiry — it is not a tracked dashboard request. For Project Assistance with status updates, start a tracked request instead.
          </p>
          <div className="mt-4">
            <Button as={Link} to={trackedTo} variant="secondary">Start a tracked request</Button>
          </div>
        </Container>
      </section>
      <Section>
        <div style={{ maxWidth: 720 }}>
          {done ? (
            <Card>
              <h3>Inquiry received</h3>
              <p className="font-semibold text-ink">This is a general inquiry (not tracked).</p>
              <p>
                Thank you. A CUDA Solutions team member will follow up using your preferred contact method. You will not see this inquiry in your dashboard.
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <Button as={Link} to="/register">Create account</Button>
                <Button as={Link} to={trackedTo} variant="secondary">Start tracked request</Button>
                <Button as={Link} to="/contact" variant="ghost">Contact</Button>
              </div>
              <Button className="mt-4" onClick={() => setDone(false)} variant="ghost">Submit another inquiry</Button>
            </Card>
          ) : (
            <form className="stack" onSubmit={onSubmit} noValidate>
              <div className="grid-2">
                <Input label="Name" name="name" autoComplete="name" value={form.name} onChange={onChange} error={errors.name} required />
                <Input label="Email" name="email" type="email" autoComplete="email" inputMode="email" value={form.email} onChange={onChange} error={errors.email} required />
              </div>
              <div className="grid-2">
                <Input label="Phone (optional)" name="phone" type="tel" autoComplete="tel" inputMode="tel" value={form.phone} onChange={onChange} />
                <Input label="Organization (optional)" name="organization" autoComplete="organization" value={form.organization} onChange={onChange} />
              </div>
              <div className="grid-2">
                <Select label="Organization type (optional)" name="organizationType" value={form.organizationType} onChange={onChange}>
                  <option value="">Select…</option>
                  {ORGANIZATION_TYPE_VALUES.map((v) => (
                    <option key={v} value={v}>{v}</option>
                  ))}
                </Select>
                <Select label="Service" name="service" value={form.service} onChange={onChange} error={errors.service} required>
                  <option value="">Select…</option>
                  {LEAD_SERVICE_VALUES.map((v) => (
                    <option key={v} value={v}>{v}</option>
                  ))}
                </Select>
              </div>
              <Textarea
                label="Description"
                name="description"
                value={form.description}
                onChange={onChange}
                error={errors.description}
                required
                hint="Goals, audience, timeline constraints, and anything we should know."
              />
              <div className="grid-2">
                <Select label="Budget (optional)" name="budget" value={form.budget} onChange={onChange}>
                  <option value="">Select…</option>
                  {BUDGET_RANGES.map((v) => (
                    <option key={v} value={v}>{v}</option>
                  ))}
                </Select>
                <Select label="Timeline (optional)" name="timeline" value={form.timeline} onChange={onChange}>
                  <option value="">Select…</option>
                  {TIMELINE_OPTIONS.map((v) => (
                    <option key={v} value={v}>{v}</option>
                  ))}
                </Select>
              </div>
              <Select
                label="Preferred contact method (optional)"
                name="preferredContactMethod"
                value={form.preferredContactMethod}
                onChange={onChange}
              >
                <option value="">Select…</option>
                {CONTACT_METHOD_VALUES.map((v) => (
                  <option key={v} value={v}>{v}</option>
                ))}
              </Select>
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
                By submitting this inquiry, you agree to our{' '}
                <Link to="/privacy" className="font-semibold text-accent underline">Privacy Policy</Link>.
              </p>
              <Button type="submit" disabled={submitting}>
                {submitting ? 'Submitting…' : 'Submit general inquiry'}
              </Button>
            </form>
          )}
        </div>
      </Section>
    </>
  );
}
