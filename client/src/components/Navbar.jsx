import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar({ onPlay, onPause, onReset }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/', { replace: true });
  };

  return (
    <header className="relative z-20 flex h-14 shrink-0 items-center justify-between border-b border-slate-200/80 bg-white/90 px-5 backdrop-blur-md">
      <h1 className="text-base font-semibold tracking-tight text-slate-800">
        VIRTUAL-LAB Sandbox
      </h1>
      <section className="flex items-center gap-2">
        <span className="hidden text-xs text-slate-500 sm:inline">{user?.name}</span>
        <button
          type="button"
          onClick={handleLogout}
          className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
        >
          Logout
        </button>
        <button
          type="button"
          onClick={onPlay}
          className="rounded-xl border border-slate-200 bg-white px-4 py-1.5 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 hover:shadow"
        >
          Play
        </button>
        <button
          type="button"
          onClick={onPause}
          className="rounded-xl border border-slate-200 bg-white px-4 py-1.5 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 hover:shadow"
        >
          Pause
        </button>
        <button
          type="button"
          onClick={onReset}
          className="rounded-xl border border-slate-200 bg-white px-4 py-1.5 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 hover:shadow"
        >
          Reset simulation
        </button>
      </section>
    </header>
  );
}
