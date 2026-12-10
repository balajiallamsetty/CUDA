import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { MIN_PASSWORD_LENGTH, MAX_PASSWORD_LENGTH } from '@vignak/shared';
import Button from '../components/ui/Button';
import { Input } from '../components/ui/Field';
import Logo from '../components/brand/Logo';
import PageMeta from '../components/common/PageMeta';
import { useToast } from '../components/ui/Toast';
import * as api from '../services/api';

const RESET_TOKEN_KEY = 'cuda.resetToken';

function tokenFromHash() {
  if (typeof window === 'undefined') return '';
  const hash = window.location.hash.replace(/^#/, '');
  const params = new URLSearchParams(hash);
  return params.get('token') || '';
}

/** Hash is removed on load. Keep the token for this tab so StrictMode and refresh still submit. */
function rememberedToken() {
  if (typeof window === 'undefined') return '';
  const fromHash = tokenFromHash();
  if (fromHash) sessionStorage.setItem(RESET_TOKEN_KEY, fromHash);
  return fromHash || sessionStorage.getItem(RESET_TOKEN_KEY) || '';
}

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { push } = useToast();
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [token, setToken] = useState('');
  const [error, setError] = useState('');
  const [confirmError, setConfirmError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setToken(rememberedToken());
    if (typeof window !== 'undefined' && window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  }, []);

  async function onSubmit(e) {
    e.preventDefault();
    if (!password || password.length < MIN_PASSWORD_LENGTH) {
      setError(`Password must be at least ${MIN_PASSWORD_LENGTH} characters`);
      return;
    }
    if (password.length > MAX_PASSWORD_LENGTH) {
      setError(`Password must be at most ${MAX_PASSWORD_LENGTH} characters`);
      return;
    }
    if (!passwordConfirm) {
      setError('');
      setConfirmError('Please confirm your new password');
      return;
    }
    if (password !== passwordConfirm) {
      setError('');
      setConfirmError('Passwords do not match');
      return;
    }
    setError('');
    setConfirmError('');
    setSubmitting(true);
    try {
      await api.resetPassword({ token, password });
      if (typeof window !== 'undefined') {
        sessionStorage.removeItem(RESET_TOKEN_KEY);
        window.history.replaceState(null, '', window.location.pathname);
      }
      push('Password updated. Please sign in.', 'success');
      navigate(location.pathname.startsWith('/admin') ? '/admin/login' : '/login');
    } catch (err) {
      push(err.message || 'Unable to reset password', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen min-h-[100dvh] bg-surface px-4 py-12 sm:py-16">
      <PageMeta title="Reset password" path={location.pathname} noIndex />
      <main id="main-content" tabIndex={-1} className="mx-auto max-w-md rounded-xl border border-line bg-white p-6 shadow-soft sm:p-8">
        <Link to="/" className="mb-6 inline-block" aria-label="CUDA Solutions home">
          <Logo />
        </Link>
        <p className="eyebrow">Account recovery</p>
        <h1 className="!text-3xl">Reset password</h1>
        <p className="lead mb-6">Choose a new password for your CUDA Solutions account.</p>
        <form className="flex flex-col gap-4" onSubmit={onSubmit} noValidate>
          <Input
            label="New password"
            type="password"
            name="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (error) setError('');
            }}
            error={error}
            hint={`At least ${MIN_PASSWORD_LENGTH} characters. Passphrases and spaces are supported.`}
            required
            minLength={MIN_PASSWORD_LENGTH}
            maxLength={MAX_PASSWORD_LENGTH}
          />
          <Input
            label="Confirm new password"
            type="password"
            name="passwordConfirm"
            autoComplete="new-password"
            value={passwordConfirm}
            onChange={(e) => {
              setPasswordConfirm(e.target.value);
              if (confirmError) setConfirmError('');
            }}
            error={confirmError}
            required
          />
          <Button type="submit" disabled={!token || submitting}>
            {submitting ? 'Updating…' : 'Update password'}
          </Button>
        </form>
        {!token && (
          <p className="mt-4 rounded-md border border-danger/30 bg-danger-soft p-3 text-sm text-danger">
            Missing reset token. Request a new link from{' '}
            <Link to={location.pathname.startsWith('/admin') ? '/admin/forgot-password' : '/forgot-password'} className="font-semibold underline">
              Forgot password
            </Link>.
          </p>
        )}
        <p className="mt-5 border-t border-line-soft pt-4 text-sm text-muted">
          <Link to={location.pathname.startsWith('/admin') ? '/admin/login' : '/login'} className="font-semibold text-accent underline">
            Back to log in
          </Link>
        </p>
      </main>
    </div>
  );
}
