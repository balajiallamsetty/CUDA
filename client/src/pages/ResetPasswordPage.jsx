import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../components/ui/Button';
import Container from '../components/layout/Container';
import { Input } from '../components/ui/Field';
import { useToast } from '../components/ui/Toast';
import * as api from '../services/api';
import PageMeta from '../components/common/PageMeta';
import { MIN_PASSWORD_LENGTH } from '@vignak/shared';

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
  const { push } = useToast();
  const [password, setPassword] = useState('');
  const [token, setToken] = useState('');

  useEffect(() => {
    setToken(rememberedToken());
    if (typeof window !== 'undefined' && window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  }, []);

  async function onSubmit(e) {
    e.preventDefault();
    try {
      await api.resetPassword({ token, password });
      if (typeof window !== 'undefined') {
        sessionStorage.removeItem(RESET_TOKEN_KEY);
        window.history.replaceState(null, '', window.location.pathname);
      }
      push('Password updated. Please sign in.', 'success');
      navigate('/login');
    } catch (err) {
      push(err.message, 'error');
    }
  }

  return (
    <Container narrow>
      <PageMeta title="Reset password" path="/reset-password" />
      <div style={{ padding: '4rem 0' }}>
        <h1>Reset password</h1>
        <form className="stack" onSubmit={onSubmit}>
          <Input
            label={`New password (min ${MIN_PASSWORD_LENGTH} characters)`}
            type="password"
            name="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={MIN_PASSWORD_LENGTH}
          />
          <Button type="submit" disabled={!token}>Update password</Button>
        </form>
        {!token && <p>Missing reset token.</p>}
        <p style={{ marginTop: '1rem' }}><Link to="/login">Back to login</Link></p>
      </div>
    </Container>
  );
}
