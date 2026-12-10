import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { ToastProvider } from '../components/ui/Toast';
import AdminDashboardPage from '../pages/admin/AdminDashboardPage';
import AdminShell from '../layouts/AdminShell';
import * as api from '../services/api';

const mockUseAuth = vi.fn();

vi.mock('../context/AuthContext', () => ({
  useAuth: () => mockUseAuth(),
}));

const EMPTY_STATS = {
  totalUsers: 0,
  newLeads: 0,
  totalLeads: 0,
  pendingInquiries: 0,
  pendingServiceRequests: 0,
  totalRequests: 0,
  activeProjects: 0,
  completedProjects: 0,
  overdueProjects: 0,
  overdueMilestones: 0,
  pendingQuotations: 0,
  confirmedRevenue: { count: 0, amount: 0 },
  outstandingPayments: { count: 0, amount: 0 },
  publishedPortfolio: 0,
  activeServices: 13,
  requestsByService: [],
  analytics: {
    dateRange: { range: 'all', from: null, to: null },
    monthlyRegistrations: [],
    monthlyRevenue: [],
    projectStatusBreakdown: [],
    projectCompletionTrend: [],
    leadConversionFunnel: [],
  },
  pendingActions: [],
  recentActivity: [],
};

describe('Admin dashboard & branding refinement', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    mockUseAuth.mockReturnValue({
      user: { name: 'CUDA Admin', role: 'SUPER_ADMIN' },
      loading: false,
      sessionError: false,
      isStaff: true,
      can: () => true,
      logout: vi.fn(),
    });
  });

  it('renders clean zero metrics and empty analytics states without fabricated numbers', async () => {
    vi.spyOn(api, 'getDashboardStats').mockResolvedValue({ data: EMPTY_STATS });

    render(
      <MemoryRouter>
        <ToastProvider>
          <AdminDashboardPage />
        </ToastProvider>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Operations dashboard' })).toBeInTheDocument();
    });
    expect(screen.getByText('No pending actions')).toBeInTheDocument();
    expect(screen.getByText('No recent operational events')).toBeInTheDocument();
    expect(screen.getByText('Active services')).toBeInTheDocument();
    expect(screen.getByText('Confirmed revenue')).toBeInTheDocument();
  });

  it('updates analytics date filter and hides financial cards for unauthorized roles', async () => {
    mockUseAuth.mockReturnValue({
      user: { name: 'Content User', role: 'CONTENT_MANAGER' },
      loading: false,
      sessionError: false,
      isStaff: true,
      can: (perm) => ['dashboard:read', 'projects:read'].includes(perm),
      logout: vi.fn(),
    });
    const spy = vi.spyOn(api, 'getDashboardStats').mockResolvedValue({
      data: {
        ...EMPTY_STATS,
        confirmedRevenue: null,
        outstandingPayments: null,
        pendingQuotations: null,
        analytics: { ...EMPTY_STATS.analytics, monthlyRevenue: null },
      },
    });

    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <ToastProvider>
          <AdminDashboardPage />
        </ToastProvider>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Business analytics' })).toBeInTheDocument();
    });
    expect(screen.queryByText('Confirmed revenue')).not.toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText('Date range'), '7d');
    await waitFor(() => {
      expect(spy).toHaveBeenCalledWith({ range: '7d' });
    });
  });

  it('renders grouped AdminShell navigation and collapsible desktop sidebar', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/admin/dashboard']}>
        <ToastProvider>
          <AdminShell />
        </ToastProvider>
      </MemoryRouter>,
    );

    expect(screen.getByText('Business Management')).toBeInTheDocument();
    expect(screen.getByText('Content Management')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Quotations' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Payments' })).toBeInTheDocument();

    const collapseBtn = screen.getByRole('button', { name: 'Collapse sidebar' });
    await user.click(collapseBtn);
    expect(screen.getByRole('button', { name: 'Expand sidebar' })).toBeInTheDocument();
  });

  it('verifies all referenced CUDA logo and favicon assets exist and icons.svg starter asset is gone', () => {
    const pub = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../public');
    for (const rel of [
      'favicon.ico',
      'favicon-16x16.png',
      'favicon-32x32.png',
      'favicon-48x48.png',
      'favicon.png',
      'apple-touch-icon.png',
      'brand/logo-horizontal.png',
      'brand/logo-horizontal-on-dark.png',
      'brand/mark.png',
      'brand/app-icon-dark.png',
    ]) {
      expect(fs.existsSync(path.join(pub, rel))).toBe(true);
    }
    expect(fs.existsSync(path.join(pub, 'icons.svg'))).toBe(false);
  });
});
