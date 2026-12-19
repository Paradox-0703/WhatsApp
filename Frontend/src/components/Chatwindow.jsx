import useAuth from '../hooks/useAuth';
import useChatMessages from '../hooks/useChatMessages';
import ChatHeader from './ChatHeader';
import MessageInput from './MessageInput';
import MessageList from './MessageList';
import TypingIndicator from './TypingIndicator';

const ChatWindow = ({ selectedUser }) => {
    const { user } = useAuth();
    const selectedUserId = selectedUser?._id?.toString();
    const currentUserId = user?.id?.toString();
    const {
        messages,
        loading,
        isTyping,
        sendMessage,
        deleteMessage,
        startTyping,
        stopTyping
    } = useChatMessages({ selectedUserId, currentUserId });

    if (!selectedUser) return null;

    return (
        <div className="relative flex h-full flex-col overflow-hidden bg-linear-to-b from-slate-900 via-slate-900 to-slate-950 text-slate-100">

            {/* Soft ambient glow behind the conversation */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-32 left-1/2 h-64 w-xl -translate-x-1/2 rounded-full bg-indigo-500/10 blur-3xl"
            />

            <ChatHeader user={selectedUser} />
            <MessageList
                messages={messages}
                loading={loading}
                currentUserId={currentUserId}
                onDeleteMessage={deleteMessage}
            />
            <TypingIndicator username={selectedUser.username} isTyping={isTyping} />
            <MessageInput
                onSend={sendMessage}
                onStartTyping={startTyping}
                onStopTyping={stopTyping}
            />

        </div>
    );
};

export default ChatWindow;
