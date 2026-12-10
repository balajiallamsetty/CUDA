import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Input } from '../components/ui/Field';
import RegisterPage from '../pages/RegisterPage';
import VerifyEmailPage from '../pages/VerifyEmailPage';
import TalksPage from '../pages/TalksPage';
import Navbar from '../components/layout/Navbar';
import { AuthProvider } from '../context/AuthContext';
import { ToastProvider } from '../components/ui/Toast';
import * as api from '../services/api';

vi.mock('../services/api');

function wrap(ui, initialEntries = ['/']) {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <AuthProvider>
        <ToastProvider>
          {ui}
        </ToastProvider>
      </AuthProvider>
    </MemoryRouter>,
  );
}

describe('A11Y-001 Field accessible name and hints', () => {
  it('separates label from hint and error via aria-describedby', () => {
    const { rerender } = render(
      <Input label="Password" name="password" type="password" hint="At least 8 characters." />,
    );
    const input = screen.getByLabelText('Password');
    expect(input).toHaveAccessibleName('Password');
    expect(input).toHaveAccessibleDescription('At least 8 characters.');

    rerender(
      <Input label="Password" name="password" type="password" error="Password is too short" />,
    );
    expect(input).toHaveAccessibleName('Password');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription('Password is too short');
  });
});

describe('Phase 3 RegisterPage 8-character password policy', () => {
  beforeEach(() => {
    vi.mocked(api.getMe).mockRejectedValue(new Error('unauthenticated'));
    vi.mocked(api.register).mockResolvedValue({
      data: {
        user: { id: 'u1', name: 'Asha', email: 'asha@example.test', role: 'USER' },
        permissions: [],
      },
    });
  });

  it('rejects 7-character password and accepts 8-character lowercase password', async () => {
    const user = userEvent.setup();
    wrap(<RegisterPage />, ['/register']);

    await user.type(screen.getByLabelText('Full name'), 'Asha Rao');
    await user.type(screen.getByLabelText('Email'), 'asha@example.test');
    await user.type(screen.getByLabelText('Password'), 'seven77');
    await user.type(screen.getByLabelText('Confirm password'), 'seven77');
    await user.click(screen.getByRole('button', { name: 'Create Account' }));

    expect(api.register).not.toHaveBeenCalled();
    expect(screen.getAllByText(/at least 8 characters/i).length).toBeGreaterThan(0);

    await user.clear(screen.getByLabelText('Password'));
    await user.clear(screen.getByLabelText('Confirm password'));
    await user.type(screen.getByLabelText('Password'), 'bluemoon');
    await user.type(screen.getByLabelText('Confirm password'), 'bluemoon');
    await user.click(screen.getByRole('button', { name: 'Create Account' }));

    await waitFor(() => expect(api.register).toHaveBeenCalledTimes(1));
  });
});

describe('Phase 2 VerifyEmailPage', () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  it('prompts sign in when unauthenticated with a token', async () => {
    vi.mocked(api.getMe).mockRejectedValue(new Error('unauthenticated'));
    window.history.replaceState(null, '', '/verify-email#token=abc123');
    wrap(<VerifyEmailPage />, ['/verify-email#token=abc123']);

    expect(await screen.findByRole('link', { name: /sign in to verify email/i })).toHaveAttribute(
      'href',
      '/login?next=%2Fverify-email',
    );
  });

  it('confirms verification when signed in', async () => {
    vi.mocked(api.getMe).mockResolvedValue({
      data: { user: { id: 'u1', name: 'Asha', email: 'asha@example.test', role: 'USER' }, permissions: [] },
    });
    vi.mocked(api.confirmEmailVerification).mockResolvedValue({
      data: { user: { id: 'u1', emailVerifiedAt: '2026-12-10T00:00:00Z' }, alreadyVerified: false },
    });
    window.history.replaceState(null, '', '/verify-email#token=validtoken123');
    wrap(<VerifyEmailPage />, ['/verify-email#token=validtoken123']);

    expect(await screen.findByText(/your email address is now verified/i)).toBeInTheDocument();
  });
});

describe('A11Y-002 & CRO-003 TalksPage empty state', () => {
  beforeEach(() => {
    vi.mocked(api.getMe).mockRejectedValue(new Error('unauthenticated'));
    vi.mocked(api.getPublicTalks).mockResolvedValue({ data: [] });
  });

  it('renders h1 followed by h2 empty state without skipped heading levels', async () => {
    wrap(<TalksPage />, ['/talks']);
    const h1 = await screen.findByRole('heading', { level: 1 });
    const h2 = await screen.findByRole('heading', { level: 2, name: /no talks scheduled yet/i });
    expect(h1).toBeInTheDocument();
    expect(h2).toBeInTheDocument();
    expect(screen.queryByRole('heading', { level: 3 })).not.toBeInTheDocument();
  });
});

describe('Phase 4 Mobile Navbar backdrop close', () => {
  beforeEach(() => {
    vi.mocked(api.getMe).mockRejectedValue(new Error('unauthenticated'));
  });

  it('closes drawer when backdrop is clicked', async () => {
    const user = userEvent.setup();
    wrap(<Navbar />);
    await user.click(screen.getByRole('button', { name: 'Open menu' }));
    expect(screen.getByRole('dialog', { name: 'Menu' })).toBeInTheDocument();
    const backdrop = document.querySelector('[data-drawer-backdrop]');
    expect(backdrop).toBeTruthy();
    await user.click(backdrop);
    expect(screen.queryByRole('dialog', { name: 'Menu' })).not.toBeInTheDocument();
  });
});
