
const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');

const Message = require('../models/Message');
const User = require('../models/User');

let io;

const initializeSocket = (server) => {

    io = new Server(server, {
        cors: {
            origin: '*',
            methods: ['GET', 'POST']
        }
    });

    // Authentication
    io.use((socket, next) => {
        try {
            const token = socket.handshake.auth.token;

            if (!token) {
                return next(new Error('Authentication required'));
            }

            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            socket.userId = decoded.userId;

            next();

        } catch (error) {
            next(new Error('Invalid or expired token'));
        }
    });

    // Connection
    io.on('connection', async (socket) => {
        const userId = socket.userId.toString();

        console.log('User connected:', socket.userId);

        // Join private room
        socket.join(userId);
        await User.findByIdAndUpdate(userId, {
            isOnline: true
        });
        io.emit('userStatus', {
            userId,
            isOnline: true
        });
        // Typing indicator
        socket.on('typing', (receiverId) => {
            socket.to(receiverId).emit('userTyping', {
                userId: socket.userId
            });
        });

        // Stop typing indicator
        socket.on('stopTyping', (receiverId) => {
            socket.to(receiverId).emit('userStoppedTyping', {
                userId: socket.userId
            });
        });
        // Send message
        socket.on('sendMessage', async (data, callback) => {
            try {
                const { receiverId, content } = data;

                if (
                    typeof receiverId !== 'string' ||
                    !/^[a-fA-F0-9]{24}$/.test(receiverId) ||
                    typeof content !== 'string' ||
                    !content.trim() ||
                    content.length > 5000
                ) {
                    return callback?.({
                        success: false,
                        message: 'Invalid message data'
                    });
                }

                if (socket.userId.toString() === receiverId) {
                    return callback?.({
                        success: false,
                        message: 'Cannot message yourself'
                    });
                }

                const receiver = await User.findOne({ _id: receiverId, isVerified: true });

                if (!receiver) {
                    return callback?.({
                        success: false,
                        message: 'Receiver not found'
                    });
                }

                // Save message in MongoDB
                const message = await Message.create({
                    sender: socket.userId,
                    receiver: receiverId,
                    content: content.trim()
                });

                // Deliver to receiver
                io.to(receiverId).emit('receiveMessage', message);

                // Confirm to sender
                callback?.({
                    success: true,
                    message
                });

            } catch (error) {
                console.error('Socket message error:', error);

                callback?.({
                    success: false,
                    message: 'Message could not be sent'
                });
            }
        });

        socket.on('disconnect', async () => {

            console.log('User disconnected:', userId);

            // Check whether this user has another active connection
            const activeSockets = await io.in(userId).fetchSockets();

            if (activeSockets.length === 0) {

                const lastSeen = new Date();

                await User.findByIdAndUpdate(userId, {
                    isOnline: false,
                    lastSeen
                });

                io.emit('userStatus', {
                    userId,
                    isOnline: false,
                    lastSeen
                });
            }
        });
        // message delivered
        socket.on('messageDelivered', async ({ messageId }) => {
            try {
                if (
                    typeof messageId !== 'string' ||
                    !/^[a-fA-F0-9]{24}$/.test(messageId)
                ) return;

                const message = await Message.findOneAndUpdate(
                    {
                        _id: messageId,
                        receiver: socket.userId,
                        deliveredAt: null
                    },
                    {
                        $set: { deliveredAt: new Date() }
                    },
                    { new: true }
                );

                if (message) {
                    io.to(message.sender.toString()).emit('messageStatus', {
                        messageId: message._id,
                        status: 'delivered',
                        deliveredAt: message.deliveredAt
                    });
                }
            } catch (error) {
                console.error('Delivery acknowledgement error:', error);
            }
        });
        // message read
        socket.on('markMessagesRead', async ({ senderId }) => {
            try {
                if (
                    typeof senderId !== 'string' ||
                    !/^[a-fA-F0-9]{24}$/.test(senderId)
                ) return;

                const now = new Date();

                const unreadMessages = await Message.find({
                    sender: senderId,
                    receiver: socket.userId,
                    readAt: null
                }).select('_id');

                if (unreadMessages.length === 0) return;

                const messageIds = unreadMessages.map(msg => msg._id);

                await Message.updateMany(
                    { _id: { $in: messageIds } },
                    {
                        $set: {
                            deliveredAt: now,
                            readAt: now
                        }
                    }
                );

                io.to(senderId).emit('messagesRead', {
                    messageIds,
                    readAt: now
                });

            } catch (error) {
                console.error('Read receipt error:', error);
            }
        });
    });

    return io;
};

module.exports = initializeSocket;
module.exports.getIO = () => io;
