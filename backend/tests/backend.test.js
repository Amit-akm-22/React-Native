const test = require('node:test');
const assert = require('node:assert/strict');

const {
  hashToken,
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
} = require('../src/utils/tokens');
const {
  escapeRegex,
  serializeConversation,
  serializeMessage,
} = require('../src/utils/conversationSerializer');

test('hashToken produces deterministic SHA-256 hex digest', () => {
  const digest1 = hashToken('sample-refresh-token');
  const digest2 = hashToken('sample-refresh-token');
  const digest3 = hashToken('different-refresh-token');

  assert.equal(digest1, digest2);
  assert.notEqual(digest1, digest3);
  assert.equal(digest1.length, 64);
});

test('JWT access and refresh tokens sign and verify expected claims', () => {
  const fakeUser = {
    _id: '675f1a2b3c4d5e6f7a8b9c0d',
    username: 'punitrubng',
    role: 'user',
  };

  const accessToken = signAccessToken(fakeUser);
  const refreshToken = signRefreshToken(fakeUser, 'family-123');

  const accessClaims = verifyAccessToken(accessToken);
  assert.equal(accessClaims.sub, fakeUser._id);
  assert.equal(accessClaims.username, 'punitrubng');
  assert.equal(accessClaims.type, 'access');

  const refreshClaims = verifyRefreshToken(refreshToken);
  assert.equal(refreshClaims.sub, fakeUser._id);
  assert.equal(refreshClaims.familyId, 'family-123');
  assert.equal(refreshClaims.type, 'refresh');
});

test('escapeRegex escapes special regex characters safely', () => {
  assert.equal(escapeRegex('puni.trubng+1?'), 'puni\\.trubng\\+1\\?');
});

test('serializeConversation computes message request status and 19 remaining reward chats', () => {
  const viewerId = 'user_you';
  const otherId = 'user_puni';

  const conversationDoc = {
    _id: 'conv_101',
    type: 'direct',
    participants: [
      {
        _id: otherId,
        fullName: 'Puni translator',
        username: 'punitrubng',
        avatar: '',
        level: 2,
        badge: '',
        isOnline: false,
      },
      {
        _id: viewerId,
        fullName: 'Demo Student',
        username: 'demo_user',
        avatar: '',
        level: 1,
        badge: '',
        isOnline: true,
      },
    ],
    initiator: otherId,
    recipient: viewerId,
    requestStatus: 'pending',
    isReferralChat: false,
    favourites: [],
    rewardClaimedBy: [],
    unreadCounts: new Map([[viewerId, 1]]),
    participantMessageCounts: new Map([
      [viewerId, 0],
      [otherId, 1],
    ]),
    lastMessage: {
      text: 'Good Night 🌉',
      sender: otherId,
      createdAt: new Date('2026-12-19T22:10:00Z'),
      type: 'text',
    },
    createdAt: new Date('2026-12-19T22:10:00Z'),
    updatedAt: new Date('2026-12-19T22:10:00Z'),
  };

  const result = serializeConversation(conversationDoc, viewerId, new Set([otherId]));

  assert.equal(result.id, 'conv_101');
  assert.equal(result.isIncomingRequest, true);
  assert.equal(result.isOutgoingRequest, false);
  assert.equal(result.unreadCount, 1);
  assert.equal(result.otherParticipant.username, 'punitrubng');
  assert.equal(result.otherParticipant.isOnline, true);
  assert.equal(result.rewardProgress.youCount, 0);
  assert.equal(result.rewardProgress.otherCount, 1);
  assert.equal(result.rewardProgress.remainingChats, 19);
  assert.equal(result.rewardProgress.isEligible, false);
});

test('serializeMessage normalizes sender and conversation identifiers', () => {
  const msgDoc = {
    _id: 'msg_1',
    conversation: 'conv_101',
    sender: {
      _id: 'user_puni',
      fullName: 'Puni translator',
      username: 'punitrubng',
      avatar: '',
    },
    text: 'Good Night 🌉',
    type: 'text',
    status: 'delivered',
    readBy: ['user_puni'],
    createdAt: new Date('2026-12-19T22:10:00Z'),
    updatedAt: new Date('2026-12-19T22:10:00Z'),
  };

  const serialized = serializeMessage(msgDoc);
  assert.equal(serialized.id, 'msg_1');
  assert.equal(serialized.conversationId, 'conv_101');
  assert.equal(serialized.senderId, 'user_puni');
  assert.equal(serialized.sender.username, 'punitrubng');
});
