import client from './client.js';

export async function createRoom() {
  const { data } = await client.post('/rooms/create');
  return data;
}

export async function joinRoom(roomCode) {
  const { data } = await client.post('/rooms/join', { roomCode });
  return data;
}

export async function getRoom(roomCode) {
  const { data } = await client.get(`/rooms/${roomCode}`);
  return data;
}

export async function deleteRoom(roomId) {
  const { data } = await client.delete(`/rooms/${roomId}`);
  return data;
}
