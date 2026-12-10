import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import HomePage from '../pages/HomePage';
import { AuthProvider } from '../context/AuthContext';
import { ToastProvider } from '../components/ui/Toast';
import * as api from '../services/api';

vi.mock('../services/api');

describe('HomePage', () => {
  beforeEach(() => {
    vi.mocked(api.getMe).mockRejectedValue(new Error('unauthenticated'));
    vi.mocked(api.getPublicProjects).mockResolvedValue({ data: [] });
  });

  it('renders student project assistance hero, single primary CTA, and illustrative labels', async () => {
    render(
      <MemoryRouter>
        <AuthProvider>
          <ToastProvider>
            <HomePage />
          </ToastProvider>
        </AuthProvider>
      </MemoryRouter>,
    );

    expect(document.title).toBe('Student Project Assistance | CUDA Solutions');
    expect(screen.getByText(/For B\.Tech, B\.E\. and M\.Tech students/i)).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        name: /build and present your final-year technical project/i,
      }),
    ).toBeInTheDocument();

    const heroCta = screen.getAllByRole('link', { name: 'Start a project' })[0];
    expect(heroCta).toHaveAttribute(
      'href',
      '/register?next=%2Fdashboard%2Frequests%2Fnew&service=project-assistance',
    );
    expect(screen.getAllByRole('link', { name: /explore project assistance/i }).length).toBeGreaterThan(0);
    expect(screen.queryByRole('link', { name: /create account/i })).not.toBeInTheDocument();
    expect(screen.getAllByText('Illustrative project').length).toBeGreaterThan(0);
  });
});
