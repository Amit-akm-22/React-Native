const User = require('../models/User');
const Conversation = require('../models/Conversation');
const Report = require('../models/Report');
const env = require('../config/env');
const { escapeRegex } = require('../utils/conversationSerializer');

function getStartOfToday() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
}

/**
 * GET /api/users
 */
async function getUsers(req, res, next) {
  try {
    const { filter, search, page = 1, limit = 25 } = req.query;
    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(50, Math.max(1, Number(limit) || 25));

    const query = {
      _id: { $ne: req.userId },
      role: { $ne: 'support' },
    };

    if (filter === 'today') {
      query.createdAt = { $gte: getStartOfToday() };
    }

    if (search && String(search).trim()) {
      const rx = new RegExp(escapeRegex(String(search).trim()), 'i');
      query.$or = [{ fullName: rx }, { username: rx }];
    }

    const [users, total] = await Promise.all([
      User.find(query)
        .sort({ isOnline: -1, createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum),
      User.countDocuments(query),
    ]);

    const onlineSet = req.app.get('onlineUsers') || new Set();
    const formatted = users.map((u) => {
      const safe = u.toSafeObject();
      safe.isOnline = onlineSet.has(safe.id) || safe.isOnline;
      return safe;
    });

    return res.json({
      success: true,
      users: formatted,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        hasMore: pageNum * limitNum < total,
      },
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/users/search?q=
 */
async function searchUsers(req, res, next) {
  try {
    const q = String(req.query.q || '').trim();
    const query = {
      _id: { $ne: req.userId },
      role: { $ne: 'support' },
    };

    if (q) {
      const rx = new RegExp(escapeRegex(q), 'i');
      query.$or = [{ fullName: rx }, { username: rx }];
    }

    const users = await User.find(query)
      .sort({ isOnline: -1, createdAt: -1 })
      .limit(25);

    const onlineSet = req.app.get('onlineUsers') || new Set();
    const formatted = users.map((u) => {
      const safe = u.toSafeObject();
      safe.isOnline = onlineSet.has(safe.id) || safe.isOnline;
      return safe;
    });

    return res.json({
      success: true,
      users: formatted,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/users/online
 */
async function getOnlineUsers(req, res, next) {
  try {
    const onlineSet = req.app.get('onlineUsers') || new Set();
    const onlineIds = Array.from(onlineSet).filter((id) => id !== req.userId);

    const users = await User.find({
      $or: [
        { _id: { $in: onlineIds } },
        { isOnline: true, _id: { $ne: req.userId } },
      ],
    }).limit(50);

    return res.json({
      success: true,
      users: users.map((u) => {
        const safe = u.toSafeObject();
        safe.isOnline = true;
        return safe;
      }),
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/users/stats
 */
async function getDashboardStats(req, res, next) {
  try {
    const startOfToday = getStartOfToday();
    const onlineSet = req.app.get('onlineUsers') || new Set();

    const [totalUsers, joinedTodayCount, referralCount, conversations] = await Promise.all([
      User.countDocuments({ role: { $ne: 'support' } }),
      User.countDocuments({ createdAt: { $gte: startOfToday }, role: { $ne: 'support' } }),
      User.countDocuments({ referredBy: req.userId }),
      Conversation.find({
        participants: req.userId,
        deletedFor: { $ne: req.userId },
        requestStatus: { $ne: 'rejected' },
      }),
    ]);

    let unreadMessagesCount = 0;
    let referralChatsCount = 0;
    let pendingRequestsCount = 0;

    for (const convo of conversations) {
      const unread = convo.unreadCounts?.get(req.userId) || 0;
      unreadMessagesCount += Number(unread);
      if (convo.isReferralChat) {
        referralChatsCount += 1;
      }
      if (
        convo.requestStatus === 'pending' &&
        String(convo.recipient) === req.userId
      ) {
        pendingRequestsCount += 1;
      }
    }

    const referralLink = req.user.referralCode
      ? `${env.appShareBaseUrl}?ref=${req.user.referralCode}`
      : '';

    return res.json({
      success: true,
      stats: {
        totalUsers,
        joinedTodayCount,
        onlineCount: onlineSet.size,
        unreadMessagesCount,
        yourChatsCount: conversations.length,
        referralCount,
        referralChatsCount,
        pendingRequestsCount,
        referralCode: req.user.referralCode || '',
        referralLink,
        resetsAt: '12:00 AM',
      },
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/users/referrals
 */
async function getReferrals(req, res, next) {
  try {
    const onlineSet = req.app.get('onlineUsers') || new Set();
    const referredUsers = await User.find({ referredBy: req.userId }).sort({
      createdAt: -1,
    });

    const formatted = referredUsers.map((u) => {
      const safe = u.toSafeObject();
      safe.isOnline = onlineSet.has(safe.id) || safe.isOnline;
      return safe;
    });

    const referralLink = req.user.referralCode
      ? `${env.appShareBaseUrl}?ref=${req.user.referralCode}`
      : '';

    return res.json({
      success: true,
      referralCode: req.user.referralCode || '',
      referralLink,
      count: formatted.length,
      referrals: formatted,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/users/:id
 */
async function getUserById(req, res, next) {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    const onlineSet = req.app.get('onlineUsers') || new Set();
    const safe = user.toSafeObject();
    safe.isOnline = onlineSet.has(safe.id) || safe.isOnline;
    safe.isBlocked = req.user.blockedUsers.some(
      (bId) => String(bId) === safe.id
    );

    return res.json({
      success: true,
      user: safe,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/users/:id/block
 */
async function blockUser(req, res, next) {
  try {
    const targetId = req.params.id;
    if (targetId === req.userId) {
      return res.status(400).json({
        success: false,
        message: 'You cannot block yourself.',
      });
    }

    await User.updateOne(
      { _id: req.userId },
      { $addToSet: { blockedUsers: targetId } }
    );

    return res.json({
      success: true,
      message: 'User has been blocked.',
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * DELETE /api/users/:id/block
 */
async function unblockUser(req, res, next) {
  try {
    await User.updateOne(
      { _id: req.userId },
      { $pull: { blockedUsers: req.params.id } }
    );

    return res.json({
      success: true,
      message: 'User has been unblocked.',
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/users/:id/report
 */
async function reportUser(req, res, next) {
  try {
    const { reason, conversationId } = req.body || {};
    const report = await Report.create({
      reporter: req.userId,
      reportedUser: req.params.id,
      conversation: conversationId || null,
      reason: String(reason || 'Inappropriate behavior').trim().slice(0, 500),
    });

    return res.status(201).json({
      success: true,
      message: 'Report submitted for review.',
      reportId: report._id.toString(),
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getUsers,
  searchUsers,
  getOnlineUsers,
  getDashboardStats,
  getReferrals,
  getUserById,
  blockUser,
  unblockUser,
  reportUser,
};
