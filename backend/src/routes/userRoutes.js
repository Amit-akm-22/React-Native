const express = require('express');
const userController = require('../controllers/userController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate);

router.get('/', userController.getUsers);
router.get('/search', userController.searchUsers);
router.get('/online', userController.getOnlineUsers);
router.get('/stats', userController.getDashboardStats);
router.get('/referrals', userController.getReferrals);
router.get('/:id', userController.getUserById);
router.post('/:id/block', userController.blockUser);
router.delete('/:id/block', userController.unblockUser);
router.post('/:id/report', userController.reportUser);

module.exports = router;
