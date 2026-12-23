const User = require('../models/User');
const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const { verifyAccessToken } = require('../utils/tokens');
const {
  serializeConversation,
  serializeMessage,
} = require('../utils/conversationSerializer');

/**
 * Configures authenticated Socket.IO real-time messaging, rooms, presence, and typing.
 */
function setupSocketIO(io, app) {
  const userSockets = new Map();
  const onlineUsers = new Set();

  app.set('onlineUsers', onlineUsers);
  app.set('io', io);

  io.use(async (socket, next) => {
    try {
      const authToken =
        socket.handshake.auth?.token ||
        socket.handshake.query?.token ||
        (socket.handshake.headers?.authorization || '').replace(/^Bearer\s+/i, '');

      if (!authToken) {
        return next(new Error('Authentication token required'));
      }

      const payload = verifyAccessToken(authToken);
      if (payload.type !== 'access') {
        return next(new Error('Invalid token type'));
      }

      const user = await User.findById(payload.sub);
      if (!user) {
        return next(new Error('User not found'));
      }

      socket.userId = user._id.toString();
      socket.user = user;
      return next();
    } catch (error) {
      return next(new Error(error.name === 'TokenExpiredError' ? 'TOKEN_EXPIRED' : 'UNAUTHORIZED'));
    }
  });

  io.on('connection', async (socket) => {
    const userId = socket.userId;

    if (!userSockets.has(userId)) {
      userSockets.set(userId, new Set());
    }
    const sockets = userSockets.get(userId);
    const isFirstConnection = sockets.size === 0;
    sockets.add(socket.id);
    onlineUsers.add(userId);

    socket.join(`user:${userId}`);

    if (isFirstConnection) {
      await User.updateOne(
        { _id: userId },
        { $set: { isOnline: true, lastSeen: new Date() } }
      );
      socket.broadcast.emit('userOnline', {
        userId,
        username: socket.user.username,
      });
    }

    socket.emit('onlineUsers', {
      userIds: Array.from(onlineUsers),
    });

    socket.on('joinConversation', async (payload = {}, callback) => {
      const ack = typeof callback === 'function' ? callback : () => {};
      try {
        const conversationId =
          typeof payload === 'string' ? payload : payload.conversationId;
        if (!conversationId) return ack({ success: false });

        const conversation = await Conversation.findOne({
          _id: conversationId,
          participants: userId,
        });

        if (!conversation) {
          socket.emit('messageError', {
            conversationId,
            message: 'Unauthorized conversation access.',
          });
          return ack({ success: false, message: 'Unauthorized conversation access.' });
        }

        socket.join(`conversation:${conversationId}`);
        return ack({ success: true, conversationId });
      } catch (err) {
        socket.emit('messageError', {
          message: 'Failed to join conversation.',
        });
        return ack({ success: false });
      }
    });

    socket.on('leaveConversation', (payload = {}) => {
      const conversationId =
        typeof payload === 'string' ? payload : payload.conversationId;
      if (conversationId) {
        socket.leave(`conversation:${conversationId}`);
      }
    });

    socket.on('joinRoom', async (payload = {}) => {
      try {
        const roomId = typeof payload === 'string' ? payload : payload.roomId;
        if (!roomId) return;

        const room = await Conversation.findOne({
          _id: roomId,
          type: 'room',
        }).populate('participants', '-password');

        if (!room) {
          socket.emit('messageError', { message: 'Room not found.' });
          return;
        }

        if (!room.participants.some((p) => p._id.toString() === userId)) {
          room.participants.push(userId);
          await room.save();
          await room.populate('participants', '-password');
        }

        socket.join(`room:${roomId}`);
        socket.join(`conversation:${roomId}`);

        io.to(`room:${roomId}`).emit('roomUsers', {
          roomId,
          users: room.participants.map((p) => p.toSafeObject()),
        });
      } catch (err) {
        socket.emit('messageError', { message: 'Failed to join room.' });
      }
    });

    socket.on('leaveRoom', async (payload = {}) => {
      try {
        const roomId = typeof payload === 'string' ? payload : payload.roomId;
        if (!roomId) return;

        socket.leave(`room:${roomId}`);
        socket.leave(`conversation:${roomId}`);

        const room = await Conversation.findOne({
          _id: roomId,
          type: 'room',
        }).populate('participants', '-password');

        if (room) {
          io.to(`room:${roomId}`).emit('roomUsers', {
            roomId,
            users: room.participants.map((p) => p.toSafeObject()),
          });
        }
      } catch (err) {
        // Ignore non-fatal leave error
      }
    });

    socket.on('chatMessage', async (payload = {}, callback) => {
      const ack = typeof callback === 'function' ? callback : () => {};
      try {
        const {
          conversationId,
          text,
          clientTempId = '',
          type = 'text',
          attachmentUrl = '',
        } = payload || {};

        const trimmed = String(text || '').trim();
        if (!conversationId || !trimmed) {
          const errObj = {
            conversationId,
            clientTempId,
            message: 'Message text and conversationId are required.',
          };
          socket.emit('messageError', errObj);
          return ack({ success: false, ...errObj });
        }

        const conversation = await Conversation.findOne({
          _id: conversationId,
          participants: userId,
        }).populate('participants', '-password');

        if (!conversation) {
          const errObj = {
            conversationId,
            clientTempId,
            message: 'Unauthorized conversation.',
          };
          socket.emit('messageError', errObj);
          return ack({ success: false, ...errObj });
        }

        if (conversation.requestStatus === 'rejected') {
          const errObj = {
            conversationId,
            clientTempId,
            message: 'This message request has been deleted.',
          };
          socket.emit('messageError', errObj);
          return ack({ success: false, ...errObj });
        }

        if (conversation.requestStatus === 'pending') {
          const errObj = {
            conversationId,
            clientTempId,
            message: 'Message request must be accepted before chatting.',
          };
          socket.emit('messageError', errObj);
          return ack({ success: false, ...errObj });
        }

        const senderDoc = await User.findById(userId);
        const otherParticipant = conversation.participants.find(
          (p) => p._id.toString() !== userId
        );

        if (
          otherParticipant &&
          (otherParticipant.blockedUsers?.some((b) => String(b) === userId) ||
            senderDoc?.blockedUsers?.some(
              (b) => String(b) === otherParticipant._id.toString()
            ))
        ) {
          const errObj = {
            conversationId,
            clientTempId,
            message: 'Cannot send message because user is blocked.',
          };
          socket.emit('messageError', errObj);
          return ack({ success: false, ...errObj });
        }

        const anyOtherOnline = conversation.participants.some(
          (p) => p._id.toString() !== userId && onlineUsers.has(p._id.toString())
        );

        const message = await Message.create({
          conversation: conversation._id,
          sender: userId,
          text: trimmed,
          type,
          attachmentUrl,
          clientTempId,
          status: anyOtherOnline ? 'delivered' : 'sent',
          readBy: [userId],
        });

        await message.populate('sender', 'fullName username avatar');

        conversation.lastMessage = {
          text: trimmed,
          sender: userId,
          createdAt: message.createdAt,
          type,
        };

        const currentCount = Number(
          conversation.participantMessageCounts.get(userId) || 0
        );
        conversation.participantMessageCounts.set(userId, currentCount + 1);

        for (const participant of conversation.participants) {
          const pId = participant._id.toString();
          if (pId !== userId) {
            const prevUnread = Number(conversation.unreadCounts.get(pId) || 0);
            conversation.unreadCounts.set(pId, prevUnread + 1);
          }
        }

        await conversation.save();

        const serializedMsg = serializeMessage(message);

        let broadcastTarget = io.to(`conversation:${conversationId}`);
        for (const participant of conversation.participants) {
          broadcastTarget = broadcastTarget.to(`user:${participant._id.toString()}`);
        }

        broadcastTarget.emit('receiveMessage', {
          message: serializedMsg,
          conversationId,
        });

        io.to(`conversation:${conversationId}`).emit('messageStatus', {
          conversationId,
          messageId: serializedMsg.id,
          clientTempId,
          status: serializedMsg.status,
        });

        for (const participant of conversation.participants) {
          const pId = participant._id.toString();
          io.to(`user:${pId}`).emit('conversationUpdated', {
            conversation: serializeConversation(conversation, pId, onlineUsers),
          });
        }

        return ack({ success: true, message: serializedMsg });
      } catch (err) {
        const errObj = { message: 'Failed to send message.' };
        socket.emit('messageError', errObj);
        return ack({ success: false, ...errObj });
      }
    });

    socket.on('typing', async (payload = {}) => {
      const conversationId =
        typeof payload === 'string' ? payload : payload.conversationId;
      if (!conversationId) return;

      const isMember = await Conversation.exists({
        _id: conversationId,
        participants: userId,
        requestStatus: 'accepted',
      });
      if (!isMember) return;

      socket.to(`conversation:${conversationId}`).emit('typing', {
        conversationId,
        userId,
        username: socket.user.username,
      });
    });

    socket.on('stopTyping', async (payload = {}) => {
      const conversationId =
        typeof payload === 'string' ? payload : payload.conversationId;
      if (!conversationId) return;

      socket.to(`conversation:${conversationId}`).emit('stopTyping', {
        conversationId,
        userId,
      });
    });

    socket.on('disconnect', async () => {
      const set = userSockets.get(userId);
      if (set) {
        set.delete(socket.id);
        if (set.size === 0) {
          userSockets.delete(userId);
          onlineUsers.delete(userId);
          const lastSeen = new Date();
          await User.updateOne(
            { _id: userId },
            { $set: { isOnline: false, lastSeen } }
          );
          socket.broadcast.emit('userOffline', {
            userId,
            lastSeen,
          });
        }
      }
    });
  });
}

module.exports = { setupSocketIO };
