import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, Navigate, useLocation } from 'react-router-dom';
import { PERMISSIONS } from '@vignak/shared';
import { useAuth } from '../context/AuthContext';
import { useDrawerA11y } from '../hooks/useDrawerA11y';
import SessionPending from '../components/auth/SessionPending';
import Logo from '../components/brand/Logo';
import Button from '../components/ui/Button';
import styles from './AdminShell.module.css';

function NavIcon({ name }) {
  const common = {
    viewBox: '0 0 24 24',
    width: 18,
    height: 18,
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.75,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': 'true',
    className: styles.navIcon,
  };
  switch (name) {
    case 'dashboard':
      return <svg {...common}><rect x="3" y="3" width="7" height="9" rx="1.5" /><rect x="14" y="3" width="7" height="5" rx="1.5" /><rect x="14" y="12" width="7" height="9" rx="1.5" /><rect x="3" y="16" width="7" height="5" rx="1.5" /></svg>;
    case 'assigned':
      return <svg {...common}><path d="M9 11l3 3L22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" /></svg>;
    case 'leads':
      return <svg {...common}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>;
    case 'inquiries':
      return <svg {...common}><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" /><polyline points="22,6 12,13 2,6" /></svg>;
    case 'requests':
      return <svg {...common}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /></svg>;
    case 'projects':
      return <svg {...common}><polygon points="12 2 2 7 12 12 22 7 12 2" /><polyline points="2 17 12 22 22 17" /><polyline points="2 12 12 17 22 12" /></svg>;
    case 'quotations':
      return <svg {...common}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M9 15h6" /><path d="M9 11h6" /></svg>;
    case 'payments':
      return <svg {...common}><rect x="2" y="5" width="20" height="14" rx="2" /><line x1="2" y1="10" x2="22" y2="10" /></svg>;
    case 'portfolio':
      return <svg {...common}><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><polyline points="21 15 16 10 5 21" /></svg>;
    case 'services':
      return <svg {...common}><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" /></svg>;
    case 'talks':
      return <svg {...common}><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>;
    case 'users':
      return <svg {...common}><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>;
    case 'settings':
      return <svg {...common}><line x1="4" y1="21" x2="4" y2="14" /><line x1="4" y1="10" x2="4" y2="3" /><line x1="12" y1="21" x2="12" y2="12" /><line x1="12" y1="8" x2="12" y2="3" /><line x1="20" y1="21" x2="20" y2="16" /><line x1="20" y1="12" x2="20" y2="3" /><line x1="1" y1="14" x2="7" y2="14" /><line x1="9" y1="8" x2="15" y2="8" /><line x1="17" y1="16" x2="23" y2="16" /></svg>;
    case 'profile':
    default:
      return <svg {...common}><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>;
  }
}

const NAV_GROUPS = [
  {
    title: 'Overview',
    items: [
      { to: '/admin/dashboard', label: 'Dashboard', icon: 'dashboard', permission: PERMISSIONS.DASHBOARD_READ },
      { to: '/admin/assigned-overview', label: 'Assigned work', icon: 'assigned', permission: PERMISSIONS.DASHBOARD_READ },
    ],
  },
  {
    title: 'Business Management',
    items: [
      { to: '/admin/leads', label: 'Leads', icon: 'leads', permission: PERMISSIONS.LEADS_READ },
      { to: '/admin/inquiries', label: 'Inquiries', icon: 'inquiries', permission: PERMISSIONS.INQUIRIES_READ },
      { to: '/admin/service-requests', label: 'Service requests', icon: 'requests', permission: PERMISSIONS.SERVICE_REQUESTS_READ },
      { to: '/admin/work-projects', label: 'Work projects', icon: 'projects', permission: PERMISSIONS.WORK_PROJECTS_READ },
      { to: '/admin/quotations', label: 'Quotations', icon: 'quotations', permission: PERMISSIONS.QUOTATIONS_READ },
      { to: '/admin/payments', label: 'Payments', icon: 'payments', permission: PERMISSIONS.PAYMENTS_READ },
    ],
  },
  {
    title: 'Content Management',
    items: [
      { to: '/admin/projects', label: 'Portfolio', icon: 'portfolio', permission: PERMISSIONS.PROJECTS_READ },
      { to: '/admin/service-definitions', label: 'Services', icon: 'services', permission: PERMISSIONS.SERVICES_READ },
      { to: '/admin/talks', label: 'Talks & events', icon: 'talks', permission: PERMISSIONS.TALKS_READ },
    ],
  },
  {
    title: 'User Management',
    items: [
      { to: '/admin/users', label: 'Users & roles', icon: 'users', permission: PERMISSIONS.USERS_READ },
    ],
  },
  {
    title: 'System',
    items: [
      { to: '/admin/settings', label: 'Settings', icon: 'settings', permission: PERMISSIONS.SETTINGS_READ },
      { to: '/dashboard/profile', label: 'Profile', icon: 'profile' },
    ],
  },
];

