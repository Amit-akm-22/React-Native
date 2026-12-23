import api from './api';
import { normalizeConversation } from './chatService';

export async function fetchRooms({ q = '', filter = 'all' } = {}) {
  const { data } = await api.get('/rooms', {
    params: { q: q || undefined, filter },
  });
  const rooms = data?.data?.rooms || data?.rooms || [];
  return rooms.map((r) => normalizeConversation({ ...r, type: 'room' }));
}

export async function createRoom({ name, description, isPrivate = false }) {
  const { data } = await api.post('/rooms', { name, description, isPrivate });
  const room = data?.data?.room || data?.room;
  return normalizeConversation({ ...room, type: 'room' });
}

export async function joinRoom(roomId, roomCode) {
  const { data } = await api.post(
    `/rooms/${roomId}/join`,
    roomCode ? { roomCode } : {}
  );
  const room = data?.data?.room || data?.room;
  return normalizeConversation({ ...room, type: 'room' });
}

export async function joinRoomByCode(roomCode) {
  const { data } = await api.post('/rooms/join-by-code', { roomCode });
  const room = data?.data?.room || data?.room;
  return normalizeConversation({ ...room, type: 'room' });
}
