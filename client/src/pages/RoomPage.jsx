import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import AppHeader from '../components/AppHeader.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import * as roomApi from '../api/roomApi.js';
import { connectSocket, disconnectSocket, getSocket } from '../socket/socket.js';

const cardClass =
  'rounded-[20px] border border-slate-200/80 bg-white/95 p-6 shadow-[0_8px_30px_rgba(15,23,42,0.08)]';

export default function RoomPage() {
  const { roomCode } = useParams();
  const navigate = useNavigate();
  const { user, token } = useAuth();
  const [room, setRoom] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [connected, setConnected] = useState(false);

  const code = roomCode?.toUpperCase();

  const loadRoom = useCallback(async () => {
    try {
      const data = await roomApi.getRoom(code);
      setRoom(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Room not found');
    } finally {
      setLoading(false);
    }
  }, [code]);

  useEffect(() => {
    loadRoom();
  }, [loadRoom]);

  useEffect(() => {
    if (!token || !code || !user) return undefined;

    const socket = connectSocket(token);

    const onConnect = () => {
      setConnected(true);
      socket.emit('join-room', {
        roomCode: code,
        user: {
          id: user.id ?? user._id,
          name: user.name,
          email: user.email,
        },
      });
    };

    const onParticipants = (users) => {
      setOnlineUsers(users);
    };

    const onDisconnect = () => {
      setConnected(false);
    };

    const onConnectError = (err) => {
      setError(err.message || 'Socket connection failed');
    };

    socket.on('connect', onConnect);
    socket.on('participants-update', onParticipants);
    socket.on('disconnect', onDisconnect);
    socket.on('connect_error', onConnectError);

    if (socket.connected) {
      onConnect();
    }

    return () => {
      socket.emit('leave-room', { roomCode: code });
      socket.off('connect', onConnect);
      socket.off('participants-update', onParticipants);
      socket.off('disconnect', onDisconnect);
      socket.off('connect_error', onConnectError);
    };
  }, [token, code, user]);

  const handleLeave = () => {
    const socket = getSocket();
    socket?.emit('leave-room', { roomCode: code });
    navigate('/rooms');
  };

  const handleDelete = async () => {
    if (!room?._id) return;
    if (!window.confirm('Delete this room?')) return;

    try {
      await roomApi.deleteRoom(room._id);
      navigate('/rooms', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete room');
    }
  };

  const userId = user?.id ?? user?._id;
  const hostId = room?.host?._id ?? room?.host?.id;
  const isHost = hostId?.toString() === userId?.toString();

  if (loading) {
    return (
      <main className="flex min-h-screen flex-col bg-[#f8fafc]">
        <AppHeader title="Room" />
        <p className="flex flex-1 items-center justify-center text-sm text-slate-500">
          Loading room…
        </p>
      </main>
    );
  }

  if (error && !room) {
    return (
      <main className="flex min-h-screen flex-col bg-[#f8fafc]">
        <AppHeader title="Room" />
        <section className="flex flex-1 flex-col items-center justify-center gap-4">
          <p className="text-sm text-red-600">{error}</p>
          <button
            type="button"
            onClick={() => navigate('/rooms')}
            className="rounded-xl border border-slate-200 px-4 py-2 text-sm"
          >
            Back to Rooms
          </button>
        </section>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen flex-col bg-[#f8fafc]">
      <AppHeader title={`Room ${code}`} />

      <section className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 p-6">
        <article className={cardClass}>
          <header className="flex items-start justify-between gap-4">
            <section>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                Room code
              </p>
              <p className="mt-1 font-mono text-3xl font-bold tracking-widest text-slate-900">
                {code}
              </p>
            </section>
            <span
              className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                connected
                  ? 'bg-green-50 text-green-700'
                  : 'bg-amber-50 text-amber-700'
              }`}
            >
              {connected ? 'Live' : 'Connecting…'}
            </span>
          </header>

          <dl className="mt-6 grid grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-slate-500">Host</dt>
              <dd className="font-medium text-slate-800">{room?.host?.name ?? '—'}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Status</dt>
              <dd className="font-medium text-slate-800">
                {room?.active ? 'Active' : 'Inactive'}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Members (saved)</dt>
              <dd className="font-medium text-slate-800">
                {room?.participants?.length ?? 0}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Online now</dt>
              <dd className="font-medium text-blue-700">{onlineUsers.length}</dd>
            </div>
          </dl>
        </article>

        <article className={cardClass}>
          <h2 className="text-sm font-semibold text-slate-800">Participants online</h2>
          <p className="mt-1 text-xs text-slate-500">
            Updates in real time when users join or leave.
          </p>

          {onlineUsers.length === 0 ? (
            <p className="mt-4 text-sm text-slate-400">No one online yet.</p>
          ) : (
            <ul className="mt-4 space-y-2">
              {onlineUsers.map((u) => (
                <li
                  key={u.id}
                  className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/80 px-4 py-3"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-xs font-semibold text-blue-800">
                    {u.name?.charAt(0)?.toUpperCase() ?? '?'}
                  </span>
                  <section>
                    <p className="text-sm font-medium text-slate-800">{u.name}</p>
                    <p className="text-xs text-slate-500">{u.email}</p>
                  </section>
                  {u.id === user?.id && (
                    <span className="ml-auto text-xs text-slate-400">You</span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </article>

        <section className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleLeave}
            className="flex-1 rounded-xl border border-slate-200 bg-white py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Leave Room
          </button>
          {isHost && (
            <button
              type="button"
              onClick={handleDelete}
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-100"
            >
              Delete Room
            </button>
          )}
          <button
            type="button"
            onClick={() => navigate('/sandbox')}
            className="flex-1 rounded-xl bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Open Sandbox
          </button>
        </section>

        {error && <p className="text-center text-sm text-red-600">{error}</p>}
      </section>
    </main>
  );
}
