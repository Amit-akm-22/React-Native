const User = require('../models/User');
const { verifyAccessToken } = require('../utils/tokens');

/**
 * Verifies the Bearer JWT access token and attaches req.user.
 */
async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please sign in.',
      });
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Invalid authorization header.',
      });
    }

    const payload = verifyAccessToken(token);
    if (payload.type !== 'access') {
      return res.status(401).json({
        success: false,
        message: 'Invalid token type.',
      });
    }

    const user = await User.findById(payload.sub);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Account not found.',
      });
    }

    req.user = user;
    req.userId = user._id.toString();
    return next();
  } catch (error) {
    const expired = error.name === 'TokenExpiredError';
    return res.status(401).json({
      success: false,
      code: expired ? 'TOKEN_EXPIRED' : 'TOKEN_INVALID',
      message: expired ? 'Access token expired.' : 'Invalid access token.',
    });
  }
}

module.exports = { authenticate };
