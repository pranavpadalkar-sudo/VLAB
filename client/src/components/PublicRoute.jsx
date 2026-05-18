import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function PublicRoute({ children }) {
  const { token, loading } = useAuth();

  if (loading) {
    return (
      <section className="flex min-h-screen items-center justify-center bg-[#f8fafc]">
        <p className="text-sm text-slate-500">Loading…</p>
      </section>
    );
  }

  if (token) {
    return <Navigate to="/sandbox" replace />;
  }

  return children;
}
