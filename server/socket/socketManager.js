import User from '../models/User.js';
import { verifyToken } from '../utils/jwt.js';

/** @type {Map<string, Map<string, { id: string, name: string, email: string }>>} */
const roomPresence = new Map();

function getOnlineUsers(roomCode) {
  const map = roomPresence.get(roomCode);
  if (!map) return [];
  return Array.from(map.values());
}

function broadcastParticipants(io, roomCode) {
  const users = getOnlineUsers(roomCode);
  io.to(roomCode).emit('participants-update', users);
}

function leaveRoom(socket, io, roomCode) {
  if (!roomCode) return;

  socket.leave(roomCode);

  const map = roomPresence.get(roomCode);
  if (map) {
    map.delete(socket.id);
    if (map.size === 0) {
      roomPresence.delete(roomCode);
    }
  }

  if (socket.currentRoom === roomCode) {
    socket.currentRoom = null;
  }

  if (socket.user) {
    console.log(`${socket.user.name} left room ${roomCode}`);
  }

  broadcastParticipants(io, roomCode);
}

export function initSocket(io) {
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) {
        return next(new Error('Unauthorized'));
      }

      const decoded = verifyToken(token);
      const user = await User.findById(decoded.id).select('name email');

      if (!user) {
        return next(new Error('Unauthorized'));
      }

      socket.user = {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
      };

      next();
    } catch {
      next(new Error('Unauthorized'));
    }
  });

  io.on('connection', (socket) => {
    console.log('User connected:', socket.id, socket.user.name);

    socket.on('join-room', (payload) => {
      const roomCode = payload?.roomCode?.toUpperCase()?.trim();
      if (!roomCode) return;

      if (payload?.user?.id && payload.user.id !== socket.user.id) {
        return;
      }

      if (socket.currentRoom && socket.currentRoom !== roomCode) {
        leaveRoom(socket, io, socket.currentRoom);
      }

      socket.join(roomCode);
      socket.currentRoom = roomCode;

      if (!roomPresence.has(roomCode)) {
        roomPresence.set(roomCode, new Map());
      }

      roomPresence.get(roomCode).set(socket.id, { ...socket.user });

      console.log(`${socket.user.name} joined room ${roomCode}`);
      broadcastParticipants(io, roomCode);
    });

    socket.on('leave-room', (payload) => {
      const roomCode = (payload?.roomCode || socket.currentRoom)?.toUpperCase()?.trim();
      leaveRoom(socket, io, roomCode);
    });

    socket.on('disconnect', () => {
      console.log('User disconnected:', socket.id, socket.user?.name);
      if (socket.currentRoom) {
        leaveRoom(socket, io, socket.currentRoom);
      }
    });
  });
}
