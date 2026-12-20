
const User = require('../models/User');
const getImageKit = require('../config/imagekit');
const { getIO } = require('../sockets/chatSocket');

const getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user).select(
            'username email profilePicture isVerified isOnline lastSeen createdAt'
        );

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.status(200).json({ success: true, user });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

const getAllUsers = async (req, res) => {
    try {
        const users = await User.find({
            _id: { $ne: req.user },
            isVerified: true
        }).select('username email profilePicture isOnline lastSeen');

        res.status(200).json({
            success: true,
            count: users.length,
            users
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Server error'
        });
    }
};

const getImageKitAuthentication = (req, res) => {
    if (!process.env.IMAGEKIT_PUBLIC_KEY || !process.env.IMAGEKIT_PRIVATE_KEY) {
        return res.status(503).json({
            message: 'Image uploads are not configured yet'
        });
    }

    try {
        const imagekit = getImageKit();
        const authenticationParameters = imagekit.helper.getAuthenticationParameters();

        res.status(200).json({
            ...authenticationParameters,
            publicKey: process.env.IMAGEKIT_PUBLIC_KEY
        });
    } catch (error) {
        console.error('ImageKit authentication error:', error);
        res.status(500).json({ message: 'Could not prepare image upload' });
    }
};

const updateProfile = async (req, res) => {
    try {
        const { username, profilePicture } = req.body;

        const updates = {};

        if (username !== undefined) {
            if (
                typeof username !== 'string' ||
                username.trim().length < 3 ||
                username.trim().length > 30
            ) {
                return res.status(400).json({
                    message: 'Username must be between 3 and 30 characters'
                });
            }

            updates.username = username.trim();
        }

        if (profilePicture !== undefined) {
            if (typeof profilePicture !== 'string') {
                return res.status(400).json({
                    message: 'Invalid profile picture'
                });
            }

            updates.profilePicture = profilePicture.trim();
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                message: 'No profile fields provided'
            });
        }

        const user = await User.findByIdAndUpdate(
            req.user,
            { $set: updates },
            { new: true, runValidators: true }
        ).select('-password');

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        getIO()?.emit('profileUpdated', {
            userId: user._id.toString(),
            username: user.username,
            profilePicture: user.profilePicture
        });

        res.status(200).json({
            success: true,
            message: 'Profile updated successfully',
            user
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Server error'
        });
    }
};

module.exports = {
    getAllUsers,
    getProfile,
    getImageKitAuthentication,
    updateProfile
};
