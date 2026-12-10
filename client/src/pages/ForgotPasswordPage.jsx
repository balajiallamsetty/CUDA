import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Button from '../components/ui/Button';
import { Input } from '../components/ui/Field';
import Logo from '../components/brand/Logo';
import PageMeta from '../components/common/PageMeta';
import { useToast } from '../components/ui/Toast';
import * as api from '../services/api';
import { validateEmail, validateRequired } from '../utils/validation';

export default function ForgotPasswordPage() {
  const { push } = useToast();
  const location = useLocation();
  const isAdminFlow = location.pathname.startsWith('/admin');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    const emailError = validateRequired(email, 'Email') || (!validateEmail(email) ? 'Enter a valid email address' : '');
    if (emailError) {
      setError(emailError);
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const res = await api.forgotPassword({ email });
      setDone(true);
      push(res.message, 'success');
    } catch (err) {
      push(err.message || 'Unable to send reset request', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen min-h-[100dvh] bg-surface px-4 py-12 sm:py-16">
      <PageMeta
        title="Forgot password"
        description="Request a password reset link for your CUDA Solutions account."
        path={location.pathname}
        noIndex
      />
      <main id="main-content" tabIndex={-1} className="mx-auto max-w-md rounded-xl border border-line bg-white p-6 shadow-soft sm:p-8">
        <Link to="/" className="mb-6 inline-block" aria-label="CUDA Solutions home">
          <Logo />
        </Link>
        <p className="eyebrow">Account recovery</p>
        <h1 className="!text-3xl">Forgot password</h1>
        <p className="lead mb-6">Enter your email address and we will send password reset instructions if an account exists.</p>
        {done ? (
          <div className="rounded-lg border border-line bg-surface p-4 text-sm text-ink">
            <p className="m-0 font-semibold">Check your inbox</p>
            <p className="mt-2 mb-0 text-muted">
              If an account matches that email, we sent a reset link. Check your spam folder if it does not arrive within a few minutes.
            </p>
          </div>
        ) : (
          <form className="flex flex-col gap-4" onSubmit={onSubmit} noValidate>
            <Input
              label="Email"
              type="email"
              name="email"
              autoComplete="email"
              inputMode="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError('');
              }}
              error={error}
              required
            />
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Sending…' : 'Send reset link'}
            </Button>
          </form>
        )}
        <p className="mt-5 border-t border-line-soft pt-4 text-sm text-muted">
          <Link to={isAdminFlow ? '/admin/login' : '/login'} className="font-semibold text-accent underline">
            Back to log in
          </Link>
        </p>
      </main>
    </div>
  );
}
