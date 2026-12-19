const express = require('express');
const router = express.Router();

const protect = require('../middleware/authMiddleware');

const {
    getProfile,
    getImageKitAuthentication,
    updateProfile
} = require('../controllers/userController');
const { getFriends } = require('../controllers/friendController');

router.get('/', protect, getFriends);

router.get('/profile', protect, getProfile);

router.get('/profile/imagekit-auth', protect, getImageKitAuthentication);

router.patch('/profile', protect, updateProfile);

module.exports = router;
