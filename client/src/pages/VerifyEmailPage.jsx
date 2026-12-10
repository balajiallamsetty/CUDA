import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import * as api from '../services/api';
import Button from '../components/ui/Button';
import Logo from '../components/brand/Logo';
import PageMeta from '../components/common/PageMeta';
import { Loading } from '../components/ui/Loading';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/ui/Toast';

export const VERIFY_TOKEN_KEY = 'cuda.verifyToken';

function readTokenFromLocation() {
  if (typeof window === 'undefined') return '';
  const hash = window.location.hash.replace(/^#/, '');
  const fromHash = new URLSearchParams(hash).get('token') || new URLSearchParams(hash).get('verify');
  const fromSearch = new URLSearchParams(window.location.search).get('token');
  const found = fromHash || fromSearch || '';
  if (found) {
    sessionStorage.setItem(VERIFY_TOKEN_KEY, found);
  }
  return found || sessionStorage.getItem(VERIFY_TOKEN_KEY) || '';
}

export default function VerifyEmailPage() {
  const { user, loading: authLoading, refresh } = useAuth();
  const { push } = useToast();
  const [token] = useState(() => readTokenFromLocation());
  const [status, setStatus] = useState('idle'); // idle | verifying | verified | already | error | missing
  const [errorMsg, setErrorMsg] = useState('');
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const submittedRef = useRef(false);

  useEffect(() => {
    if (typeof window !== 'undefined' && (window.location.hash || window.location.search.includes('token='))) {
      window.history.replaceState(null, '', window.location.pathname);
    }
  }, []);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = setTimeout(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  useEffect(() => {
    if (authLoading) return;
    if (!token) {
      setStatus(user?.emailVerifiedAt ? 'already' : 'missing');
      return;
    }
    if (!user) {
      setStatus('needs_login');
      return;
    }
    if (submittedRef.current) return;
    submittedRef.current = true;
    setStatus('verifying');

    api.confirmEmailVerification(token)
      .then(async (res) => {
        sessionStorage.removeItem(VERIFY_TOKEN_KEY);
        await refresh();
        setStatus(res?.data?.alreadyVerified ? 'already' : 'verified');
      })
      .catch((err) => {
        sessionStorage.removeItem(VERIFY_TOKEN_KEY);
        setErrorMsg(err.message || 'Invalid or expired verification link.');
        setStatus('error');
      });
  }, [authLoading, token, user, refresh]);

  async function handleResend() {
    if (cooldown > 0 || resending) return;
    setResending(true);
    try {
      const res = await api.requestEmailVerification();
      push(res.message || 'Verification email sent.', 'success');
      setCooldown(res.data?.cooldownSeconds || 60);
    } catch (err) {
      const retrySec = err.details?.[0]?.retryAfterSeconds;
      if (retrySec) setCooldown(retrySec);
      push(err.message || 'Unable to send verification email', 'error');
    } finally {
      setResending(false);
    }
  }

  return (
    <div className="min-h-screen min-h-[100dvh] bg-surface px-4 py-12 sm:py-16">
      <PageMeta title="Verify email" description="Verify your email address for CUDA Solutions." path="/verify-email" noIndex />
      <main id="main-content" tabIndex={-1} className="mx-auto max-w-md rounded-xl border border-line bg-white p-6 shadow-soft sm:p-8">
        <Link to="/" className="mb-6 inline-block" aria-label="CUDA Solutions home">
          <Logo />
        </Link>
        <p className="eyebrow">Account verification</p>
        <h1 className="!text-3xl">Email verification</h1>

        {(authLoading || status === 'verifying') && (
          <div className="py-6">
            <Loading label="Verifying your email address…" />
          </div>
        )}

        {!authLoading && status === 'needs_login' && (
          <div className="mt-4 space-y-4">
            <p className="text-sm text-slate-vignak">
              Sign in to your CUDA Solutions account to complete email verification for your session.
            </p>
            <Button as={Link} to="/login?next=%2Fverify-email" className="w-full">
              Sign in to verify email
            </Button>
          </div>
        )}

        {status === 'verified' && (
          <div className="mt-4 space-y-4">
            <div className="rounded-lg border border-success/30 bg-emerald-50 p-4 text-sm text-ink">
              <p className="m-0 font-semibold text-success">Your email address is now verified.</p>
              <p className="mt-1 mb-0 text-slate-vignak">
                Account updates and notifications can now be sent to {user?.email}.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button as={Link} to="/dashboard">Go to dashboard</Button>
              <Button as={Link} to="/dashboard/profile" variant="secondary">View profile</Button>
            </div>
          </div>
        )}

        {status === 'already' && (
          <div className="mt-4 space-y-4">
            <div className="rounded-lg border border-line bg-surface p-4 text-sm text-ink">
              <p className="m-0 font-semibold">Your email address is already verified.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button as={Link} to="/dashboard">Go to dashboard</Button>
              <Button as={Link} to="/dashboard/profile" variant="secondary">View profile</Button>
            </div>
          </div>
        )}

        {status === 'missing' && (
          <div className="mt-4 space-y-4">
            <p className="text-sm text-slate-vignak">
              No verification token was found in this link. Open the full link from your verification email or request a new one below.
            </p>
            {user ? (
              <div className="flex flex-wrap gap-3">
                <Button onClick={handleResend} disabled={resending || cooldown > 0}>
                  {resending ? 'Sending…' : cooldown > 0 ? `Resend in ${cooldown}s` : 'Send verification email'}
                </Button>
                <Button as={Link} to="/dashboard/profile" variant="secondary">Go to profile</Button>
              </div>
            ) : (
              <Button as={Link} to="/login">Log in</Button>
            )}
          </div>
        )}

        {status === 'error' && (
          <div className="mt-4 space-y-4">
            <div className="rounded-lg border border-danger/30 bg-danger-soft p-4 text-sm text-danger">
              <p className="m-0 font-semibold">Verification could not be completed</p>
              <p className="mt-1 mb-0">{errorMsg}</p>
            </div>
            {user ? (
              <div className="flex flex-wrap gap-3">
                <Button onClick={handleResend} disabled={resending || cooldown > 0}>
                  {resending ? 'Sending…' : cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend verification email'}
                </Button>
                <Button as={Link} to="/dashboard/profile" variant="secondary">Go to profile</Button>
              </div>
            ) : (
              <Button as={Link} to="/login">Log in</Button>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
