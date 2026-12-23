/**
 * Escapes regex metacharacters to safely query user-supplied search terms.
 */
function escapeRegex(value) {
  return String(value || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function mapValue(mapOrObj, key, defaultValue = 0) {
  if (!mapOrObj) return defaultValue;
  if (typeof mapOrObj.get === 'function') {
    return mapOrObj.get(key) ?? defaultValue;
  }
  return mapOrObj[key] ?? defaultValue;
}

/**
 * Formats a populated Conversation document for the given viewer user ID.
 */
function serializeConversation(conversation, viewerId, onlineSet = new Set()) {
  const viewerIdStr = String(viewerId);
  const participants = Array.isArray(conversation.participants)
    ? conversation.participants.map((p) => {
        if (typeof p.toSafeObject === 'function') {
          const safe = p.toSafeObject();
          safe.isOnline = onlineSet.has(safe.id) || Boolean(safe.isOnline);
          return safe;
        }
        const idStr = String(p._id || p.id || p);
        return {
          id: idStr,
          _id: idStr,
          fullName: p.fullName || 'Community User',
          username: p.username || 'user',
          avatar: p.avatar || '',
          level: p.level || 1,
          badge: p.badge || '',
          role: p.role || 'user',
          isOnline: onlineSet.has(idStr) || Boolean(p.isOnline),
          lastSeen: p.lastSeen || null,
        };
      })
    : [];

  const otherParticipant =
    conversation.type === 'room'
      ? null
      : participants.find((p) => p.id !== viewerIdStr) || participants[0] || null;

  const unreadCount = Number(mapValue(conversation.unreadCounts, viewerIdStr, 0));
  const isFavourite = Array.isArray(conversation.favourites)
    ? conversation.favourites.some((id) => String(id) === viewerIdStr)
    : false;

  const initiatorId = conversation.initiator ? String(conversation.initiator) : null;
  const recipientId = conversation.recipient ? String(conversation.recipient) : null;
  const requestStatus = conversation.requestStatus || 'accepted';
  const isIncomingRequest =
    requestStatus === 'pending' &&
    (recipientId ? recipientId === viewerIdStr : initiatorId !== viewerIdStr);
  const isOutgoingRequest =
    requestStatus === 'pending' && initiatorId === viewerIdStr;

  const targetPerUser = 10;
  const youCount = Number(mapValue(conversation.participantMessageCounts, viewerIdStr, 0));
  const otherId = otherParticipant ? otherParticipant.id : null;
  const otherCount = otherId
    ? Number(mapValue(conversation.participantMessageCounts, otherId, 0))
    : 0;
  const remainingChats =
    Math.max(0, targetPerUser - Math.min(targetPerUser, youCount)) +
    Math.max(0, targetPerUser - Math.min(targetPerUser, otherCount));
  const isClaimed = Array.isArray(conversation.rewardClaimedBy)
    ? conversation.rewardClaimedBy.some((id) => String(id) === viewerIdStr)
    : false;

  const displayTitle =
    conversation.type === 'room'
      ? conversation.name || 'Community Room'
      : otherParticipant?.fullName || 'Chat';

  const lastMessageObj = conversation.lastMessage || {};

  return {
    id: conversation._id.toString(),
    _id: conversation._id.toString(),
    type: conversation.type,
    name: displayTitle,
    description: conversation.description || '',
    participants,
    otherParticipant,
    initiatorId,
    recipientId,
    requestStatus,
    isIncomingRequest,
    isOutgoingRequest,
    isReferralChat: Boolean(conversation.isReferralChat),
    isFavourite,
    unreadCount,
    lastMessage: {
      text: lastMessageObj.text || '',
      sender: lastMessageObj.sender ? String(lastMessageObj.sender) : null,
      createdAt: lastMessageObj.createdAt || conversation.updatedAt,
      type: lastMessageObj.type || 'text',
    },
    rewardProgress: {
      targetPerUser,
      youCount,
      otherCount,
      remainingChats,
      bonusPoints: 10,
      isEligible: youCount >= targetPerUser && otherCount >= targetPerUser,
      isClaimed,
    },
    createdAt: conversation.createdAt,
    updatedAt: conversation.updatedAt,
  };
}

function serializeMessage(message) {
  const senderObj =
    message.sender && typeof message.sender === 'object' && message.sender._id
      ? {
          id: message.sender._id.toString(),
          fullName: message.sender.fullName,
          username: message.sender.username,
          avatar: message.sender.avatar || '',
        }
      : {
          id: String(message.sender),
        };

  return {
    id: message._id.toString(),
    _id: message._id.toString(),
    conversationId: String(message.conversation),
    sender: senderObj,
    senderId: senderObj.id,
    text: message.text,
    type: message.type || 'text',
    attachmentUrl: message.attachmentUrl || '',
    clientTempId: message.clientTempId || '',
    status: message.status || 'sent',
    readBy: Array.isArray(message.readBy) ? message.readBy.map(String) : [],
    createdAt: message.createdAt,
    updatedAt: message.updatedAt,
  };
}

module.exports = {
  escapeRegex,
  serializeConversation,
  serializeMessage,
};
