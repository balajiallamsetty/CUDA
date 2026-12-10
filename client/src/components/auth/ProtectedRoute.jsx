import SessionPending from './SessionPending';

/** Requires any authenticated user. Staff may use the student dashboard too. */
export default function ProtectedRoute({ children }) {
  return <SessionPending loginTo="/login">{children}</SessionPending>;
}
