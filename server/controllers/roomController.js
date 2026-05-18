import Room from '../models/Room.js';

function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i += 1) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

function formatRoom(room) {
  return {
    _id: room._id,
    roomCode: room.roomCode,
    host: room.host,
    participants: room.participants,
    active: room.active,
    createdAt: room.createdAt,
  };
}

export async function createRoom(req, res) {
  try {
    let roomCode = generateRoomCode();
    let exists = await Room.findOne({ roomCode });

    while (exists) {
      roomCode = generateRoomCode();
      exists = await Room.findOne({ roomCode });
    }

    const room = await Room.create({
      roomCode,
      host: req.user._id,
      participants: [req.user._id],
      active: true,
    });

    res.status(201).json({
      roomCode: room.roomCode,
      roomId: room._id,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

export async function joinRoom(req, res) {
  try {
    const { roomCode } = req.body;

    if (!roomCode) {
      return res.status(400).json({ message: 'Room code is required' });
    }

    const code = roomCode.toUpperCase().trim();
    const room = await Room.findOne({ roomCode: code, active: true });

    if (!room) {
      return res.status(404).json({ message: 'Room not found or inactive' });
    }

    const userId = req.user._id.toString();
    const alreadyJoined = room.participants.some((p) => p.toString() === userId);

    if (!alreadyJoined) {
      room.participants.push(req.user._id);
      await room.save();
    }

    const populated = await Room.findById(room._id)
      .populate('host', 'name email')
      .populate('participants', 'name email');

    res.json(formatRoom(populated));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

export async function getRoom(req, res) {
  try {
    const code = req.params.roomCode.toUpperCase().trim();
    const room = await Room.findOne({ roomCode: code })
      .populate('host', 'name email')
      .populate('participants', 'name email');

    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    res.json(formatRoom(room));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

export async function deleteRoom(req, res) {
  try {
    const room = await Room.findById(req.params.id);

    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    if (room.host.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the host can delete this room' });
    }

    room.active = false;
    await room.save();

    res.json({ message: 'Room deleted', roomId: room._id });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}
