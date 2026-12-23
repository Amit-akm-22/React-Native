import api from './api';

export async function acceptMessageRequest(conversationId) {
  const { data } = await api.patch(`/conversations/${conversationId}/accept`);
  return data?.data || data;
}
