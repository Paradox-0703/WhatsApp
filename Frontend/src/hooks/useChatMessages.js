import { useCallback, useEffect, useState } from 'react';
import api from '../services/api';
import { getSocket } from '../services/socket';

const useChatMessages = ({ selectedUserId, currentUserId }) => {
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(false);
    const [isTyping, setIsTyping] = useState(false);

    useEffect(() => {
        const socket = getSocket();

        if (!socket) return;

        const handleTyping = ({ userId }) => {
            if (userId.toString() === selectedUserId) {
                setIsTyping(true);
            }
        };

        const handleStopTyping = ({ userId }) => {
            if (userId.toString() === selectedUserId) {
                setIsTyping(false);
            }
        };

        socket.on('userTyping', handleTyping);
        socket.on('userStoppedTyping', handleStopTyping);

        return () => {
            socket.off('userTyping', handleTyping);
            socket.off('userStoppedTyping', handleStopTyping);
        };
    }, [selectedUserId]);

    useEffect(() => {
        const socket = getSocket();

        if (!socket) return;

        const handleMessageStatus = ({ messageId, status, deliveredAt }) => {
            if (status !== 'delivered') return;

            setMessages((previousMessages) =>
                previousMessages.map((message) =>
                    message._id === messageId
                        ? { ...message, deliveredAt }
                        : message
                )
            );
        };

        socket.on('messageStatus', handleMessageStatus);

        return () => socket.off('messageStatus', handleMessageStatus);
    }, []);

    useEffect(() => {
        const socket = getSocket();

        if (!socket) return;

        const handleMessagesRead = ({ messageIds, readAt }) => {
            setMessages((previousMessages) =>
                previousMessages.map((message) =>
                    messageIds.some((id) => id.toString() === message._id.toString())
                        ? { ...message, readAt }
                        : message
                )
            );
        };

        socket.on('messagesRead', handleMessagesRead);

        return () => socket.off('messagesRead', handleMessagesRead);
    }, []);

    useEffect(() => {
        const socket = getSocket();

        if (!socket) return;

        const handleMessageDeleted = ({ messageId }) => {
            setMessages((previousMessages) =>
                previousMessages.filter((message) => message._id.toString() !== messageId)
            );
        };

        socket.on('messageDeleted', handleMessageDeleted);

        return () => socket.off('messageDeleted', handleMessageDeleted);
    }, []);

    useEffect(() => {
        const socket = getSocket();

        if (!socket) return;

        const handleReceiveMessage = (message) => {
            const senderId = message.sender.toString();
            const receiverId = message.receiver.toString();

            if (senderId !== selectedUserId || receiverId !== currentUserId) return;

            setMessages((previousMessages) =>
                previousMessages.some(({ _id }) => _id.toString() === message._id.toString())
                    ? previousMessages
                    : [...previousMessages, message]
            );

            socket.emit('messageDelivered', { messageId: message._id.toString() });
            socket.emit('markMessagesRead', { senderId });
        };

        socket.on('receiveMessage', handleReceiveMessage);

        return () => socket.off('receiveMessage', handleReceiveMessage);
    }, [selectedUserId, currentUserId]);

    useEffect(() => {
        if (!selectedUserId) {
            return undefined;
        }

        let isCurrentConversation = true;

        const fetchMessages = async () => {
            setLoading(true);
            setMessages([]);

            try {
                const response = await api.get(`/messages/${selectedUserId}`);

                if (!isCurrentConversation) return;

                setMessages(response.data.messages);
                getSocket()?.emit('markMessagesRead', { senderId: selectedUserId });
            } catch (error) {
                console.error('Failed to fetch messages:', error);
            } finally {
                if (isCurrentConversation) setLoading(false);
            }
        };

        fetchMessages();

        return () => {
            isCurrentConversation = false;
        };
    }, [selectedUserId]);

    const sendMessage = useCallback((content) => {
        const socket = getSocket();

        if (!socket?.connected || !selectedUserId) {
            console.error('Socket is not connected');
            return Promise.resolve(false);
        }

        return new Promise((resolve) => {
            socket.emit(
                'sendMessage',
                { receiverId: selectedUserId, content },
                (response) => {
                    if (!response.success) {
                        console.error('Message failed:', response.message);
                        resolve(false);
                        return;
                    }

                    setMessages((previousMessages) => [
                        ...previousMessages,
                        response.message
                    ]);
                    resolve(true);
                }
            );
        });
    }, [selectedUserId]);

    const deleteMessage = useCallback(async (messageId) => {
        try {
            await api.delete(`/messages/${messageId}`);
            setMessages((previousMessages) =>
                previousMessages.filter((message) => message._id.toString() !== messageId)
            );
            return true;
        } catch (error) {
            console.error('Could not delete message:', error);
            return false;
        }
    }, []);

    const startTyping = useCallback(() => {
        getSocket()?.emit('typing', selectedUserId);
    }, [selectedUserId]);

    const stopTyping = useCallback(() => {
        getSocket()?.emit('stopTyping', selectedUserId);
    }, [selectedUserId]);

    return {
        messages,
        loading,
        isTyping,
        sendMessage,
        deleteMessage,
        startTyping,
        stopTyping
    };
};

export default useChatMessages;
