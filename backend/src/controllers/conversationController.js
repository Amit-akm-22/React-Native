const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const User = require('../models/User');
const {
  serializeConversation,
  serializeMessage,
} = require('../utils/conversationSerializer');

async function ensureSupportAccount() {
  let supportUser = await User.findOne({ role: 'support' });
  if (!supportUser) {
    supportUser = await User.create({
      fullName: 'Support Team',
      username: 'support_helpdesk',
      email: 'support@realtimechat.local',
      password: 'SupportAccount#2026!',
      role: 'support',
      badge: 'Gold',
      level: 5,
      bio: 'Official Real-Time Chat Support Team',
      isOnline: true,
    });
  }
  return supportUser;
}

/**
 * GET /api/conversations
 */
async function getConversations(req, res, next) {
  try {
    const { tab = 'your', filter = 'all', q = '', sort = 'latest' } = req.query;
    const onlineSet = req.app.get('onlineUsers') || new Set();

    const query = {
      participants: req.userId,
      deletedFor: { $ne: req.userId },
      requestStatus: { $ne: 'rejected' },
    };

    if (tab === 'referral') {
      query.isReferralChat = true;
    } else if (tab === 'support') {
      query.type = 'support';
    } else {
      query.type = { $in: ['direct', 'support'] };
    }

    if (filter === 'accepted') {
      query.requestStatus = 'accepted';
    } else if (filter === 'favourites') {
      query.favourites = req.userId;
    }

    const sortCriteria =
      sort === 'oldest' ? { updatedAt: 1 } : { 'lastMessage.createdAt': -1, updatedAt: -1 };

    const conversations = await Conversation.find(query)
      .populate('participants', '-password')
      .sort(sortCriteria);

    let items = conversations.map((c) => serializeConversation(c, req.userId, onlineSet));

    if (filter === 'unread') {
      items = items.filter((item) => item.unreadCount > 0);
    }

    if (sort === 'unread') {
      items.sort((a, b) => b.unreadCount - a.unreadCount);
    }

    const searchTerm = String(q || '').trim().toLowerCase();
    if (searchTerm) {
      items = items.filter((item) => {
        const name = (item.otherParticipant?.fullName || item.name || '').toLowerCase();
        const username = (item.otherParticipant?.username || '').toLowerCase();
        const preview = (item.lastMessage?.text || '').toLowerCase();
        return (
          name.includes(searchTerm) ||
          username.includes(searchTerm) ||
          preview.includes(searchTerm)
        );
      });
    }

    return res.json({
      success: true,
      conversations: items,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/conversations/direct
 */
async function createOrGetDirectConversation(req, res, next) {
  try {
    const { recipientId, initialMessage } = req.body || {};

    if (!recipientId) {
      return res.status(400).json({
        success: false,
        message: 'recipientId is required.',
      });
    }

    if (String(recipientId) === req.userId) {
      return res.status(400).json({
        success: false,
        message: 'Cannot create a conversation with yourself.',
      });
    }

    const targetUser = await User.findById(recipientId);
    if (!targetUser) {
      return res.status(404).json({
        success: false,
        message: 'Recipient user not found.',
      });
    }

    const onlineSet = req.app.get('onlineUsers') || new Set();

    let conversation = await Conversation.findOne({
      type: 'direct',
      participants: { $all: [req.userId, recipientId], $size: 2 },
      requestStatus: { $ne: 'rejected' },
    }).populate('participants', '-password');

    let isNew = false;

    if (!conversation) {
      isNew = true;
      const isReferral =
        String(targetUser.referredBy || '') === req.userId ||
        String(req.user.referredBy || '') === String(recipientId);

      const textPreview = initialMessage ? String(initialMessage).trim() : '';

      conversation = await Conversation.create({
        type: 'direct',
        participants: [req.userId, recipientId],
        initiator: req.userId,
        recipient: recipientId,
        requestStatus: 'pending',
        isReferralChat: isReferral,
        unreadCounts: new Map([[String(recipientId), textPreview ? 1 : 0]]),
        participantMessageCounts: new Map([
          [req.userId, textPreview ? 1 : 0],
          [String(recipientId), 0],
        ]),
        lastMessage: {
          text: textPreview || 'Message request sent',
          sender: req.userId,
          createdAt: new Date(),
          type: 'text',
        },
      });

      if (textPreview) {
        await Message.create({
          conversation: conversation._id,
          sender: req.userId,
          text: textPreview,
          status: 'sent',
          readBy: [req.userId],
        });
      }

      conversation = await Conversation.findById(conversation._id).populate(
        'participants',
        '-password'
      );
    }

    const serialized = serializeConversation(conversation, req.userId, onlineSet);

    if (isNew) {
      const io = req.app.get('io');
      if (io) {
        const recipientView = serializeConversation(conversation, String(recipientId), onlineSet);
        io.to(`user:${recipientId}`).emit('conversationUpdated', {
          conversation: recipientView,
        });
      }
    }

    return res.status(isNew ? 201 : 200).json({
      success: true,
      conversation: serialized,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/conversations/support
 */
async function getOrCreateSupportConversation(req, res, next) {
  try {
    const supportUser = await ensureSupportAccount();
    const onlineSet = req.app.get('onlineUsers') || new Set();

    let conversation = await Conversation.findOne({
      type: 'support',
      participants: { $all: [req.userId, supportUser._id] },
    }).populate('participants', '-password');

    if (!conversation) {
      conversation = await Conversation.create({
        type: 'support',
        participants: [req.userId, supportUser._id],
        initiator: supportUser._id,
        recipient: req.userId,
        requestStatus: 'accepted',
        unreadCounts: new Map([[req.userId, 1]]),
        participantMessageCounts: new Map([[supportUser._id.toString(), 1]]),
        lastMessage: {
          text: 'Welcome to Real-Time Chat Support! How can we help you today?',
          sender: supportUser._id,
          createdAt: new Date(),
          type: 'text',
        },
      });

      await Message.create({
        conversation: conversation._id,
        sender: supportUser._id,
        text: 'Welcome to Real-Time Chat Support! How can we help you today?',
        status: 'delivered',
        readBy: [supportUser._id],
      });

      conversation = await Conversation.findById(conversation._id).populate(
        'participants',
        '-password'
      );
    }

    return res.json({
      success: true,
      conversation: serializeConversation(conversation, req.userId, onlineSet),
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/conversations/:id
 */
async function getConversationById(req, res, next) {
  try {
    const conversation = await Conversation.findOne({
      _id: req.params.id,
      participants: req.userId,
    }).populate('participants', '-password');

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: 'Conversation not found.',
      });
    }

    const onlineSet = req.app.get('onlineUsers') || new Set();
    return res.json({
      success: true,
      conversation: serializeConversation(conversation, req.userId, onlineSet),
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/conversations/:id/messages
 */
async function getMessages(req, res, next) {
  try {
    const conversation = await Conversation.findOne({
      _id: req.params.id,
      participants: req.userId,
    });

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: 'Conversation not found or access denied.',
      });
    }

    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(60, Math.max(1, Number(req.query.limit) || 30));

    const [messagesDesc, total] = await Promise.all([
      Message.find({ conversation: conversation._id })
        .populate('sender', 'fullName username avatar')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Message.countDocuments({ conversation: conversation._id }),
    ]);

    const ordered = messagesDesc.reverse().map(serializeMessage);

    return res.json({
      success: true,
      messages: ordered,
      pagination: {
        page,
        limit,
        total,
        hasMore: page * limit < total,
      },
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/conversations/:id/messages
 */
async function sendMessageRest(req, res, next) {
  try {
    const { text, clientTempId, type = 'text', attachmentUrl = '' } = req.body || {};
    const trimmed = String(text || '').trim();

    if (!trimmed) {
      return res.status(400).json({
        success: false,
        message: 'Message text cannot be empty.',
      });
    }

    const conversation = await Conversation.findOne({
      _id: req.params.id,
      participants: req.userId,
    }).populate('participants', '-password');

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: 'Conversation not found.',
      });
    }

    if (conversation.requestStatus === 'rejected') {
      return res.status(403).json({
        success: false,
        message: 'This message request has been rejected.',
      });
    }

    if (conversation.requestStatus === 'pending') {
      return res.status(403).json({
        success: false,
        message: 'Accept the message request before sending messages.',
      });
    }

    const otherParticipant = conversation.participants.find(
      (p) => p._id.toString() !== req.userId
    );
    if (
      otherParticipant &&
      (otherParticipant.blockedUsers?.some((b) => String(b) === req.userId) ||
        req.user.blockedUsers?.some((b) => String(b) === otherParticipant._id.toString()))
    ) {
      return res.status(403).json({
        success: false,
        message: 'Messaging is unavailable because one user has blocked the other.',
      });
    }

    const message = await Message.create({
      conversation: conversation._id,
      sender: req.userId,
      text: trimmed,
      type,
      attachmentUrl,
      clientTempId: clientTempId || '',
      status: 'sent',
      readBy: [req.userId],
    });

    await message.populate('sender', 'fullName username avatar');

    conversation.lastMessage = {
      text: trimmed,
      sender: req.userId,
      createdAt: message.createdAt,
      type,
    };

    const currentSenderCount = Number(
      conversation.participantMessageCounts.get(req.userId) || 0
    );
    conversation.participantMessageCounts.set(req.userId, currentSenderCount + 1);

    for (const participant of conversation.participants) {
      const pId = participant._id.toString();
      if (pId !== req.userId) {
        const prevUnread = Number(conversation.unreadCounts.get(pId) || 0);
        conversation.unreadCounts.set(pId, prevUnread + 1);
      }
    }

    await conversation.save();

    const serializedMsg = serializeMessage(message);
    const io = req.app.get('io');
    const onlineSet = req.app.get('onlineUsers') || new Set();

    if (io) {
      io.to(`conversation:${conversation._id.toString()}`).emit('receiveMessage', {
        message: serializedMsg,
        conversationId: conversation._id.toString(),
      });
      for (const participant of conversation.participants) {
        const pId = participant._id.toString();
        io.to(`user:${pId}`).emit('conversationUpdated', {
          conversation: serializeConversation(conversation, pId, onlineSet),
        });
      }
    }

    return res.status(201).json({
      success: true,
      message: serializedMsg,
      conversation: serializeConversation(conversation, req.userId, onlineSet),
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * PATCH /api/conversations/:id/read
 */
async function markAsRead(req, res, next) {
  try {
    const conversation = await Conversation.findOne({
      _id: req.params.id,
      participants: req.userId,
    });

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: 'Conversation not found.',
      });
    }

    conversation.unreadCounts.set(req.userId, 0);
    await conversation.save();

    await Message.updateMany(
      {
        conversation: conversation._id,
        sender: { $ne: req.userId },
        readBy: { $ne: req.userId },
      },
      {
        $addToSet: { readBy: req.userId },
        $set: { status: 'read' },
      }
    );

    const io = req.app.get('io');
    if (io) {
      io.to(`conversation:${conversation._id.toString()}`).emit('messageStatus', {
        conversationId: conversation._id.toString(),
        readByUserId: req.userId,
        status: 'read',
      });
    }

    return res.json({
      success: true,
      conversationId: conversation._id.toString(),
      unreadCount: 0,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * PATCH /api/conversations/:id/favourite
 */
async function toggleFavourite(req, res, next) {
  try {
    const conversation = await Conversation.findOne({
      _id: req.params.id,
      participants: req.userId,
    });

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: 'Conversation not found.',
      });
    }

    const alreadyFav = conversation.favourites.some(
      (id) => String(id) === req.userId
    );

    if (alreadyFav) {
      conversation.favourites = conversation.favourites.filter(
        (id) => String(id) !== req.userId
      );
    } else {
      conversation.favourites.push(req.userId);
    }

    await conversation.save();

    return res.json({
      success: true,
      isFavourite: !alreadyFav,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/conversations/:id/reward-claim
 */
async function claimRewardBonus(req, res, next) {
  try {
    const conversation = await Conversation.findOne({
      _id: req.params.id,
      participants: req.userId,
    });

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: 'Conversation not found.',
      });
    }

    const alreadyClaimed = conversation.rewardClaimedBy.some(
      (id) => String(id) === req.userId
    );
    if (alreadyClaimed) {
      return res.status(400).json({
        success: false,
        message: 'Bonus already claimed for this conversation.',
      });
    }

    const otherId = conversation.participants.find(
      (p) => String(p) !== req.userId
    );
    const youCount = Number(
      conversation.participantMessageCounts.get(req.userId) || 0
    );
    const otherCount = otherId
      ? Number(conversation.participantMessageCounts.get(String(otherId)) || 0)
      : 0;

    if (youCount < 10 || otherCount < 10) {
      return res.status(400).json({
        success: false,
        message: 'Complete 10 messages each before claiming the +10 Pts bonus.',
      });
    }

    conversation.rewardClaimedBy.push(req.userId);
    await conversation.save();

    req.user.points = (req.user.points || 0) + 10;
    await req.user.save();

    return res.json({
      success: true,
      message: '+10 Pts bonus unlocked!',
      points: req.user.points,
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getConversations,
  createOrGetDirectConversation,
  getOrCreateSupportConversation,
  getConversationById,
  getMessages,
  sendMessageRest,
  markAsRead,
  toggleFavourite,
  claimRewardBonus,
};
