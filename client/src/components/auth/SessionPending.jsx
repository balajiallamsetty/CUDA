import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Loading } from '../ui/Loading';
import { ErrorState } from '../ui/States';

/** Bootstrap gate. 401 still redirects. A dead or slow API shows Retry and does not clear cookies. */
export default function SessionPending({ children, loginTo = '/login' }) {
  const { user, loading, sessionError, refresh } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loading label="Checking session…" />
      </div>
    );
  }

  if (sessionError) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center p-6">
        <ErrorState
          title="We could not check your session"
          description={sessionError}
          onRetry={refresh}
          retryLabel="Retry"
        />
      </div>
    );
  }

  if (!user) {
    const fullFrom = `${location.pathname}${location.search || ''}${location.hash || ''}`;
    return <Navigate to={loginTo} replace state={{ from: fullFrom }} />;
  }

  return children;
}
