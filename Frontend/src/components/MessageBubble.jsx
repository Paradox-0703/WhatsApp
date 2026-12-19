import { Trash2 } from 'lucide-react';

const MessageBubble = ({ message, currentUserId, onDelete }) => {
    const isOwnMessage =
        message.sender.toString() === currentUserId.toString();

    const status = message.readAt
        ? 'read'
        : message.deliveredAt
            ? 'delivered'
            : 'sent';

    return (
        <div className={`group flex mb-2.5 px-4 ${
            isOwnMessage ? 'justify-end' : 'justify-start'
        }`}>
            <div className={`max-w-[75%] px-4 py-2.5 shadow-sm transition duration-200 sm:max-w-[65%] ${
                isOwnMessage
                    ? 'rounded-2xl rounded-br-md bg-linear-to-br from-indigo-500 to-blue-600 text-white shadow-lg shadow-indigo-500/20'
                    : 'rounded-2xl rounded-bl-md border border-white/5 bg-slate-800/80 text-slate-100 backdrop-blur-sm'
            }`}>
                <p className="wrap-break-word text-[15px] leading-relaxed">{message.content}</p>

                <div className="mt-1 flex items-center justify-end gap-1">
                    {isOwnMessage && (
                        <button
                            type="button"
                            onClick={() => {
                                if (window.confirm('Delete this message for everyone?')) {
                                    onDelete(message._id);
                                }
                            }}
                            aria-label="Delete message for everyone"
                            title="Delete for everyone"
                            className="mr-1 rounded p-0.5 text-indigo-100/70 opacity-0 transition hover:bg-white/15 hover:text-red-200 focus:opacity-100 group-hover:opacity-100"
                        >
                            <Trash2 size={13} />
                        </button>
                    )}
                    <span className={`text-[10px] font-medium tracking-wide ${
                        isOwnMessage ? 'text-indigo-100/70' : 'text-slate-400'
                    }`}>
                        {new Date(message.createdAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit'
                        })}
                    </span>

                    {isOwnMessage && (
                        <span className={`text-xs leading-none ${
                            status === 'read'
                                ? 'text-cyan-300'
                                : 'text-indigo-100/70'
                        }`}>
                            {status === 'sent' ? '✓' : '✓✓'}
                        </span>
                    )}
                </div>
            </div>
        </div>
    );
};

export default MessageBubble;
