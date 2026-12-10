import { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  CUSTOMER_TYPE_VALUES,
  CUSTOMER_TYPE_LABELS,
  CUSTOMER_TYPES,
  SERVICE_SLUGS,
  SERVICE_CATALOG,
  MIN_PASSWORD_LENGTH,
  MAX_PASSWORD_LENGTH,
} from '@vignak/shared';
import Button from '../components/ui/Button';
import { Input, Select } from '../components/ui/Field';
import Logo from '../components/brand/Logo';
import PageMeta from '../components/common/PageMeta';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/ui/Toast';
import { buildPostAuthPath } from '../utils/safeRedirect';
import { validateEmail, validateRequired } from '../utils/validation';

const initial = {
  name: '',
  email: '',
  phone: '',
  password: '',
  passwordConfirm: '',
  institution: '',
  course: '',
  year: '',
  customerType: CUSTOMER_TYPES.STUDENT,
};

function describeStrength(password) {
  if (!password) return null;
  if (password.length < MIN_PASSWORD_LENGTH) {
    return { label: `Needs at least ${MIN_PASSWORD_LENGTH} characters`, pct: 25, tone: 'bg-danger' };
  }
  if (password.length >= 14 || (password.length >= 10 && /\s/.test(password))) {
    return { label: 'Strong passphrase', pct: 100, tone: 'bg-success' };
  }
  if (password.length >= 10) {
    return { label: 'Good length', pct: 75, tone: 'bg-success' };
  }
  return { label: 'Meets minimum length', pct: 55, tone: 'bg-accent' };
}

