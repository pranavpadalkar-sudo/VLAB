import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppHeader from '../components/AppHeader.jsx';
import * as roomApi from '../api/roomApi.js';

const cardClass =
  'rounded-[20px] border border-slate-200/80 bg-white/95 p-6 shadow-[0_8px_30px_rgba(15,23,42,0.08)]';

const btnPrimary =
  'w-full rounded-xl bg-blue-600 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-50';

const btnSecondary =
  'w-full rounded-xl border border-slate-200 bg-white py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-50';

export default function Rooms() {
  const navigate = useNavigate();
  const [roomCode, setRoomCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleCreate = async () => {
    setLoading(true);
    setError('');
    try {
      const { roomCode: code } = await roomApi.createRoom();
      navigate(`/room/${code}`, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create room');
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = async (e) => {
    e.preventDefault();
    if (!roomCode.trim()) {
      setError('Enter a room code');
      return;
    }

    setLoading(true);
    setError('');
    try {
      await roomApi.joinRoom(roomCode.trim());
      navigate(`/room/${roomCode.trim().toUpperCase()}`, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to join room');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col bg-[#f8fafc]">
      <AppHeader title="Collaborative Rooms" />

      <section className="flex flex-1 items-center justify-center p-6">
        <section className="grid w-full max-w-3xl gap-6 md:grid-cols-2">
          <article className={cardClass}>
            <h2 className="text-lg font-semibold text-slate-800">Create Room</h2>
            <p className="mt-2 text-sm text-slate-500">
              Start a new session and share the code with others.
            </p>
            <button
              type="button"
              className={`${btnPrimary} mt-6`}
              onClick={handleCreate}
              disabled={loading}
            >
              {loading ? 'Creating…' : 'Create Room'}
            </button>
          </article>

          <article className={cardClass}>
            <h2 className="text-lg font-semibold text-slate-800">Join Room</h2>
            <p className="mt-2 text-sm text-slate-500">
              Enter a 6-character code to join an existing room.
            </p>
            <form onSubmit={handleJoin} className="mt-6 space-y-4">
              <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-slate-600">
                  Room Code
                </span>
                <input
                  type="text"
                  value={roomCode}
                  onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                  placeholder="AB12CD"
                  maxLength={6}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 font-mono text-sm uppercase tracking-widest text-slate-800 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                />
              </label>
              <button type="submit" className={btnSecondary} disabled={loading}>
                {loading ? 'Joining…' : 'Join Room'}
              </button>
            </form>
          </article>
        </section>
      </section>

      {error && (
        <p className="pb-6 text-center text-sm text-red-600">{error}</p>
      )}
    </main>
  );
}
