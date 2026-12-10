import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { isStaffRole, permissionsForRole } from '@vignak/shared';
import * as api from '../services/api';

const AuthContext = createContext(null);
const SESSION_TIMEOUT_MS = 8000;
const SESSION_RETRY_DELAYS_MS = [400, 1200];
export const SESSION_ERROR_MESSAGE = 'We could not reach the server to check your session. Nothing was signed out.';

function isTransientSessionError(err) {
  if (!err || err.status === 401 || err.status === 403) return false;
  if (err.code === 'TIMEOUT' || err.code === 'NETWORK' || err.status === 0) return true;
  return err.status === 408 || err.status === 429 || (err.status >= 500 && err.status <= 599);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [permissions, setPermissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sessionError, setSessionError] = useState('');
  const refreshGeneration = useRef(0);

  const clearSession = useCallback(() => {
    setUser(null);
    setPermissions([]);
  }, []);

  const applySession = useCallback((data) => {
    setUser(data.user);
    setPermissions(data.permissions || permissionsForRole(data.user.role));
    return data.user;
  }, []);

  const refresh = useCallback(async () => {
    const generation = refreshGeneration.current + 1;
    refreshGeneration.current = generation;
    setLoading(true);
    setSessionError('');
    const attempts = SESSION_RETRY_DELAYS_MS.length + 1;
    for (let attempt = 0; attempt < attempts; attempt += 1) {
      try {
        const res = await api.getMe({ timeoutMs: SESSION_TIMEOUT_MS });
        if (refreshGeneration.current !== generation) return;
        applySession(res.data);
        setSessionError('');
        setLoading(false);
        return;
      } catch (err) {
        if (refreshGeneration.current !== generation) return;
        if (!isTransientSessionError(err)) {
          clearSession();
          setSessionError('');
          setLoading(false);
          return;
        }
        if (attempt < attempts - 1) {
          await new Promise((resolve) => setTimeout(resolve, SESSION_RETRY_DELAYS_MS[attempt]));
        }
      }
    }
    if (refreshGeneration.current !== generation) return;
    setSessionError(SESSION_ERROR_MESSAGE);
    setLoading(false);
  }, [applySession, clearSession]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    api.setUnauthorizedHandler(async () => {
      clearSession();
      if (typeof window === 'undefined') return;
      const path = window.location.pathname;
      if (path.startsWith('/admin') && !path.includes('/login')) {
        window.location.assign('/admin/login');
      } else if (path.startsWith('/dashboard')) {
        window.location.assign('/login');
      }
    });
    return () => api.setUnauthorizedHandler(null);
  }, [clearSession]);

  const login = useCallback(async (email, password) => {
    const res = await api.login({ email, password });
    return applySession(res.data);
  }, [applySession]);

  const register = useCallback(async (payload) => {
    const res = await api.register(payload);
    return applySession(res.data);
  }, [applySession]);

  const logout = useCallback(async () => {
    try {
      await api.logout();
    } finally {
      clearSession();
    }
  }, [clearSession]);

  const can = useCallback((permission) => permissions.includes(permission), [permissions]);

  const value = useMemo(
    () => ({
      user,
      permissions,
      loading,
      sessionError,
      login,
      register,
      logout,
      refresh,
      can,
      isStaff: user ? isStaffRole(user.role) : false,
    }),
    [user, permissions, loading, sessionError, login, register, logout, refresh, can],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
