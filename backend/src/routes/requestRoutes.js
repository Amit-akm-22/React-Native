const express = require('express');
const requestController = require('../controllers/requestController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate);

router.post('/:id/accept', requestController.acceptRequest);
router.post('/:id/reject', requestController.rejectRequest);

module.exports = router;
