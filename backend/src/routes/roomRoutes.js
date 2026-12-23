const express = require('express');
const roomController = require('../controllers/roomController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate);

router.post('/', roomController.createRoom);
router.get('/', roomController.getRooms);
router.post('/:id/join', roomController.joinRoom);

module.exports = router;
