import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import Navbar from '../components/layout/Navbar';
import { AuthProvider } from '../context/AuthContext';
import { ToastProvider } from '../components/ui/Toast';
import * as api from '../services/api';

vi.mock('../services/api');

function renderNavbar() {
  return render(
    <MemoryRouter>
      <AuthProvider>
        <ToastProvider>
          <Navbar />
        </ToastProvider>
      </AuthProvider>
    </MemoryRouter>,
  );
}

describe('Navbar', () => {
  beforeEach(() => {
    vi.mocked(api.getMe).mockRejectedValue(new Error('unauthenticated'));
  });

  it('renders primary navigation and CTA without empty Talks in top bar', () => {
    renderNavbar();

    expect(screen.getByAltText(/CUDA Solutions/i)).toBeInTheDocument();
    const primary = screen.getByRole('navigation', { name: 'Primary' });
    expect(primary).toBeVisible();
    expect(within(primary).getByRole('link', { name: 'Project Assistance' })).toBeInTheDocument();
    expect(within(primary).getByRole('link', { name: 'Services' })).toBeInTheDocument();
    expect(within(primary).getByRole('link', { name: 'Portfolio' })).toBeInTheDocument();
    expect(within(primary).queryByRole('link', { name: 'Talks' })).not.toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: 'Start a project' }).length).toBeGreaterThan(0);
  });

  it('closes mobile menu on Escape and via visible Close control, restoring focus and scroll', async () => {
    const user = userEvent.setup();
    renderNavbar();

    const trigger = screen.getByRole('button', { name: 'Open menu' });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');

    await user.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('dialog', { name: 'Menu' })).toBeInTheDocument();
    expect(document.body.style.overflow).toBe('hidden');

    await user.keyboard('{Escape}');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('dialog', { name: 'Menu' })).not.toBeInTheDocument();
    expect(document.body.style.overflow).toBe('');
    expect(trigger).toHaveFocus();

    // Immediately reopen and close via visible close button inside drawer
    await user.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    const closeBtn = screen.getByRole('button', { name: 'Close navigation menu' });
    await user.click(closeBtn);
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('dialog', { name: 'Menu' })).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });
});
