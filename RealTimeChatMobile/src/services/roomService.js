import api from './api';

export async function fetchRooms() {
  const { data } = await api.get('/rooms');
  return data.rooms || [];
}

export async function createRoom({ name, description }) {
  const { data } = await api.post('/rooms', { name, description });
  return data.room;
}

export async function joinRoom(roomId) {
  const { data } = await api.post(`/rooms/${roomId}/join`);
  return data.room;
}