export default function RegisterPage() {
  const { register } = useAuth();
  const { push } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const next = searchParams.get('next');
  const service = searchParams.get('service');
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const strength = useMemo(() => describeStrength(form.password), [form.password]);

  function onChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  }

  async function onSubmit(e) {
    e.preventDefault();
    const fieldErrors = {
      name: validateRequired(form.name, 'Full name'),
      email: validateRequired(form.email, 'Email') || (!validateEmail(form.email) ? 'Enter a valid email address' : ''),
      password: !form.password
        ? 'Password is required'
        : form.password.length < MIN_PASSWORD_LENGTH
          ? `Password must be at least ${MIN_PASSWORD_LENGTH} characters`
          : form.password.length > MAX_PASSWORD_LENGTH
            ? `Password must be at most ${MAX_PASSWORD_LENGTH} characters`
            : '',
      passwordConfirm: !form.passwordConfirm
        ? 'Please confirm your password'
        : form.password !== form.passwordConfirm
          ? 'Passwords do not match'
          : '',
    };
    setErrors(fieldErrors);
    const firstError = Object.values(fieldErrors).find(Boolean);
    if (firstError) {
      push(firstError, 'error');
      return;
    }

    setSubmitting(true);
    try {
      await register(form);
      push('Account created. Welcome to CUDA Solutions.', 'success');
      const dest = buildPostAuthPath({
        next,
        service: service || SERVICE_SLUGS.PROJECT_ASSISTANCE,
      });
      navigate(dest, { replace: true });
    } catch (err) {
      if (err.details?.length) {
        const mapped = {};
        err.details.forEach((d) => {
          if (d.field) mapped[d.field] = d.message;
        });
        setErrors((prev) => ({ ...prev, ...mapped }));
      }
      push(err.message || 'Registration failed', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  const selectedService = useMemo(
    () => (service ? SERVICE_CATALOG.find((s) => s.slug === service) : null),
    [service],
  );

  const serviceHint = service
    ? `An account lets you submit and track your request. Right after creating your account, you will go straight to the ${selectedService?.title || 'selected service'} brief form.`
    : 'Create an account to submit a tracked project request and follow progress in your dashboard.';

  return (
    <div className="min-h-screen min-h-[100dvh] bg-surface px-4 py-10 sm:py-16">
      <PageMeta
        title="Create Account"
        description="Create a CUDA Solutions account to submit project assistance requests and track status."
        path="/register"
        noIndex
      />
      <main id="main-content" tabIndex={-1} className="mx-auto max-w-xl rounded-xl border border-line bg-white p-6 shadow-soft sm:p-8">
        <Link to="/" className="mb-6 inline-block" aria-label="CUDA Solutions home">
          <Logo />
        </Link>
        <p className="eyebrow">Get started</p>
        <h1 className="!text-3xl">Create your account</h1>
        <p className="lead mb-6">{serviceHint}</p>
        <form className="grid gap-4 sm:grid-cols-2" onSubmit={onSubmit} noValidate>
          <Input
            className="sm:col-span-2"
            label="Full name"
            name="name"
            autoComplete="name"
            value={form.name}
            onChange={onChange}
            error={errors.name}
            required
          />
          <Input
            className="sm:col-span-2"
            label="Email"
            type="email"
            name="email"
            autoComplete="email"
            inputMode="email"
            value={form.email}
            onChange={onChange}
            error={errors.email}
            required
          />
          <Select className="sm:col-span-2" label="I am a" name="customerType" value={form.customerType} onChange={onChange}>
            {CUSTOMER_TYPE_VALUES.map((t) => (
              <option key={t} value={t}>{CUSTOMER_TYPE_LABELS[t]}</option>
            ))}
          </Select>
          <Input label="Phone (optional)" name="phone" type="tel" autoComplete="tel" inputMode="tel" value={form.phone} onChange={onChange} />
          <Input label="Institution / organization (optional)" name="institution" value={form.institution} onChange={onChange} />
          <Input label="Course (optional)" name="course" value={form.course} onChange={onChange} placeholder="B.Tech CSE" />
          <Select label="Year (optional)" name="year" value={form.year} onChange={onChange}>
            <option value="">Select year</option>
            <option value="4th Year">4th Year</option>
            <option value="M.Tech">M.Tech</option>
            <option value="Other">Other</option>
          </Select>
          <Input
            label="Password"
            type="password"
            name="password"
            value={form.password}
            onChange={onChange}
            error={errors.password}
            minLength={MIN_PASSWORD_LENGTH}
            maxLength={MAX_PASSWORD_LENGTH}
            required
            autoComplete="new-password"
            hint={`At least ${MIN_PASSWORD_LENGTH} characters. Passphrases and spaces are supported.`}
          />
          <Input
            label="Confirm password"
            type="password"
            name="passwordConfirm"
            autoComplete="new-password"
            value={form.passwordConfirm}
            onChange={onChange}
            error={errors.passwordConfirm}
            required
          />
          {strength && (
            <div className="sm:col-span-2 space-y-1.5" aria-live="polite">
              <div className="h-1.5 overflow-hidden rounded-full bg-line-soft">
                <div
                  className={`h-full transition-all ${strength.tone}`}
                  style={{ width: `${strength.pct}%` }}
                />
              </div>
              <p className="m-0 text-xs text-muted">{strength.label}</p>
            </div>
          )}
          <div className="sm:col-span-2 pt-1">
            <Button type="submit" disabled={submitting} className="w-full sm:w-auto">
              {submitting ? 'Creating account…' : 'Create Account'}
            </Button>
          </div>
          <p className="sm:col-span-2 m-0 text-xs text-muted">
            By creating an account, you agree to our{' '}
            <Link to="/privacy" className="font-semibold text-accent underline">Privacy Policy</Link>
            {' '}and{' '}
            <Link to="/terms" className="font-semibold text-accent underline">Terms of Use</Link>.
          </p>
        </form>
        <p className="mt-5 border-t border-line-soft pt-4 text-sm text-muted">
          Already have an account?{' '}
          <Link
            className="font-semibold text-accent underline"
            to={`/login${searchParams.toString() ? `?${searchParams.toString()}` : ''}`}
          >
            Log in
          </Link>
        </p>
      </main>
    </div>
  );
}
