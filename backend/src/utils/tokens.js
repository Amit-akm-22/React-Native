const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const RefreshToken = require('../models/RefreshToken');

/**
 * Computes a deterministic SHA-256 hash for storing refresh tokens safely.
 */
function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

/**
 * Parses duration strings such as '15m' or '30d' into milliseconds.
 */
function parseDurationMs(durationStr, fallbackMs) {
  const match = /^(\d+)([smhd])$/.exec(String(durationStr || '').trim());
  if (!match) return fallbackMs;
  const value = Number(match[1]);
  const unit = match[2];
  const multipliers = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  };
  return value * multipliers[unit];
}

function signAccessToken(user) {
  return jwt.sign(
    {
      sub: user._id.toString(),
      username: user.username,
      role: user.role || 'user',
      type: 'access',
    },
    env.jwtAccessSecret,
    { expiresIn: env.jwtAccessExpiresIn }
  );
}

function signRefreshToken(user, familyId) {
  const jti = crypto.randomUUID ? crypto.randomUUID() : crypto.randomBytes(16).toString('hex');
  return jwt.sign(
    {
      sub: user._id.toString(),
      familyId,
      jti,
      type: 'refresh',
    },
    env.jwtRefreshSecret,
    { expiresIn: env.jwtRefreshExpiresIn }
  );
}

function verifyAccessToken(token) {
  return jwt.verify(token, env.jwtAccessSecret);
}

function verifyRefreshToken(token) {
  return jwt.verify(token, env.jwtRefreshSecret);
}

/**
 * Issues a new access/refresh token pair and stores the refresh hash in MongoDB.
 */
async function issueAuthSession(user, deviceInfo = 'Android App', existingFamilyId = null) {
  const familyId = existingFamilyId || crypto.randomBytes(16).toString('hex');
  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user, familyId);
  const refreshTtlMs = parseDurationMs(env.jwtRefreshExpiresIn, 30 * 24 * 60 * 60 * 1000);

  await RefreshToken.create({
    user: user._id,
    tokenHash: hashToken(refreshToken),
    familyId,
    deviceInfo,
    expiresAt: new Date(Date.now() + refreshTtlMs),
  });

  return { accessToken, refreshToken, familyId };
}

module.exports = {
  hashToken,
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  issueAuthSession,
};
