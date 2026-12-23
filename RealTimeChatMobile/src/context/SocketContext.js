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

    // Reuse active socket when token refreshes so listeners do not duplicate
    if (socketRef.current) {
      socketRef.current.auth = { token: accessToken };
      if (!socketRef.current.connected) {
        socketRef.current.connect();
      }
      return undefined;
    }

    setConnectionStatus('connecting');
    const socket = io(socketUrl, {
      auth: { token: accessToken },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1200,
      reconnectionDelayMax: 8000,
      timeout: 15000,
    });

    socketRef.current = socket;

    const onConnect = () => {
      setConnectionStatus('connected');
    };

    const onDisconnect = () => {
      setConnectionStatus('reconnecting');
    };

    const onReconnectAttempt = () => {
      setConnectionStatus('reconnecting');
    };

    const onConnectError = async (err) => {
      setConnectionStatus('reconnecting');
      if (err?.message === 'TOKEN_EXPIRED') {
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
      if (nextState === 'active' && socketRef.current && !socketRef.current.connected) {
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
    if (socketRef.current && conversationId) {
      socketRef.current.emit('joinConversation', { conversationId });
    }
  }, []);

  const leaveConversation = useCallback((conversationId) => {
    if (socketRef.current && conversationId) {
      socketRef.current.emit('leaveConversation', { conversationId });
    }
  }, []);

  const joinRoom = useCallback((roomId) => {
    if (socketRef.current && roomId) {
      socketRef.current.emit('joinRoom', { roomId });
    }
  }, []);

  const leaveRoom = useCallback((roomId) => {
    if (socketRef.current && roomId) {
      socketRef.current.emit('leaveRoom', { roomId });
    }
  }, []);

  const sendChatMessage = useCallback(
    ({ conversationId, text, clientTempId, type = 'text', attachmentUrl = '' }) =>
      new Promise((resolve, reject) => {
        const socket = socketRef.current;
        if (!socket || !socket.connected) {
          reject(new Error('Socket disconnected'));
          return;
        }
        socket.emit(
          'chatMessage',
          { conversationId, text, clientTempId, type, attachmentUrl },
          (ack) => {
            if (ack?.success) {
              resolve(ack.message);
            } else {
              reject(new Error(ack?.message || 'Failed to deliver message'));
            }
          }
        );
      }),
    []
  );

  const emitTyping = useCallback((conversationId) => {
    if (socketRef.current && conversationId) {
      socketRef.current.emit('typing', { conversationId });
    }
  }, []);

  const emitStopTyping = useCallback((conversationId) => {
    if (socketRef.current && conversationId) {
      socketRef.current.emit('stopTyping', { conversationId });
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
