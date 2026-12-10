import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { SERVICE_SLUGS } from '@vignak/shared';
import { NAV_LINKS, SITE } from '../../constants/site';
import { useAuth } from '../../context/AuthContext';
import { useDrawerA11y } from '../../hooks/useDrawerA11y';
import Logo from '../brand/Logo';
import Button from '../ui/Button';

const startGuestTo = `/register?next=${encodeURIComponent('/dashboard/requests/new')}&service=${SERVICE_SLUGS.PROJECT_ASSISTANCE}`;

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

  useDrawerA11y({ open, onClose: close, containerRef: panelRef, triggerRef });

  const startTo = user ? `/dashboard/requests/new?service=${SERVICE_SLUGS.PROJECT_ASSISTANCE}` : startGuestTo;

  return (
    <header className="sticky top-0 z-[100] h-[72px] border-b border-line-soft/90 bg-surface/95 backdrop-blur-md">
      <div className="mx-auto flex h-full min-w-0 max-w-container items-center justify-between gap-2 px-[max(0.75rem,env(safe-area-inset-left))] sm:gap-4 sm:px-6">
        <Link to="/" className="shrink-0" onClick={close} aria-label={SITE.legalName}>
          <Logo />
        </Link>

        <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Primary">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                `inline-flex min-h-11 items-center rounded-md px-3 text-sm font-medium transition ${
                  isActive
                    ? 'bg-accent-soft text-accent-hover'
                    : 'text-slate-vignak hover:bg-accent/5 hover:text-ink'
                } ${link.to === '/project-assistance' ? 'font-semibold' : ''}`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex min-w-0 shrink-0 items-center gap-2">
          {user ? (
            <>
              <Button as={Link} to={isStaff ? '/admin/dashboard' : '/dashboard'} size="sm" variant="secondary" className="hidden sm:inline-flex">
                {isStaff ? 'Admin' : 'Dashboard'}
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
          <Button as={Link} to={startTo} size="sm">
            Start a project
          </Button>
          <button
            type="button"
            ref={triggerRef}
            className="inline-flex h-11 min-h-11 w-11 min-w-11 flex-col items-center justify-center gap-1.5 rounded-md border border-line bg-white lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((v) => !v)}
          >
            <span className="block h-0.5 w-4 bg-ink" aria-hidden="true" />
            <span className="block h-0.5 w-4 bg-ink" aria-hidden="true" />
            <span className="block h-0.5 w-4 bg-ink" aria-hidden="true" />
          </button>
        </div>
      </div>

      {open && (
        <div
          id="mobile-nav"
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className="fixed inset-x-0 bottom-0 top-[72px] z-50 overflow-y-auto border-t border-line-soft bg-surface p-5 lg:hidden"
        >
          <div className="mb-3 flex items-center justify-between border-b border-line-soft pb-3">
            <span className="text-sm font-semibold text-ink">Menu</span>
            <button
              type="button"
              onClick={close}
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md border border-line bg-white px-3 text-sm font-semibold text-ink hover:border-ink"
              aria-label="Close navigation menu"
            >
              Close
            </button>
          </div>
          <nav className="flex flex-col gap-2" aria-label="Mobile">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                onClick={close}
                className={({ isActive }) =>
                  `min-h-11 rounded-md px-3 py-3 font-semibold ${isActive ? 'bg-accent-soft text-accent-hover' : 'text-ink-soft'}`
                }
              >
                {link.label}
              </NavLink>
            ))}
            <NavLink
              to="/talks"
              onClick={close}
              className={({ isActive }) =>
                `min-h-11 rounded-md px-3 py-3 font-semibold ${isActive ? 'bg-accent-soft text-accent-hover' : 'text-ink-soft'}`
              }
            >
              Talks
            </NavLink>
            {!user && (
              <>
                <Button as={Link} to="/login" onClick={close} variant="secondary">Log in</Button>
                <Button as={Link} to={startGuestTo} onClick={close}>Start a project</Button>
                <Button as={Link} to="/register" onClick={close} variant="ghost">Create account</Button>
              </>
            )}
            {user && (
              <>
                <Button as={Link} to={startTo} onClick={close}>Start a project</Button>
                <Button as={Link} to={isStaff ? '/admin/dashboard' : '/dashboard'} onClick={close} variant="secondary">
                  {isStaff ? 'Admin' : 'Dashboard'}
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => {
                    close();
                    logout();
                  }}
                >
                  Log out
                </Button>
              </>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
