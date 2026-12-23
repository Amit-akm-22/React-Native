import React, {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AppState } from 'react-native';
import { io } from 'socket.io-client';
import { useAuth } from '../hooks/useAuth';
import { getActiveHost, performTokenRefresh } from '../services/api';
import { normalizeMessage } from '../services/chatService';
import { PRODUCTION_WEB_ORIGIN } from '../utils/constants';

export const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const { isAuthenticated, accessToken } = useAuth();
  const socketRef = useRef(null);
  const [connectionStatus, setConnectionStatus] = useState('disconnected');
  const [onlineUserMap, setOnlineUserMap] = useState({});

  useEffect(() => {
    if (!isAuthenticated || !accessToken) {
      if (socketRef.current) {
        socketRef.current.removeAllListeners();
        socketRef.current.disconnect();
        socketRef.current = null;
      }
      setConnectionStatus('disconnected');
      setOnlineUserMap({});
      return undefined;
    }

    const socketUrl = getActiveHost();
    if (!socketUrl) {
      setConnectionStatus('disconnected');
      return undefined;
    }

    if (socketRef.current) {
      socketRef.current.auth = { token: accessToken };
      if (!socketRef.current.connected) {
        socketRef.current.connect();
      }
      return undefined;
    }

    setConnectionStatus('connecting');
    const isDevBuild = typeof __DEV__ !== 'undefined' && __DEV__;
    const isLocalHost = /127\.0\.0\.1|localhost|10\.0\.2\.2/i.test(socketUrl);
    const originHeader =
      isDevBuild && isLocalHost
        ? 'http://localhost:5173'
        : PRODUCTION_WEB_ORIGIN && /^https:\/\//i.test(PRODUCTION_WEB_ORIGIN.trim())
        ? PRODUCTION_WEB_ORIGIN.trim().replace(/\/+$/, '')
        : null;

    const socket = io(socketUrl, {
      auth: { token: accessToken },
      transports: ['websocket'],
      ...(originHeader
        ? {
            extraHeaders: {
              Origin: originHeader,
            },
          }
        : {}),
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1200,
      reconnectionDelayMax: 8000,
      timeout: 30000,
    });

    socketRef.current = socket;

    const onConnect = () => {
      console.log('Socket connected to', socketUrl);
      setConnectionStatus('connected');
    };

    const onDisconnect = (reason) => {
      console.log('Socket disconnected:', reason);
      setConnectionStatus('reconnecting');
    };

    const onReconnectAttempt = () => {
      setConnectionStatus('reconnecting');
    };

    const onConnectError = async (err) => {
      console.log('Socket connect_error:', err?.message, socketUrl);
      setConnectionStatus('reconnecting');
      const msg = String(err?.message || '').toLowerCase();
      if (msg.includes('expired')) {
        try {
          const freshToken = await performTokenRefresh();
          socket.auth = { token: freshToken };
          socket.connect();
        } catch (refreshError) {
          // Handled by AuthContext session expiration
        }
      }
    };

    const onOnlineUsers = ({ userIds = [] } = {}) => {
      const next = {};
      for (const id of userIds) {
        next[String(id)] = true;
      }
      setOnlineUserMap(next);
    };

    const onUserOnline = ({ userId } = {}) => {
      if (!userId) return;
      setOnlineUserMap((prev) => ({ ...prev, [String(userId)]: true }));
    };

    const onUserOffline = ({ userId } = {}) => {
      if (!userId) return;
      setOnlineUserMap((prev) => {
        if (!prev[String(userId)]) return prev;
        const copy = { ...prev };
        delete copy[String(userId)];
        return copy;
      });
    };

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.io.on('reconnect_attempt', onReconnectAttempt);
    socket.on('connect_error', onConnectError);
    socket.on('onlineUsers', onOnlineUsers);
    socket.on('userOnline', onUserOnline);
    socket.on('userOffline', onUserOffline);

    const appStateSub = AppState.addEventListener('change', (nextState) => {
      if (
        nextState === 'active' &&
        socketRef.current &&
        !socketRef.current.connected
      ) {
        socketRef.current.connect();
      }
    });

    return () => {
      appStateSub.remove();
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.io.off('reconnect_attempt', onReconnectAttempt);
      socket.off('connect_error', onConnectError);
      socket.off('onlineUsers', onOnlineUsers);
      socket.off('userOnline', onUserOnline);
      socket.off('userOffline', onUserOffline);
      socket.disconnect();
      socketRef.current = null;
    };
  }, [isAuthenticated, accessToken]);

  const joinConversation = useCallback((conversationId) => {
    return new Promise((resolve) => {
      if (!socketRef.current || !conversationId) {
        resolve(null);
        return;
      }
      socketRef.current.emit('joinConversation', { conversationId }, (ack) => {
        resolve(ack || null);
      });
    });
  }, []);

  const leaveConversation = useCallback((conversationId) => {
    if (socketRef.current && conversationId) {
      socketRef.current.emit('leaveConversation', { conversationId });
    }
  }, []);

  const joinRoom = useCallback((roomId) => {
    return new Promise((resolve) => {
      if (!socketRef.current || !roomId) {
        resolve(null);
        return;
      }
      socketRef.current.emit('joinRoom', { roomId }, (ack) => {
        resolve(ack || null);
      });
    });
  }, []);

  const leaveRoom = useCallback((roomId) => {
    if (socketRef.current && roomId) {
      socketRef.current.emit('leaveRoom', { roomId });
    }
  }, []);

  const sendChatMessage = useCallback(
    ({ conversationId, roomId, text, clientTempId, type = 'text' }) =>
      new Promise((resolve, reject) => {
        const socket = socketRef.current;
        if (!socket || !socket.connected) {
          reject(new Error('Socket disconnected'));
          return;
        }
        const payload = {
          content: text,
          messageType: type,
          clientMessageId: clientTempId,
          ...(roomId ? { roomId } : { conversationId }),
        };
        socket.emit('chatMessage', payload, (ack) => {
          if (ack?.ok) {
            resolve(normalizeMessage(ack.message));
          } else {
            reject(
              new Error(ack?.error || ack?.message || 'Failed to deliver message')
            );
          }
        });
      }),
    []
  );

  const emitTyping = useCallback(({ conversationId, roomId }) => {
    if (socketRef.current && (conversationId || roomId)) {
      socketRef.current.emit('typing', {
        ...(roomId ? { roomId } : { conversationId }),
      });
    }
  }, []);

  const emitStopTyping = useCallback(({ conversationId, roomId }) => {
    if (socketRef.current && (conversationId || roomId)) {
      socketRef.current.emit('stopTyping', {
        ...(roomId ? { roomId } : { conversationId }),
      });
    }
  }, []);

  const isUserOnline = useCallback(
    (userId) => Boolean(userId && onlineUserMap[String(userId)]),
    [onlineUserMap]
  );

  const value = useMemo(
    () => ({
      socket: socketRef.current,
      connectionStatus,
      onlineUserMap,
      isUserOnline,
      joinConversation,
      leaveConversation,
      joinRoom,
      leaveRoom,
      sendChatMessage,
      emitTyping,
      emitStopTyping,
    }),
    [
      connectionStatus,
      onlineUserMap,
      isUserOnline,
      joinConversation,
      leaveConversation,
      joinRoom,
      leaveRoom,
      sendChatMessage,
      emitTyping,
      emitStopTyping,
    ]
  );

  return (
    <SocketContext.Provider value={value}>{children}</SocketContext.Provider>
  );
}
