import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, Navigate, useLocation } from 'react-router-dom';
import { isStaffRole } from '@vignak/shared';
import { useAuth } from '../context/AuthContext';
import { useDrawerA11y } from '../hooks/useDrawerA11y';
import Button from '../components/ui/Button';
import Logo from '../components/brand/Logo';
import { dashboardNavForUser } from '../constants/site';
import * as api from '../services/api';

function DashboardNav({ links, onNavigate }) {
  return (
    <nav className="flex flex-col gap-1" aria-label="Dashboard">
      {links.map((link) => (
        <NavLink
          key={link.to}
          to={link.to}
          end={link.end}
          title={link.hint}
          aria-description={link.hint}
          onClick={onNavigate}
          className={({ isActive }) =>
            `min-h-11 rounded-md px-3 py-2.5 text-sm font-semibold ${
              isActive ? 'bg-accent-soft text-accent-hover' : 'text-slate-vignak hover:bg-line-soft'
            }`
          }
        >
          <span className="block">{link.label}</span>
          {link.hint && (
            <span className="mt-0.5 block text-xs font-medium leading-snug text-muted">{link.hint}</span>
          )}
        </NavLink>
      ))}
    </nav>
  );
}

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [overview, setOverview] = useState(null);
  const [open, setOpen] = useState(false);
  const panelRef = useRef(null);
  const triggerRef = useRef(null);
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = (e) => {
      if (e.matches) setOpen(false);
    };
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  useDrawerA11y({ open, onClose: close, containerRef: panelRef, triggerRef });

  useEffect(() => {
    if (!user || isStaffRole(user.role)) return undefined;
    let cancelled = false;
    api.getMyOverview()
      .then((res) => {
        if (!cancelled) setOverview(res.data);
      })
      .catch(() => {
        if (!cancelled) setOverview(null);
      });
    return () => { cancelled = true; };
  }, [user]);

  if (user && isStaffRole(user.role)) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  const links = dashboardNavForUser(user, overview);

  return (
    <div className="min-h-screen min-h-[100dvh] bg-surface">
      <header className="border-b border-line-soft bg-white">
        <div className="mx-auto flex max-w-container items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <Link to="/"><Logo /></Link>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-muted sm:inline">{user?.name}</span>
            <Button as={Link} to="/" size="sm" variant="ghost">Site</Button>
            <Button size="sm" variant="secondary" onClick={() => logout()}>Log out</Button>
            <button
              type="button"
              ref={triggerRef}
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md border border-line bg-white px-3 text-sm font-semibold lg:hidden"
              aria-expanded={open}
              aria-controls="dashboard-nav"
              aria-label={open ? 'Close menu' : 'Open menu'}
              onClick={() => setOpen((v) => !v)}
            >
              Menu
            </button>
          </div>
        </div>
      </header>
      <div className="mx-auto grid max-w-container gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[220px_1fr]">
        <aside className="hidden h-fit rounded-2xl border border-line-soft bg-white p-3 shadow-soft lg:block">
          <DashboardNav links={links} />
        </aside>
        {open && (
          <>
            <button
              type="button"
              data-drawer-backdrop=""
              className="fixed inset-0 z-40 bg-ink/45 lg:hidden"
              aria-label="Close menu"
              onClick={close}
            />
            <aside
              id="dashboard-nav"
              ref={panelRef}
              role="dialog"
              aria-modal="true"
              aria-label="Dashboard menu"
              className="fixed inset-y-0 left-0 z-50 w-[min(280px,86vw)] overflow-y-auto border-r border-line-soft bg-white p-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-lift lg:hidden"
            >
              <div className="mb-3 flex items-center justify-between border-b border-line-soft pb-3">
                <span className="text-sm font-semibold text-ink">Dashboard</span>
                <button
                  type="button"
                  onClick={close}
                  className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md border border-line bg-white px-3 text-sm font-semibold text-ink hover:border-ink"
                  aria-label="Close dashboard menu"
                >
                  Close
                </button>
              </div>
              <DashboardNav links={links} onNavigate={close} />
            </aside>
          </>
        )}
        <main id="main-content" className="min-w-0" tabIndex={-1}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
