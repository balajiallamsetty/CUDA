import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import * as api from '../../services/api';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { Input, Select } from '../../components/ui/Field';
import PageMeta from '../../components/common/PageMeta';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../components/ui/Toast';
import { CUSTOMER_TYPE_VALUES, CUSTOMER_TYPE_LABELS, CUSTOMER_TYPES } from '@vignak/shared';

const VERIFY_HASH_KEY = 'cuda.profileVerifyToken';

export default function ProfilePage() {
  const { user, refresh } = useAuth();
  const { push } = useToast();
  const location = useLocation();
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    institution: user?.institution || '',
    course: user?.course || '',
    year: user?.year || '',
    customerType: user?.customerType || CUSTOMER_TYPES.STUDENT,
  });
  const [submitting, setSubmitting] = useState(false);
  const [sendingVerify, setSendingVerify] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const verifySubmittedRef = useRef(false);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = setTimeout(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  useEffect(() => {
    const hash = location.hash.replace(/^#/, '');
    const fromHash = new URLSearchParams(hash).get('verify');
    if (fromHash) {
      sessionStorage.setItem(VERIFY_HASH_KEY, fromHash);
    }
    const token = fromHash || sessionStorage.getItem(VERIFY_HASH_KEY);
    if (!token || verifySubmittedRef.current) return;
    verifySubmittedRef.current = true;
    if (typeof window !== 'undefined' && window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    api.confirmEmailVerification(token)
      .then(async () => {
        sessionStorage.removeItem(VERIFY_HASH_KEY);
        await refresh();
        push('Email verified.', 'success');
      })
      .catch((err) => {
        sessionStorage.removeItem(VERIFY_HASH_KEY);
        push(err.message || 'Verification failed', 'error');
      });
  }, [location.hash, push, refresh]);

  function onChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function onSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.updateMyProfile(form);
      await refresh();
      push('Profile updated.', 'success');
    } catch (err) {
      push(err.message || 'Update failed', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  async function verifyEmail() {
    if (sendingVerify || cooldown > 0) return;
    setSendingVerify(true);
    try {
      const res = await api.requestEmailVerification();
      push(res.message || 'Check your email for a verification link.', 'success');
      setCooldown(res.data?.cooldownSeconds || 60);
    } catch (err) {
      const retrySec = err.details?.[0]?.retryAfterSeconds;
      if (retrySec) setCooldown(retrySec);
      push(err.message || 'Unable to send verification email', 'error');
    } finally {
      setSendingVerify(false);
    }
  }

  return (
    <div>
      <PageMeta title="Profile" path="/dashboard/profile" noIndex />
      <p className="eyebrow">Account</p>
      <h1 className="!text-3xl">Profile</h1>
      <p className="mb-3 text-sm text-muted">{user?.email}</p>

      <section className="mb-6 max-w-xl rounded-xl border border-line bg-white p-4 shadow-soft">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="text-sm font-semibold text-ink">Email verification</span>
            <Badge tone={user?.emailVerifiedAt ? 'success' : 'warn'}>
              {user?.emailVerifiedAt ? 'Verified' : 'Not verified'}
            </Badge>
          </div>
          {!user?.emailVerifiedAt && (
            <Button size="sm" variant="secondary" onClick={verifyEmail} disabled={sendingVerify || cooldown > 0}>
              {sendingVerify ? 'Sending…' : cooldown > 0 ? `Resend in ${cooldown}s` : 'Send verification email'}
            </Button>
          )}
        </div>
        {!user?.emailVerifiedAt && (
          <p className="mt-2 mb-0 text-xs text-muted">
            Verify your email to confirm account ownership and receive project updates. Check your spam folder if you do not see the message.
          </p>
        )}
      </section>

      <form className="grid max-w-xl gap-4 rounded-xl border border-line bg-white p-6 shadow-soft" onSubmit={onSubmit}>
        <Input label="Name" name="name" autoComplete="name" value={form.name} onChange={onChange} required />
        <Select label="Customer type" name="customerType" value={form.customerType} onChange={onChange}>
          {CUSTOMER_TYPE_VALUES.map((t) => (
            <option key={t} value={t}>{CUSTOMER_TYPE_LABELS[t]}</option>
          ))}
        </Select>
        <Input label="Phone" name="phone" type="tel" autoComplete="tel" inputMode="tel" value={form.phone} onChange={onChange} />
        <Input label="Institution" name="institution" autoComplete="organization" value={form.institution} onChange={onChange} />
        <Input label="Course" name="course" value={form.course} onChange={onChange} />
        <Select label="Year" name="year" value={form.year} onChange={onChange}>
          <option value="">Select year</option>
          <option value="4th Year">4th Year</option>
          <option value="M.Tech">M.Tech</option>
          <option value="Other">Other</option>
        </Select>
        <Button type="submit" disabled={submitting}>{submitting ? 'Saving…' : 'Save profile'}</Button>
      </form>
    </div>
  );
}
