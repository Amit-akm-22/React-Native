const express = require('express');
const conversationController = require('../controllers/conversationController');
const requestController = require('../controllers/requestController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate);

router.get('/', conversationController.getConversations);
router.post('/direct', conversationController.createOrGetDirectConversation);
router.post('/support', conversationController.getOrCreateSupportConversation);
router.get('/:id', conversationController.getConversationById);
router.get('/:id/messages', conversationController.getMessages);
router.post('/:id/messages', conversationController.sendMessageRest);
router.patch('/:id/read', conversationController.markAsRead);
router.patch('/:id/favourite', conversationController.toggleFavourite);
router.post('/:id/reward-claim', conversationController.claimRewardBonus);
router.post('/:id/accept', requestController.acceptRequest);
router.post('/:id/reject', requestController.rejectRequest);

module.exports = router;
