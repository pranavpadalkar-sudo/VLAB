import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function AppHeader({ title = 'VIRTUAL-LAB' }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/', { replace: true });
  };

  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-slate-200/80 bg-white/90 px-5 backdrop-blur-md">
      <section className="flex items-center gap-4">
        <h1 className="text-base font-semibold tracking-tight text-slate-800">{title}</h1>
        <nav className="flex gap-2 text-xs">
          <Link
            to="/sandbox"
            className="rounded-lg px-2.5 py-1 text-slate-600 hover:bg-slate-100"
          >
            Sandbox
          </Link>
          <Link
            to="/rooms"
            className="rounded-lg px-2.5 py-1 text-slate-600 hover:bg-slate-100"
          >
            Rooms
          </Link>
        </nav>
      </section>
      <section className="flex items-center gap-2">
        <span className="hidden text-xs text-slate-500 sm:inline">{user?.name}</span>
        <button
          type="button"
          onClick={handleLogout}
          className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
        >
          Logout
        </button>
      </section>
    </header>
  );
}
