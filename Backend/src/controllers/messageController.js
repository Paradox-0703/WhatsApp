
const Message = require('../models/Message');
const User = require('../models/User');
const { getIO } = require('../sockets/chatSocket');

// Send message
const sendMessage = async (req, res) => {
    try {
        const { receiverId } = req.params;
        const { content } = req.body;
        const senderId = req.user;

        if (!content || !content.trim()) {
            return res.status(400).json({
                message: 'Message cannot be empty'
            });
        }

        if (senderId.toString() === receiverId) {
            return res.status(400).json({
                message: 'Cannot send message to yourself'
            });
        }

        const receiver = await User.findOne({ _id: receiverId, isVerified: true });

        if (!receiver) {
            return res.status(404).json({
                message: 'Receiver not found'
            });
        }

        const message = await Message.create({
            sender: senderId,
            receiver: receiverId,
            content: content.trim()
        });

        res.status(201).json({
            success: true,
            message
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Server error'
        });
    }
};


// Get conversation
const getMessages = async (req, res) => {
    try {
        const { userId } = req.params;
        const currentUserId = req.user;

        const otherUser = await User.findById(userId);

        if (!otherUser) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        const messages = await Message.find({
            $or: [
                {
                    sender: currentUserId,
                    receiver: userId
                },
                {
                    sender: userId,
                    receiver: currentUserId
                }
            ]
        }).sort({ createdAt: 1 });

        res.status(200).json({
            success: true,
            count: messages.length,
            messages
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Server error'
        });
    }
};

const deleteMessage = async (req, res) => {
    try {
        const { messageId } = req.params;

        if (!/^[a-fA-F0-9]{24}$/.test(messageId)) {
            return res.status(400).json({ message: 'Invalid message' });
        }

        const message = await Message.findOneAndDelete({
            _id: messageId,
            sender: req.user
        });

        if (!message) {
            return res.status(404).json({
                message: 'Message not found or you cannot delete it'
            });
        }

        const deletion = { messageId: message._id.toString() };
        const io = getIO();

        io?.to(message.sender.toString()).emit('messageDeleted', deletion);
        io?.to(message.receiver.toString()).emit('messageDeleted', deletion);

        res.status(200).json({
            success: true,
            message: 'Message deleted for everyone'
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Could not delete message' });
    }
};

module.exports = { sendMessage, getMessages, deleteMessage };
