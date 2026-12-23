const User = require('../models/User');
const RefreshToken = require('../models/RefreshToken');
const {
  hashToken,
  verifyRefreshToken,
  issueAuthSession,
} = require('../utils/tokens');

/**
 * POST /api/auth/register
 */
async function register(req, res, next) {
  try {
    const { fullName, username, email, password, referralCode, deviceInfo } = req.body;

    if (!fullName || !username || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Full name, username, email, and password are required.',
      });
    }

    if (String(password).length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long.',
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const normalizedUsername = String(username).trim().toLowerCase();

    const existing = await User.findOne({
      $or: [{ email: normalizedEmail }, { username: normalizedUsername }],
    });

    if (existing) {
      const conflictField =
        existing.email === normalizedEmail ? 'email address' : 'username';
      return res.status(409).json({
        success: false,
        message: `An account with that ${conflictField} already exists.`,
      });
    }

    let referredByUser = null;
    if (referralCode && String(referralCode).trim()) {
      referredByUser = await User.findOne({
        referralCode: String(referralCode).trim().toUpperCase(),
      });
    }

    const user = await User.create({
      fullName: String(fullName).trim(),
      username: normalizedUsername,
      email: normalizedEmail,
      password,
      referredBy: referredByUser ? referredByUser._id : null,
      points: 100,
      balance: 0,
      isOnline: true,
      lastSeen: new Date(),
    });

    const { accessToken, refreshToken } = await issueAuthSession(
      user,
      deviceInfo || 'Android App'
    );

    return res.status(201).json({
      success: true,
      message: 'Account registered successfully.',
      user: user.toSafeObject(),
      accessToken,
      refreshToken,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/auth/login
 */
async function login(req, res, next) {
  try {
    const { identifier, email, username, password, deviceInfo } = req.body;
    const loginKey = String(identifier || email || username || '').trim().toLowerCase();

    if (!loginKey || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email/username and password are required.',
      });
    }

    const user = await User.findOne({
      $or: [{ email: loginKey }, { username: loginKey }],
    }).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials.',
      });
    }

    const isMatch = await user.comparePassword(String(password));
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials.',
      });
    }

    user.isOnline = true;
    user.lastSeen = new Date();
    await user.save();

    const { accessToken, refreshToken } = await issueAuthSession(
      user,
      deviceInfo || 'Android App'
    );

    return res.json({
      success: true,
      message: 'Signed in successfully.',
      user: user.toSafeObject(),
      accessToken,
      refreshToken,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/auth/refresh
 * Performs refresh token rotation and detects reuse.
 */
async function refresh(req, res, next) {
  try {
    const { refreshToken, deviceInfo } = req.body;

    if (!refreshToken) {
      return res.status(400).json({
        success: false,
        message: 'Refresh token is required.',
      });
    }

    let decoded;
    try {
      decoded = verifyRefreshToken(refreshToken);
    } catch (err) {
      return res.status(401).json({
        success: false,
        code: 'REFRESH_INVALID',
        message: 'Refresh token is invalid or expired.',
      });
    }

    if (decoded.type !== 'refresh') {
      return res.status(401).json({
        success: false,
        code: 'REFRESH_INVALID',
        message: 'Invalid refresh token type.',
      });
    }

    const tokenHash = hashToken(refreshToken);
    const storedToken = await RefreshToken.findOne({ tokenHash });

    if (!storedToken) {
      return res.status(401).json({
        success: false,
        code: 'REFRESH_NOT_FOUND',
        message: 'Session expired. Please log in again.',
      });
    }

    if (storedToken.revokedAt) {
      // Reuse detection: revoke all tokens in this family immediately
      await RefreshToken.updateMany(
        { familyId: storedToken.familyId, revokedAt: null },
        { $set: { revokedAt: new Date() } }
      );
      return res.status(401).json({
        success: false,
        code: 'REFRESH_REUSED',
        message: 'Security warning: session revoked. Please log in again.',
      });
    }

    if (storedToken.expiresAt < new Date()) {
      storedToken.revokedAt = new Date();
      await storedToken.save();
      return res.status(401).json({
        success: false,
        code: 'REFRESH_EXPIRED',
        message: 'Refresh token expired. Please log in again.',
      });
    }

    const user = await User.findById(storedToken.user);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User account not found.',
      });
    }

    const nextTokens = await issueAuthSession(
      user,
      deviceInfo || storedToken.deviceInfo || 'Android App',
      storedToken.familyId
    );

    storedToken.revokedAt = new Date();
    storedToken.replacedByHash = hashToken(nextTokens.refreshToken);
    await storedToken.save();

    return res.json({
      success: true,
      accessToken: nextTokens.accessToken,
      refreshToken: nextTokens.refreshToken,
      user: user.toSafeObject(),
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/auth/logout
 */
async function logout(req, res, next) {
  try {
    const { refreshToken, allDevices } = req.body || {};

    if (allDevices && req.userId) {
      await RefreshToken.updateMany(
        { user: req.userId, revokedAt: null },
        { $set: { revokedAt: new Date() } }
      );
    } else if (refreshToken) {
      const tokenHash = hashToken(refreshToken);
      await RefreshToken.updateOne(
        { tokenHash, revokedAt: null },
        { $set: { revokedAt: new Date() } }
      );
    }

    if (req.user) {
      req.user.isOnline = false;
      req.user.lastSeen = new Date();
      await req.user.save();
    }

    return res.json({
      success: true,
      message: 'Logged out successfully.',
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/auth/me
 */
async function me(req, res) {
  return res.json({
    success: true,
    user: req.user.toSafeObject(),
  });
}

/**
 * PATCH /api/auth/profile
 */
async function updateProfile(req, res, next) {
  try {
    const { fullName, bio, avatar } = req.body;
    if (fullName !== undefined) {
      const trimmed = String(fullName).trim();
      if (trimmed.length < 2) {
        return res.status(400).json({
          success: false,
          message: 'Full name must be at least 2 characters.',
        });
      }
      req.user.fullName = trimmed;
    }
    if (bio !== undefined) {
      req.user.bio = String(bio).trim().slice(0, 240);
    }
    if (avatar !== undefined) {
      req.user.avatar = String(avatar).trim();
    }

    await req.user.save();

    return res.json({
      success: true,
      message: 'Profile updated.',
      user: req.user.toSafeObject(),
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  register,
  login,
  refresh,
  logout,
  me,
  updateProfile,
};
