const Conversation = require('../models/Conversation');
const { serializeConversation } = require('../utils/conversationSerializer');

/**
 * POST /api/requests/:id/accept
 * Accepts a pending message request addressed to the authenticated user.
 */
async function acceptRequest(req, res, next) {
  try {
    const conversation = await Conversation.findOne({
      _id: req.params.id,
      participants: req.userId,
    }).populate('participants', '-password');

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: 'Message request not found.',
      });
    }

    if (conversation.requestStatus === 'accepted') {
      const onlineSet = req.app.get('onlineUsers') || new Set();
      return res.json({
        success: true,
        message: 'Message request was already accepted.',
        conversation: serializeConversation(conversation, req.userId, onlineSet),
      });
    }

    if (conversation.requestStatus === 'rejected') {
      return res.status(400).json({
        success: false,
        message: 'This message request has already been deleted.',
      });
    }

    const isRecipient =
      (conversation.recipient && String(conversation.recipient) === req.userId) ||
      (conversation.initiator && String(conversation.initiator) !== req.userId);

    if (!isRecipient) {
      return res.status(403).json({
        success: false,
        message: 'Only the recipient can accept this message request.',
      });
    }

    conversation.requestStatus = 'accepted';
    await conversation.save();

    const onlineSet = req.app.get('onlineUsers') || new Set();
    const io = req.app.get('io');

    if (io) {
      io.to(`conversation:${conversation._id.toString()}`).emit('requestAccepted', {
        conversationId: conversation._id.toString(),
        acceptedBy: req.userId,
      });

      for (const participant of conversation.participants) {
        const pId = participant._id.toString();
        io.to(`user:${pId}`).emit('conversationUpdated', {
          conversation: serializeConversation(conversation, pId, onlineSet),
        });
      }
    }

    return res.json({
      success: true,
      message: 'Message request accepted.',
      conversation: serializeConversation(conversation, req.userId, onlineSet),
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/requests/:id/reject
 * Rejects/deletes a pending message request.
 */
async function rejectRequest(req, res, next) {
  try {
    const conversation = await Conversation.findOne({
      _id: req.params.id,
      participants: req.userId,
    });

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: 'Message request not found.',
      });
    }

    conversation.requestStatus = 'rejected';
    if (!conversation.deletedFor.some((id) => String(id) === req.userId)) {
      conversation.deletedFor.push(req.userId);
    }
    conversation.unreadCounts.set(req.userId, 0);
    await conversation.save();

    const io = req.app.get('io');
    if (io) {
      for (const participantId of conversation.participants) {
        io.to(`user:${String(participantId)}`).emit('requestRejected', {
          conversationId: conversation._id.toString(),
          rejectedBy: req.userId,
        });
      }
    }

    return res.json({
      success: true,
      message: 'Message request deleted.',
      conversationId: conversation._id.toString(),
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  acceptRequest,
  rejectRequest,
};