export default function AdminShell() {
  const { user, loading, sessionError, logout, can, isStaff } = useAuth();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const panelRef = useRef(null);
  const triggerRef = useRef(null);
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useDrawerA11y({ open, onClose: close, containerRef: panelRef, triggerRef });

  if (loading || sessionError || !user) {
    return <SessionPending loginTo="/admin/login" />;
  }

  if (!isStaff) {
    return <Navigate to="/" replace />;
  }

  const groups = NAV_GROUPS
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => !item.permission || can(item.permission)),
    }))
    .filter((group) => group.items.length > 0);

  return (
    <div className={`${styles.shell} ${collapsed ? styles.shellCollapsed : ''}`}>
      <aside
        id="admin-nav"
        ref={panelRef}
        role={open ? 'dialog' : undefined}
        aria-modal={open ? 'true' : undefined}
        aria-label="Admin menu"
        className={`${styles.sidebar} ${open ? styles.sidebarOpen : ''} ${collapsed ? styles.sidebarCollapsed : ''}`}
      >
        <div className={styles.brandRow}>
          <Link to="/admin/dashboard" className={styles.brandLink} onClick={close} aria-label="CUDA Solutions Admin">
            {collapsed ? (
              <Logo variant="mark" tone="light" imgClassName="h-8 w-8 object-contain" />
            ) : (
              <Logo tone="light" imgClassName="h-7 w-auto max-w-[155px] object-contain object-left" />
            )}
          </Link>
          <button
            type="button"
            className={styles.collapseBtn}
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? '»' : '«'}
          </button>
          <button
            type="button"
            className={styles.drawerCloseBtn}
            onClick={close}
            aria-label="Close menu"
          >
            ✕
          </button>
        </div>

        <nav className={styles.nav} aria-label="Admin">
          {groups.map((group) => (
            <div key={group.title} className={styles.navGroup}>
              {!collapsed && <p className={styles.groupTitle}>{group.title}</p>}
              {group.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  title={collapsed ? item.label : undefined}
                  className={({ isActive }) => `${styles.link} ${isActive ? styles.active : ''}`}
                  onClick={close}
                >
                  <NavIcon name={item.icon} />
                  {!collapsed && <span className={styles.navLabel}>{item.label}</span>}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div className={styles.sideFoot}>
          {!collapsed && (
            <>
              <p className={styles.userMeta}>{user.name}</p>
              <p className={styles.userRole}>{user.role}</p>
            </>
          )}
          <Button size="sm" variant="secondary" onClick={() => logout()}>
            {collapsed ? 'Out' : 'Log out'}
          </Button>
          {!collapsed && <Link className={styles.siteLink} to="/">View public site</Link>}
        </div>
      </aside>

      <div className={styles.main}>
        <header className={styles.topbar}>
          <div className="flex items-center gap-3">
            <button
              type="button"
              ref={triggerRef}
              className={styles.menuBtn}
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="admin-nav"
              aria-label={open ? 'Close menu' : 'Open menu'}
            >
              Menu
            </button>
            <p className={styles.topTitle}>CUDA Operations</p>
          </div>
          <Link to="/" className="text-sm font-medium text-accent hover:underline">
            Public site →
          </Link>
        </header>
        <main id="main-content" className={styles.content} tabIndex={-1}>
          <Outlet />
        </main>
      </div>
      {open && (
        <button
          type="button"
          data-drawer-backdrop=""
          className={styles.backdrop}
          aria-label="Close menu"
          onClick={close}
        />
      )}
    </div>
  );
}
