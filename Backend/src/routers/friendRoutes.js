const express = require('express');
const protect = require('../middleware/authMiddleware');
const {
    searchUsers,
    getIncomingRequests,
    sendFriendRequest,
    respondToFriendRequest
} = require('../controllers/friendController');

const router = express.Router();

router.get('/search', protect, searchUsers);
router.get('/requests', protect, getIncomingRequests);
router.post('/requests/:userId', protect, sendFriendRequest);
router.patch('/requests/:requestId', protect, respondToFriendRequest);

module.exports = router;
