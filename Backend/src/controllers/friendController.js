const FriendRequest = require('../models/FriendRequest');
const User = require('../models/User');
const { getIO } = require('../sockets/chatSocket');

const USER_FIELDS = 'username email profilePicture isOnline lastSeen';

const isValidObjectId = (id) => /^[a-fA-F0-9]{24}$/.test(id);

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const getFriends = async (req, res) => {
    try {
        const relationships = await FriendRequest.find({
            status: 'accepted',
            $or: [
                { sender: req.user },
                { recipient: req.user }
            ]
        })
            .populate({ path: 'sender', select: USER_FIELDS, match: { isVerified: true } })
            .populate({ path: 'recipient', select: USER_FIELDS, match: { isVerified: true } })
            .sort({ updatedAt: -1 });

        const friends = relationships
            .filter((relationship) => relationship.sender && relationship.recipient)
            .map((relationship) => {
                const senderId = relationship.sender._id.toString();
                return senderId === req.user.toString()
                    ? relationship.recipient
                    : relationship.sender;
            });

        res.status(200).json({
            success: true,
            count: friends.length,
            users: friends
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

const searchUsers = async (req, res) => {
    try {
        const query = req.query.q?.trim();

        if (!query) {
            return res.status(400).json({ message: 'Enter a username or email to search' });
        }

        const regex = new RegExp(escapeRegex(query), 'i');
        const users = await User.find({
            _id: { $ne: req.user },
            isVerified: true,
            $or: [
                { username: regex },
                { email: regex }
            ]
        })
            .select(USER_FIELDS)
            .limit(20);

        const userIds = users.map((user) => user._id);
        const relationships = await FriendRequest.find({
            $or: [
                { sender: req.user, recipient: { $in: userIds } },
                { recipient: req.user, sender: { $in: userIds } }
            ]
        });

        const relationshipByUserId = new Map();

        relationships.forEach((relationship) => {
            const otherUserId = relationship.sender.toString() === req.user.toString()
                ? relationship.recipient.toString()
                : relationship.sender.toString();

            let state = relationship.status;

            if (relationship.status === 'pending') {
                state = relationship.sender.toString() === req.user.toString()
                    ? 'outgoing'
                    : 'incoming';
            }

            relationshipByUserId.set(otherUserId, {
                status: state,
                requestId: relationship._id.toString()
            });
        });

        res.status(200).json({
            success: true,
            users: users.map((user) => ({
                ...user.toObject(),
                relationship: relationshipByUserId.get(user._id.toString()) || {
                    status: 'none',
                    requestId: null
                }
            }))
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

const getIncomingRequests = async (req, res) => {
    try {
        const requests = await FriendRequest.find({
            recipient: req.user,
            status: 'pending'
        })
            .populate('sender', USER_FIELDS)
            .sort({ createdAt: -1 });

        res.status(200).json({ success: true, requests });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

const sendFriendRequest = async (req, res) => {
    try {
        const { userId } = req.params;

        if (!isValidObjectId(userId)) {
            return res.status(400).json({ message: 'Invalid user' });
        }

        if (userId === req.user.toString()) {
            return res.status(400).json({ message: 'You cannot add yourself' });
        }

        const recipient = await User.findOne({ _id: userId, isVerified: true }).select('_id');

        if (!recipient) {
            return res.status(404).json({ message: 'User not found' });
        }

        const existingRelationship = await FriendRequest.findOne({
            $or: [
                { sender: req.user, recipient: userId },
                { sender: userId, recipient: req.user }
            ]
        });

        if (existingRelationship) {
            const message = existingRelationship.status === 'accepted'
                ? 'You are already friends'
                : existingRelationship.sender.toString() === req.user.toString()
                    ? 'Friend request already sent'
                    : 'This user has already sent you a friend request';

            return res.status(409).json({ message });
        }

        const request = await FriendRequest.create({
            sender: req.user,
            recipient: userId
        });

        const sender = await User.findById(req.user).select(USER_FIELDS);

        getIO()?.to(userId).emit('friendRequestReceived', {
            request: {
                ...request.toObject(),
                sender
            }
        });

        res.status(201).json({ success: true, request });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Could not send friend request' });
    }
};

const respondToFriendRequest = async (req, res) => {
    try {
        const { requestId } = req.params;
        const { action } = req.body;

        if (!isValidObjectId(requestId) || !['accept', 'reject'].includes(action)) {
            return res.status(400).json({ message: 'Invalid friend request response' });
        }

        const request = await FriendRequest.findOneAndUpdate(
            {
                _id: requestId,
                recipient: req.user,
                status: 'pending'
            },
            { $set: { status: action === 'accept' ? 'accepted' : 'rejected' } },
            { new: true }
        ).populate('sender', USER_FIELDS);

        if (!request) {
            return res.status(404).json({ message: 'Friend request not found' });
        }

        if (action === 'accept') {
            getIO()?.to(request.sender._id.toString()).emit('friendshipUpdated');
            getIO()?.to(req.user.toString()).emit('friendshipUpdated');
        }

        res.status(200).json({
            success: true,
            message: action === 'accept' ? 'Friend request accepted' : 'Friend request rejected',
            request
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Could not update friend request' });
    }
};

module.exports = {
    getFriends,
    searchUsers,
    getIncomingRequests,
    sendFriendRequest,
    respondToFriendRequest
};
