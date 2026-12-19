const express = require('express');
const router = express.Router();

const protect = require('../middleware/authMiddleware');

const {
    sendMessage,
    getMessages,
    deleteMessage
} = require('../controllers/messageController');

router.post('/send/:receiverId', protect, sendMessage);

router.delete('/:messageId', protect, deleteMessage);

router.get('/:userId', protect, getMessages);

module.exports = router;
