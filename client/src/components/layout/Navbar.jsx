import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { SERVICE_SLUGS } from '@vignak/shared';
import { NAV_LINKS, SITE } from '../../constants/site';
import { useAuth } from '../../context/AuthContext';
import { useDrawerA11y } from '../../hooks/useDrawerA11y';
import Logo from '../brand/Logo';
import Button from '../ui/Button';

const startGuestTo = `/register?next=${encodeURIComponent('/dashboard/requests/new')}&service=${SERVICE_SLUGS.PROJECT_ASSISTANCE}`;

function MenuIcon({ open }) {
  if (open) {
    return (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
        <path d="M6 6l12 12M18 6L6 18" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, isStaff, logout } = useAuth();
  const location = useLocation();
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

  const startTo = user ? `/dashboard/requests/new?service=${SERVICE_SLUGS.PROJECT_ASSISTANCE}` : startGuestTo;
  const dashboardTo = isStaff ? '/admin/dashboard' : '/dashboard';
  const dashboardLabel = isStaff ? 'Admin' : 'Dashboard';

  return (
    <>
      <header className="sticky top-0 z-[100] h-16 border-b border-line bg-white/95 backdrop-blur-md sm:h-[72px]">
        <div className="mx-auto flex h-full min-w-0 max-w-container items-center justify-between gap-2 pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))] sm:gap-4 sm:px-6">
          <Link to="/" className="min-w-0 shrink-0 py-1" onClick={close} aria-label={SITE.legalName}>
            <Logo />
          </Link>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  `inline-flex min-h-11 items-center rounded-md px-3 text-sm font-medium transition ${
                    isActive
                      ? 'bg-accent-soft text-accent-hover font-semibold'
                      : 'text-slate-vignak hover:bg-line-soft/70 hover:text-ink'
                  } ${link.to === '/project-assistance' ? 'font-semibold' : ''}`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex min-w-0 shrink-0 items-center gap-1.5 sm:gap-2">
            {user ? (
              <>
                <Button as={Link} to={dashboardTo} size="sm" variant="secondary" className="hidden sm:inline-flex">
                  {dashboardLabel}
                </Button>
                <Button size="sm" variant="ghost" onClick={() => logout()} className="hidden sm:inline-flex">
                  Log out
                </Button>
              </>
            ) : (
              <Button as={Link} to="/login" size="sm" variant="secondary" className="hidden sm:inline-flex">
                Log in
              </Button>
            )}
            <Button
              as={Link}
              to={startTo}
              size="sm"
              className="whitespace-nowrap !px-2.5 !text-[13px] xs:!px-3.5 sm:!text-sm"
            >
              Start a project
            </Button>
            <button
              type="button"
              ref={triggerRef}
              className="inline-flex h-11 min-h-11 w-11 min-w-11 shrink-0 items-center justify-center rounded-md border border-line bg-white text-ink transition hover:border-ink lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-nav"
              aria-label={open ? 'Close menu' : 'Open menu'}
              onClick={() => setOpen((v) => !v)}
            >
              <MenuIcon open={open} />
            </button>
          </div>
        </div>
      </header>

      {open && (
        <>
          <button
            type="button"
            data-drawer-backdrop=""
            className="fixed inset-0 z-[110] bg-ink/45 lg:hidden"
            aria-label="Close menu"
            onClick={close}
          />
          <div
            id="mobile-nav"
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="fixed inset-y-0 right-0 z-[120] flex w-[min(340px,90vw)] flex-col overscroll-contain border-l border-line bg-white shadow-lift lg:hidden"
          >
            <div className="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-line-soft px-4 pt-[env(safe-area-inset-top)] sm:h-[72px]">
              <Link to="/" onClick={close} aria-label={SITE.legalName} className="shrink-0">
                <Logo imgClassName="h-7 w-auto max-w-[140px] object-contain object-left" />
              </Link>
              <button
                type="button"
                onClick={close}
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md border border-line bg-white px-3 text-sm font-semibold text-ink hover:border-ink"
                aria-label="Close navigation menu"
              >
                Close
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
              <nav className="flex flex-col gap-1" aria-label="Mobile">
                {NAV_LINKS.map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    end={link.to === '/'}
                    onClick={close}
                    className={({ isActive }) =>
                      `flex min-h-11 items-center rounded-lg px-3.5 py-2.5 text-base font-medium transition ${
                        isActive
                          ? 'border-l-4 border-accent bg-accent-soft font-semibold text-accent-hover'
                          : 'text-ink-soft hover:bg-line-soft/60'
                      }`
                    }
                  >
                    {link.label}
                  </NavLink>
                ))}
              </nav>

              <div className="mt-5 border-t border-line-soft pt-5">
                {user ? (
                  <div className="flex flex-col gap-2.5">
                    <div className="rounded-lg bg-surface px-3.5 py-2.5">
                      <p className="m-0 text-sm font-semibold text-ink">{user.name}</p>
                      <p className="m-0 truncate text-xs text-muted">{user.email}</p>
                    </div>
                    <Button as={Link} to={startTo} onClick={close} className="w-full">
                      Start a project
                    </Button>
                    <Button as={Link} to={dashboardTo} onClick={close} variant="secondary" className="w-full">
                      {dashboardLabel}
                    </Button>
                    <Button
                      variant="ghost"
                      className="w-full"
                      onClick={() => {
                        close();
                        logout();
                      }}
                    >
                      Log out
                    </Button>
                  </div>
                ) : (
                  <div className="flex flex-col gap-2.5">
                    <Button as={Link} to={startGuestTo} onClick={close} className="w-full">
                      Start a project
                    </Button>
                    <Button as={Link} to="/login" onClick={close} variant="secondary" className="w-full">
                      Log in
                    </Button>
                    <Button as={Link} to="/register" onClick={close} variant="ghost" className="w-full">
                      Create account
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
}
