import api from './api';

export async function acceptMessageRequest(requestId) {
  const { data } = await api.post(`/requests/${requestId}/accept`);
  return data;
}

export async function rejectMessageRequest(requestId) {
  const { data } = await api.post(`/requests/${requestId}/reject`);
  return data;
}
