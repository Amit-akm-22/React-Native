import api from './api';

export async function fetchUsers({ filter, search, page = 1, limit = 25 } = {}) {
  const { data } = await api.get('/users', {
    params: { filter, search, page, limit },
  });
  return data;
}

export async function searchUsers(query) {
  const { data } = await api.get('/users/search', {
    params: { q: query },
  });
  return data.users || [];
}

export async function fetchOnlineUsers() {
  const { data } = await api.get('/users/online');
  return data.users || [];
}

export async function fetchDashboardStats() {
  const { data } = await api.get('/users/stats');
  return data.stats;
}

export async function fetchReferrals() {
  const { data } = await api.get('/users/referrals');
  return data;
}

export async function fetchUserProfile(userId) {
  const { data } = await api.get(`/users/${userId}`);
  return data.user;
}

export async function blockUser(userId) {
  const { data } = await api.post(`/users/${userId}/block`);
  return data;
}

export async function unblockUser(userId) {
  const { data } = await api.delete(`/users/${userId}/block`);
  return data;
}

export async function reportUser(userId, payload) {
  const { data } = await api.post(`/users/${userId}/report`, payload);
  return data;
}
