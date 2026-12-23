import api, { normalizeUser } from './api';

export function normalizeMessage(m) {
  if (!m) return null;
  const id = String(m._id || m.id || '');
  const senderObj =
    m.sender && typeof m.sender === 'object'
      ? normalizeUser(m.sender)
      : { id: String(m.sender || ''), fullName: 'User', username: 'user' };

  const readBy = Array.isArray(m.readBy) ? m.readBy.map(String) : [];
  const deliveredTo = Array.isArray(m.deliveredTo)
    ? m.deliveredTo.map(String)
    : [];

  let status = 'sent';
  if (readBy.length > 1) status = 'read';
  else if (deliveredTo.length > 1) status = 'delivered';

  return {
    id,
    _id: id,
    conversationId: String(m.conversation || m.room || m.conversationId || ''),
    sender: senderObj,
    senderId: senderObj.id,
    text: m.content ?? m.text ?? '',
    content: m.content ?? m.text ?? '',
    type: m.messageType || m.type || 'text',
    attachments: m.attachments || [],
    clientTempId: m.clientMessageId || m.clientTempId || '',
    status,
    readBy,
    deliveredTo,
    createdAt: m.createdAt,
    updatedAt: m.updatedAt,
  };
}

export function normalizeConversation(conv) {
  if (!conv) return null;
  const id = String(conv._id || conv.id || '');
  const isRoom = Boolean(conv.members && !conv.partner) || conv.type === 'room';
  const partner = conv.partner ? normalizeUser(conv.partner) : null;
  const participants = Array.isArray(conv.participants)
    ? conv.participants.map(normalizeUser)
    : Array.isArray(conv.members)
    ? conv.members.map(normalizeUser)
    : [];

  const lastMsg = conv.lastMessage
    ? {
        text: conv.lastMessage.content ?? conv.lastMessage.text ?? '',
        sender: String(
          conv.lastMessage.sender?._id || conv.lastMessage.sender || ''
        ),
        createdAt:
          conv.lastMessageAt ||
          conv.lastMessage.createdAt ||
          conv.updatedAt,
        type: conv.lastMessage.messageType || 'text',
      }
    : {
        text: '',
        sender: null,
        createdAt: conv.lastMessageAt || conv.updatedAt,
        type: 'text',
      };

  const isAccepted =
    conv.isAccepted !== undefined ? Boolean(conv.isAccepted) : true;

  return {
    id,
    _id: id,
    type: isRoom ? 'room' : 'direct',
    name: isRoom ? conv.name : partner?.fullName || 'Chat',
    description: conv.description || '',
    roomCode: conv.roomCode || '',
    participants,
    otherParticipant: partner,
    requestStatus: isAccepted ? 'accepted' : 'pending',
    isIncomingRequest: !isAccepted,
    isOutgoingRequest: false,
    isAccepted,
    isFavourite: Boolean(conv.isFavourite),
    unreadCount: Number(conv.unreadCount || 0),
    lastMessage: lastMsg,
    lastMessageAt: conv.lastMessageAt || conv.updatedAt,
    rewardProgress: {
      targetPerUser: 10,
      youCount: 0,
      otherCount: 1,
      remainingChats: 19,
      bonusPoints: 10,
      isEligible: false,
      isClaimed: false,
      informationalOnly: true,
    },
    createdAt: conv.createdAt,
    updatedAt: conv.updatedAt,
  };
}

export async function fetchConversations({
  filter = 'all',
  q = '',
  sort = 'newest',
} = {}) {
  const mappedSort = sort === 'latest' ? 'newest' : sort;
  const { data } = await api.get('/conversations', {
    params: { filter, q, sort: mappedSort },
  });
  const payload = data?.data || data || {};
  return (payload.conversations || []).map(normalizeConversation);
}

export async function createOrGetDirectConversation(recipientId) {
  const { data } = await api.post('/conversations/direct', { recipientId });
  const conv = data?.data?.conversation || data?.conversation;
  return normalizeConversation(conv);
}

export async function fetchConversationById(conversationId, type = 'direct') {
  if (type === 'room') {
    const { data } = await api.get(`/rooms/${conversationId}`);
    return normalizeConversation(data?.data?.room || data?.room);
  }
  const { data } = await api.get(`/conversations/${conversationId}`);
  return normalizeConversation(data?.data?.conversation || data?.conversation);
}

export async function fetchConversationMessages(
  conversationId,
  { cursor = null, limit = 30, type = 'direct' } = {}
) {
  const endpoint =
    type === 'room'
      ? `/rooms/${conversationId}/messages`
      : `/conversations/${conversationId}/messages`;

  const { data } = await api.get(endpoint, {
    params: { cursor: cursor || undefined, limit },
  });
  const payload = data?.data || data || {};
  return {
    messages: (payload.messages || []).map(normalizeMessage),
    nextCursor: payload.nextCursor || null,
    hasMore: Boolean(payload.hasMore),
  };
}

export async function sendMessageRest(
  targetId,
  { text, clientTempId, type = 'direct' }
) {
  const body = {
    content: text,
    messageType: 'text',
    clientMessageId: clientTempId || undefined,
    ...(type === 'room' ? { roomId: targetId } : { conversationId: targetId }),
  };
  const { data } = await api.post('/messages', body);
  const payload = data?.data || data || {};
  return {
    message: normalizeMessage(payload.message),
    isDuplicate: Boolean(payload.isDuplicate),
  };
}

export async function markConversationAsRead(
  conversationId,
  type = 'direct'
) {
  const endpoint =
    type === 'room'
      ? `/rooms/${conversationId}/read`
      : `/conversations/${conversationId}/read`;
  const { data } = await api.patch(endpoint);
  return data?.data || data;
}

export async function toggleConversationFavourite(conversationId) {
  const { data } = await api.patch(
    `/conversations/${conversationId}/favourite`
  );
  return data?.data || data;
}
