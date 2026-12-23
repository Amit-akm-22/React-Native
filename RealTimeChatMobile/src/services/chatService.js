import api from './api';

export async function fetchConversations({
  tab = 'your',
  filter = 'all',
  q = '',
  sort = 'latest',
} = {}) {
  const { data } = await api.get('/conversations', {
    params: { tab, filter, q, sort },
  });
  return data.conversations || [];
}

export async function createOrGetDirectConversation(recipientId, initialMessage) {
  const { data } = await api.post('/conversations/direct', {
    recipientId,
    initialMessage,
  });
  return data.conversation;
}

export async function getOrCreateSupportConversation() {
  const { data } = await api.post('/conversations/support');
  return data.conversation;
}

export async function fetchConversationById(conversationId) {
  const { data } = await api.get(`/conversations/${conversationId}`);
  return data.conversation;
}

export async function fetchConversationMessages(
  conversationId,
  { page = 1, limit = 30 } = {}
) {
  const { data } = await api.get(`/conversations/${conversationId}/messages`, {
    params: { page, limit },
  });
  return data;
}

export async function sendMessageRest(conversationId, payload) {
  const { data } = await api.post(
    `/conversations/${conversationId}/messages`,
    payload
  );
  return data;
}

export async function markConversationAsRead(conversationId) {
  const { data } = await api.patch(`/conversations/${conversationId}/read`);
  return data;
}

export async function toggleConversationFavourite(conversationId) {
  const { data } = await api.patch(`/conversations/${conversationId}/favourite`);
  return data;
}

export async function claimConversationReward(conversationId) {
  const { data } = await api.post(
    `/conversations/${conversationId}/reward-claim`
  );
  return data;
}
