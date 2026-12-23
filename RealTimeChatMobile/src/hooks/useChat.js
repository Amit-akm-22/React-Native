import { useCallback, useEffect, useRef, useState } from 'react';
import {
  fetchConversationById,
  fetchConversationMessages,
  markConversationAsRead,
  normalizeMessage,
  sendMessageRest,
} from '../services/chatService';
import { acceptMessageRequest } from '../services/requestService';
import { extractErrorMessage } from '../services/api';
import { useSocket } from './useSocket';
import { useAuth } from './useAuth';

export function useChat(conversationId, initialConversation = null) {
  const { user } = useAuth();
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
  const [nextCursor, setNextCursor] = useState(null);
  const [hasMore, setHasMore] = useState(false);

  const typingTimeoutRef = useRef(null);
  const isTypingRef = useRef(false);
  const myId = user?.id || user?._id;
  const targetType = conversation?.type === 'room' ? 'room' : 'direct';

  const loadInitial = useCallback(async () => {
    if (!conversationId) return;
    setLoading(true);
    setError(null);
    try {
      const type = initialConversation?.type === 'room' ? 'room' : 'direct';
      const [convData, msgData] = await Promise.all([
        fetchConversationById(conversationId, type),
        fetchConversationMessages(conversationId, { limit: 30, type }),
      ]);
      setConversation(convData);
      setMessages(msgData.messages || []);
      setNextCursor(msgData.nextCursor || null);
      setHasMore(Boolean(msgData.hasMore));

      if (convData?.unreadCount > 0) {
        await markConversationAsRead(conversationId, type).catch(() => {});
      }
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to load conversation.'));
    } finally {
      setLoading(false);
    }
  }, [conversationId, initialConversation?.type]);

  useEffect(() => {
    loadInitial();
  }, [loadInitial]);

  useEffect(() => {
    if (!conversationId) return undefined;
    if (targetType === 'room') {
      joinRoom(conversationId);
    } else {
      joinConversation(conversationId);
    }
    return () => {
      if (targetType === 'room') {
        leaveRoom(conversationId);
      } else {
        leaveConversation(conversationId);
      }
    };
  }, [
    conversationId,
    targetType,
    joinConversation,
    leaveConversation,
    joinRoom,
    leaveRoom,
  ]);

  useEffect(() => {
    if (!socket || !conversationId) return undefined;

    const handleReceiveMessage = ({
      message: rawMsg,
      conversationId: msgConvId,
      roomId: msgRoomId,
    } = {}) => {
      const targetId = msgConvId || msgRoomId;
      if (String(targetId) !== String(conversationId) || !rawMsg) return;

      const message = normalizeMessage(rawMsg);
      setMessages((prev) => {
        if (
          prev.some(
            (m) =>
              m.id === message.id ||
              (message.clientTempId && m.clientTempId === message.clientTempId)
          )
        ) {
          return prev.map((m) =>
            m.clientTempId && m.clientTempId === message.clientTempId
              ? message
              : m
          );
        }
        return [...prev, message];
      });

      setConversation((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          lastMessage: {
            text: message.text,
            sender: message.senderId,
            createdAt: message.createdAt,
            type: message.type,
          },
        };
      });

      if (String(message.senderId) !== String(myId)) {
        markConversationAsRead(conversationId, targetType).catch(() => {});
      }
    };

    const handleTyping = ({
      conversationId: cId,
      roomId: rId,
      userId,
      user: typingUserObj,
    } = {}) => {
      const targetId = cId || rId;
      if (
        String(targetId) === String(conversationId) &&
        String(userId) !== String(myId)
      ) {
        setTypingUser(typingUserObj?.username || typingUserObj?.name || 'User');
      }
    };

    const handleStopTyping = ({
      conversationId: cId,
      roomId: rId,
      userId,
    } = {}) => {
      const targetId = cId || rId;
      if (
        String(targetId) === String(conversationId) &&
        String(userId) !== String(myId)
      ) {
        setTypingUser(null);
      }
    };

    const handleMessageStatus = ({
      conversationId: cId,
      messageId,
      status,
    } = {}) => {
      if (String(cId) !== String(conversationId)) return;
      setMessages((prev) =>
        prev.map((m) => {
          if (
            (messageId && m.id === String(messageId)) ||
            (!messageId && String(m.senderId) === String(myId))
          ) {
            return { ...m, status: status || 'read' };
          }
          return m;
        })
      );
    };

    const handleMessageError = ({
      conversationId: cId,
      roomId: rId,
      clientMessageId,
      message,
    } = {}) => {
      const targetId = cId || rId;
      if (targetId && String(targetId) !== String(conversationId)) return;
      if (clientMessageId) {
        setMessages((prev) =>
          prev.map((m) =>
            m.clientTempId === clientMessageId
              ? { ...m, failed: true, pending: false }
              : m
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
    socket.on('messageStatus', handleMessageStatus);
    socket.on('messageError', handleMessageError);

    return () => {
      socket.off('receiveMessage', handleReceiveMessage);
      socket.off('typing', handleTyping);
      socket.off('stopTyping', handleStopTyping);
      socket.off('messageStatus', handleMessageStatus);
      socket.off('messageError', handleMessageError);
    };
  }, [socket, conversationId, targetType, myId]);

  const loadOlderMessages = useCallback(async () => {
    if (loadingMore || !hasMore || !conversationId || !nextCursor) return;
    setLoadingMore(true);
    try {
      const msgData = await fetchConversationMessages(conversationId, {
        cursor: nextCursor,
        limit: 30,
        type: targetType,
      });
      const older = msgData.messages || [];
      setMessages((prev) => {
        const existingIds = new Set(prev.map((m) => m.id));
        const filtered = older.filter((m) => !existingIds.has(m.id));
        return [...filtered, ...prev];
      });
      setNextCursor(msgData.nextCursor || null);
      setHasMore(Boolean(msgData.hasMore));
    } catch (err) {
      // Ignore silent pagination failure
    } finally {
      setLoadingMore(false);
    }
  }, [loadingMore, hasMore, conversationId, nextCursor, targetType]);

  const sendMessage = useCallback(
    async (rawText) => {
      const text = String(rawText || '').trim();
      if (!text || !conversationId || sending) return false;

      if (conversation?.requestStatus === 'pending') {
        setError('Please accept the message request before sending messages.');
        return false;
      }

      const clientTempId = `tmp_${Date.now()}_${Math.random()
        .toString(36)
        .slice(2, 7)}`;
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
        emitStopTyping(
          targetType === 'room'
            ? { roomId: conversationId }
            : { conversationId }
        );
      }

      try {
        let confirmed;
        if (socket && socket.connected) {
          confirmed = await sendChatMessage({
            ...(targetType === 'room'
              ? { roomId: conversationId }
              : { conversationId }),
            text,
            clientTempId,
          });
        } else {
          const restRes = await sendMessageRest(conversationId, {
            text,
            clientTempId,
            type: targetType,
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
            m.clientTempId === clientTempId
              ? { ...m, failed: true, pending: false }
              : m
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
      targetType,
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
    const payload =
      targetType === 'room' ? { roomId: conversationId } : { conversationId };
    if (!isTypingRef.current) {
      isTypingRef.current = true;
      emitTyping(payload);
    }
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    typingTimeoutRef.current = setTimeout(() => {
      if (isTypingRef.current) {
        isTypingRef.current = false;
        emitStopTyping(payload);
      }
    }, 2000);
  }, [
    conversationId,
    conversation?.requestStatus,
    targetType,
    emitTyping,
    emitStopTyping,
  ]);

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
      await acceptMessageRequest(conversationId);
      setConversation((prev) =>
        prev
          ? {
              ...prev,
              isAccepted: true,
              requestStatus: 'accepted',
              isIncomingRequest: false,
              isOutgoingRequest: false,
            }
          : prev
      );
      return true;
    } catch (err) {
      setError(extractErrorMessage(err, 'Could not accept message request.'));
      return false;
    } finally {
      setActionLoading(false);
    }
  }, [conversationId]);

  const deleteRequest = useCallback(async () => {
    // PulseChat backend tracks acceptance via acceptedBy; deleting removes/dismisses locally.
    return true;
  }, []);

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
  };
}
