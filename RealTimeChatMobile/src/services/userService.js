import api, { normalizeUser } from './api';

function isCreatedToday(dateStr) {
  if (!dateStr) return false;
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return false;
  const now = new Date();
  return (
    d.getDate() === now.getDate() &&
    d.getMonth() === now.getMonth() &&
    d.getFullYear() === now.getFullYear()
  );
}

export async function fetchUsers({ filter, search, page = 1, limit = 40 } = {}) {
  const { data } = await api.get('/users', {
    params: { q: search || undefined, page, limit },
  });
  const payload = data?.data || data || {};
  let users = (payload.users || []).map(normalizeUser);

  if (filter === 'today') {
    users = users.filter((u) => isCreatedToday(u.createdAt));
  }

  return {
    users,
    pagination: payload.pagination || { total: users.length, page, limit },
  };
}

export async function searchUsers(query) {
  const { data } = await api.get('/users/search', {
    params: { q: query },
  });
  const users = data?.data?.users || data?.users || [];
  return users.map(normalizeUser);
}

export async function fetchOnlineUsers() {
  const { data } = await api.get('/users/online');
  const users = data?.data?.users || data?.users || [];
  return users.map(normalizeUser);
}

export async function fetchDashboardStats() {
  const [statsRes, usersRes] = await Promise.all([
    api.get('/users/stats'),
    api.get('/users', { params: { limit: 100 } }).catch(() => null),
  ]);
  const raw = statsRes.data?.data || statsRes.data || {};
  const allUsers = usersRes?.data?.data?.users || [];
  const joinedTodayCount = allUsers.filter((u) =>
    isCreatedToday(u.createdAt)
  ).length;

  return {
    totalUsers: raw.totalUsers ?? 0,
    onlineCount: raw.onlineUsers ?? 0,
    joinedTodayCount,
    unreadMessagesCount: raw.unreadMessages ?? 0,
    yourChatsCount:
      raw.directConversationsCount ?? raw.conversationsCount ?? 0,
    joinedRoomsCount: raw.joinedRoomsCount ?? 0,
    referralCount: 0,
    referralAvailable: false,
    resetsAt: '12:00 AM',
  };
}

export async function fetchUserProfile(userId) {
  const { data } = await api.get(`/users/${userId}`);
  return normalizeUser(data?.data?.user || data?.user);
}
