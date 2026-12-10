import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { isStaffRole } from '@vignak/shared';
import Button from '../components/ui/Button';
import { Input } from '../components/ui/Field';
import Logo from '../components/brand/Logo';
import PageMeta from '../components/common/PageMeta';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/ui/Toast';
import { validateEmail, validateRequired } from '../utils/validation';

export default function AdminLoginPage() {
  const { login } = useAuth();
  const { push } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    const fieldErrors = {
      email: validateRequired(email, 'Email') || (!validateEmail(email) ? 'Enter a valid email address' : ''),
      password: validateRequired(password, 'Password'),
    };
    setErrors(fieldErrors);
    if (Object.values(fieldErrors).some(Boolean)) return;

    setSubmitting(true);
    try {
      const user = await login(email, password);
      if (!isStaffRole(user.role)) {
        push('This account does not have admin access.', 'error');
        return;
      }
      push('Welcome back.', 'success');
      navigate(location.state?.from || '/admin/dashboard', { replace: true });
    } catch (err) {
      push(err.message || 'Login failed', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen min-h-[100dvh] bg-surface px-4 py-12 sm:py-16">
      <PageMeta title="Admin sign in" description="Operations sign in for CUDA Solutions staff." path="/admin/login" noIndex />
      <main id="main-content" tabIndex={-1} className="mx-auto max-w-md rounded-xl border border-line bg-white p-6 shadow-soft sm:p-8">
        <Link to="/" className="mb-6 inline-block" aria-label="CUDA Solutions home">
          <Logo />
        </Link>
        <p className="eyebrow">Operations</p>
        <h1 className="!text-3xl">Sign in</h1>
        <p className="lead mb-6">Staff access for the CUDA Solutions operations dashboard.</p>
        <form className="flex flex-col gap-4" onSubmit={onSubmit} noValidate>
          <Input
            label="Email"
            type="email"
            name="email"
            autoComplete="username"
            inputMode="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (errors.email) setErrors((p) => ({ ...p, email: '' }));
            }}
            error={errors.email}
            required
          />
          <Input
            label="Password"
            type="password"
            name="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (errors.password) setErrors((p) => ({ ...p, password: '' }));
            }}
            error={errors.password}
            required
          />
          <div className="flex items-center justify-between text-sm">
            <Link to="/admin/forgot-password" className="font-medium text-accent underline">Forgot password?</Link>
          </div>
          <Button type="submit" disabled={submitting} className="w-full">
            {submitting ? 'Signing in…' : 'Sign in'}
          </Button>
        </form>
        <p className="mt-5 border-t border-line-soft pt-4 text-sm text-muted">
          <Link to="/" className="font-semibold text-accent underline">Back to site</Link>
        </p>
      </main>
    </div>
  );
}
