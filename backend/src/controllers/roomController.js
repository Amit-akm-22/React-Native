const Conversation = require('../models/Conversation');
const { serializeConversation } = require('../utils/conversationSerializer');

/**
 * POST /api/rooms
 */
async function createRoom(req, res, next) {
  try {
    const { name, description } = req.body || {};
    const trimmedName = String(name || '').trim();

    if (trimmedName.length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Room name must be at least 2 characters.',
      });
    }

    const room = await Conversation.create({
      type: 'room',
      name: trimmedName,
      description: String(description || '').trim(),
      participants: [req.userId],
      initiator: req.userId,
      requestStatus: 'accepted',
      lastMessage: {
        text: `${req.user.fullName} created the room`,
        sender: req.userId,
        createdAt: new Date(),
        type: 'system',
      },
    });

    await room.populate('participants', '-password');
    const onlineSet = req.app.get('onlineUsers') || new Set();

    return res.status(201).json({
      success: true,
      room: serializeConversation(room, req.userId, onlineSet),
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/rooms
 */
async function getRooms(req, res, next) {
  try {
    const rooms = await Conversation.find({ type: 'room' })
      .populate('participants', '-password')
      .sort({ updatedAt: -1 });

    const onlineSet = req.app.get('onlineUsers') || new Set();
    return res.json({
      success: true,
      rooms: rooms.map((r) => serializeConversation(r, req.userId, onlineSet)),
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/rooms/:id/join
 */
async function joinRoom(req, res, next) {
  try {
    const room = await Conversation.findOne({
      _id: req.params.id,
      type: 'room',
    });

    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Room not found.',
      });
    }

    const alreadyMember = room.participants.some(
      (id) => String(id) === req.userId
    );
    if (!alreadyMember) {
      room.participants.push(req.userId);
      await room.save();
    }

    await room.populate('participants', '-password');
    const onlineSet = req.app.get('onlineUsers') || new Set();
    const serialized = serializeConversation(room, req.userId, onlineSet);

    const io = req.app.get('io');
    if (io) {
      io.to(`room:${room._id.toString()}`).emit('roomUsers', {
        roomId: room._id.toString(),
        users: serialized.participants,
      });
    }

    return res.json({
      success: true,
      room: serialized,
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  createRoom,
  getRooms,
  joinRoom,
};
