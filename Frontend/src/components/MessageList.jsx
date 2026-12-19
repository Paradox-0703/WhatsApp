import { useEffect, useRef } from 'react';
import MessageBubble from './MessageBubble';

const MessageList = ({ messages, loading, currentUserId, onDeleteMessage }) => {
    const bottomRef = useRef(null);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    return (
        <div className="hide-scrollbar flex-1 overflow-y-auto p-5">
            {loading ? (
                <p className="text-slate-400 text-center">Loading messages...</p>
            ) : messages.length === 0 ? (
                <p className="text-slate-400 text-center mt-10">
                    No messages yet. Say hello!
                </p>
            ) : (
                messages.map((message) => (
                    <MessageBubble
                        key={message._id}
                        message={message}
                        currentUserId={currentUserId}
                        onDelete={onDeleteMessage}
                    />
                ))
            )}

            <div ref={bottomRef} />
        </div>
    );
};

export default MessageList;
