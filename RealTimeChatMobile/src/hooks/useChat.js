import { useCallback, useEffect, useRef, useState } from 'react';
import {
  claimConversationReward,
  fetchConversationById,
  fetchConversationMessages,
  markConversationAsRead,
  sendMessageRest,
} from '../services/chatService';
import {
  acceptMessageRequest,
  rejectMessageRequest,
} from '../services/requestService';
import { extractErrorMessage } from '../services/api';
import { useSocket } from './useSocket';
import { useAuth } from './useAuth';

export function useChat(conversationId, initialConversation = null) {
  const { user, setUser } = useAuth();
  const {
    socket,
    joinConversation,
    leaveConversation,
    joinRoom,
    leaveRoom,
    sendChatMessage,
    emitTyping,
    emitStopTyping,
  } = useSocket();

  const [conversation, setConversation] = useState(initialConversation);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [sending, setSending] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState(null);
  const [typingUser, setTypingUser] = useState(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);

  const typingTimeoutRef = useRef(null);
  const isTypingRef = useRef(false);
  const myId = user?.id || user?._id;

  const loadInitial = useCallback(async () => {
    if (!conversationId) return;
    setLoading(true);
    setError(null);
    try {
      const [convData, msgData] = await Promise.all([
        fetchConversationById(conversationId),
        fetchConversationMessages(conversationId, { page: 1, limit: 30 }),
      ]);
      setConversation(convData);
      setMessages(msgData.messages || []);
      setHasMore(Boolean(msgData.pagination?.hasMore));
      setPage(1);

      if (convData?.unreadCount > 0) {
        await markConversationAsRead(conversationId).catch(() => {});
      }
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to load conversation.'));
    } finally {
      setLoading(false);
    }
  }, [conversationId]);

  useEffect(() => {
    loadInitial();
  }, [loadInitial]);

  useEffect(() => {
    if (!conversationId) return undefined;
    if (conversation?.type === 'room') {
      joinRoom(conversationId);
    } else {
      joinConversation(conversationId);
    }
    return () => {
      if (conversation?.type === 'room') {
        leaveRoom(conversationId);
      } else {
        leaveConversation(conversationId);
      }
    };
  }, [
    conversationId,
    conversation?.type,
    joinConversation,
    leaveConversation,
    joinRoom,
    leaveRoom,
  ]);

  useEffect(() => {
    if (!socket || !conversationId) return undefined;

    const handleReceiveMessage = ({ message, conversationId: msgConvId } = {}) => {
      if (String(msgConvId) !== String(conversationId) || !message) return;

      setMessages((prev) => {
        if (
          prev.some(
            (m) =>
              m.id === message.id ||
              (message.clientTempId && m.clientTempId === message.clientTempId)
          )
        ) {
          return prev.map((m) =>
            m.clientTempId && m.clientTempId === message.clientTempId ? message : m
          );
        }
        return [...prev, message];
      });

      setConversation((prev) => {
        if (!prev) return prev;
        const senderId = message.senderId || message.sender?.id;
        const isMine = String(senderId) === String(myId);
        const prevReward = prev.rewardProgress || {
          targetPerUser: 10,
          youCount: 0,
          otherCount: 0,
          remainingChats: 20,
          bonusPoints: 10,
          isEligible: false,
          isClaimed: false,
        };
        const nextYou = isMine ? prevReward.youCount + 1 : prevReward.youCount;
        const nextOther = !isMine ? prevReward.otherCount + 1 : prevReward.otherCount;
        const target = prevReward.targetPerUser || 10;
        const remainingChats =
          Math.max(0, target - Math.min(target, nextYou)) +
          Math.max(0, target - Math.min(target, nextOther));

        return {
          ...prev,
          lastMessage: {
            text: message.text,
            sender: senderId,
            createdAt: message.createdAt,
            type: message.type,
          },
          rewardProgress: {
            ...prevReward,
            youCount: nextYou,
            otherCount: nextOther,
            remainingChats,
            isEligible: nextYou >= target && nextOther >= target,
          },
        };
      });

      const senderId = message.senderId || message.sender?.id;
      if (String(senderId) !== String(myId)) {
        markConversationAsRead(conversationId).catch(() => {});
      }
    };

    const handleTyping = ({ conversationId: cId, userId, username } = {}) => {
      if (String(cId) === String(conversationId) && String(userId) !== String(myId)) {
        setTypingUser(username || 'User');
      }
    };

    const handleStopTyping = ({ conversationId: cId, userId } = {}) => {
      if (String(cId) === String(conversationId) && String(userId) !== String(myId)) {
        setTypingUser(null);
      }
    };

    const handleRequestAccepted = ({ conversationId: cId } = {}) => {
      if (String(cId) === String(conversationId)) {
        setConversation((prev) =>
          prev
            ? {
                ...prev,
                requestStatus: 'accepted',
                isIncomingRequest: false,
                isOutgoingRequest: false,
              }
            : prev
        );
      }
    };

    const handleMessageStatus = ({
      conversationId: cId,
      messageId,
      clientTempId,
      status,
    } = {}) => {
      if (String(cId) !== String(conversationId)) return;
      setMessages((prev) =>
        prev.map((m) => {
          if (
            (messageId && m.id === messageId) ||
            (clientTempId && m.clientTempId === clientTempId) ||
            (!messageId && !clientTempId && String(m.senderId) === String(myId))
          ) {
            return { ...m, status };
          }
          return m;
        })
      );
    };

    const handleMessageError = ({ conversationId: cId, clientTempId, message } = {}) => {
      if (cId && String(cId) !== String(conversationId)) return;
      if (clientTempId) {
        setMessages((prev) =>
          prev.map((m) =>
            m.clientTempId === clientTempId ? { ...m, failed: true, pending: false } : m
          )
        );
      }
      if (message) {
        setError(message);
      }
    };

    socket.on('receiveMessage', handleReceiveMessage);
    socket.on('typing', handleTyping);
    socket.on('stopTyping', handleStopTyping);
    socket.on('requestAccepted', handleRequestAccepted);
    socket.on('messageStatus', handleMessageStatus);
    socket.on('messageError', handleMessageError);

    return () => {
      socket.off('receiveMessage', handleReceiveMessage);
      socket.off('typing', handleTyping);
      socket.off('stopTyping', handleStopTyping);
      socket.off('requestAccepted', handleRequestAccepted);
      socket.off('messageStatus', handleMessageStatus);
      socket.off('messageError', handleMessageError);
    };
  }, [socket, conversationId, myId]);

  const loadOlderMessages = useCallback(async () => {
    if (loadingMore || !hasMore || !conversationId) return;
    setLoadingMore(true);
    try {
      const nextPage = page + 1;
      const msgData = await fetchConversationMessages(conversationId, {
        page: nextPage,
        limit: 30,
      });
      const older = msgData.messages || [];
      setMessages((prev) => {
        const existingIds = new Set(prev.map((m) => m.id));
        const filtered = older.filter((m) => !existingIds.has(m.id));
        return [...filtered, ...prev];
      });
      setPage(nextPage);
      setHasMore(Boolean(msgData.pagination?.hasMore));
    } catch (err) {
      // Ignore silent pagination failure
    } finally {
      setLoadingMore(false);
    }
  }, [loadingMore, hasMore, conversationId, page]);

  const sendMessage = useCallback(
    async (rawText) => {
      const text = String(rawText || '').trim();
      if (!text || !conversationId || sending) return false;

      if (conversation?.requestStatus === 'pending') {
        setError('Please accept the message request before sending messages.');
        return false;
      }

      const clientTempId = `tmp_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const optimisticMsg = {
        id: clientTempId,
        clientTempId,
        conversationId,
        senderId: myId,
        sender: {
          id: myId,
          fullName: user?.fullName || 'You',
          username: user?.username || 'you',
          avatar: user?.avatar || '',
        },
        text,
        type: 'text',
        status: 'sending',
        pending: true,
        createdAt: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, optimisticMsg]);
      setSending(true);
      setError(null);

      if (isTypingRef.current) {
        isTypingRef.current = false;
        emitStopTyping(conversationId);
      }

      try {
        let confirmed;
        if (socket && socket.connected) {
          confirmed = await sendChatMessage({
            conversationId,
            text,
            clientTempId,
          });
        } else {
          const restRes = await sendMessageRest(conversationId, {
            text,
            clientTempId,
          });
          confirmed = restRes.message;
        }

        if (confirmed) {
          setMessages((prev) =>
            prev.map((m) => (m.clientTempId === clientTempId ? confirmed : m))
          );
        }
        return true;
      } catch (err) {
        setMessages((prev) =>
          prev.map((m) =>
            m.clientTempId === clientTempId ? { ...m, failed: true, pending: false } : m
          )
        );
        setError(extractErrorMessage(err, 'Message failed to send.'));
        return false;
      } finally {
        setSending(false);
      }
    },
    [
      conversationId,
      conversation?.requestStatus,
      sending,
      myId,
      user,
      socket,
      sendChatMessage,
      emitStopTyping,
    ]
  );

  const notifyTyping = useCallback(() => {
    if (!conversationId || conversation?.requestStatus !== 'accepted') return;
    if (!isTypingRef.current) {
      isTypingRef.current = true;
      emitTyping(conversationId);
    }
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    typingTimeoutRef.current = setTimeout(() => {
      if (isTypingRef.current) {
        isTypingRef.current = false;
        emitStopTyping(conversationId);
      }
    }, 2000);
  }, [conversationId, conversation?.requestStatus, emitTyping, emitStopTyping]);

  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, []);

  const acceptRequest = useCallback(async () => {
    if (!conversationId) return false;
    setActionLoading(true);
    setError(null);
    try {
      const res = await acceptMessageRequest(conversationId);
      if (res?.conversation) {
        setConversation(res.conversation);
      } else {
        setConversation((prev) =>
          prev
            ? {
                ...prev,
                requestStatus: 'accepted',
                isIncomingRequest: false,
                isOutgoingRequest: false,
              }
            : prev
        );
      }
      return true;
    } catch (err) {
      setError(extractErrorMessage(err, 'Could not accept message request.'));
      return false;
    } finally {
      setActionLoading(false);
    }
  }, [conversationId]);

  const deleteRequest = useCallback(async () => {
    if (!conversationId) return false;
    setActionLoading(true);
    setError(null);
    try {
      await rejectMessageRequest(conversationId);
      return true;
    } catch (err) {
      setError(extractErrorMessage(err, 'Could not delete message request.'));
      return false;
    } finally {
      setActionLoading(false);
    }
  }, [conversationId]);

  const claimBonus = useCallback(async () => {
    if (!conversationId) return false;
    try {
      const res = await claimConversationReward(conversationId);
      if (typeof res?.points === 'number' && setUser) {
        setUser((prev) => (prev ? { ...prev, points: res.points } : prev));
      }
      setConversation((prev) =>
        prev
          ? {
              ...prev,
              rewardProgress: { ...prev.rewardProgress, isClaimed: true },
            }
          : prev
      );
      return res;
    } catch (err) {
      setError(extractErrorMessage(err, 'Bonus cannot be claimed yet.'));
      return null;
    }
  }, [conversationId, setUser]);

  return {
    conversation,
    setConversation,
    messages,
    loading,
    loadingMore,
    sending,
    actionLoading,
    error,
    setError,
    typingUser,
    hasMore,
    reload: loadInitial,
    loadOlderMessages,
    sendMessage,
    notifyTyping,
    acceptRequest,
    deleteRequest,
    claimBonus,
  };
}
