import { useEffect, useRef, useState } from 'react';

const MessageInput = ({ onSend, onStartTyping, onStopTyping }) => {
    const [content, setContent] = useState('');
    const typingTimeoutRef = useRef(null);

    useEffect(() => () => {
        clearTimeout(typingTimeoutRef.current);
        onStopTyping();
    }, [onStopTyping]);

    const handleChange = (event) => {
        const value = event.target.value;
        setContent(value);
        clearTimeout(typingTimeoutRef.current);

        if (!value.trim()) {
            onStopTyping();
            return;
        }

        onStartTyping();
        typingTimeoutRef.current = setTimeout(onStopTyping, 1000);
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        const messageContent = content.trim();
        if (!messageContent) return;

        clearTimeout(typingTimeoutRef.current);
        onStopTyping();

        if (await onSend(messageContent)) {
            setContent('');
        }
    };

    return (
        <form
            onSubmit={handleSubmit}
            className="flex items-center gap-3 border-t border-white/5 bg-slate-900/70 px-4 py-3.5 backdrop-blur-xl"
        >
            <input
                type="text"
                value={content}
                onChange={handleChange}
                placeholder="Type a message..."
                className="flex-1 rounded-full border border-white/5 bg-slate-800/70 px-5 py-3 text-[15px] text-slate-100 placeholder-slate-500 outline-none transition duration-200 focus:border-indigo-400/40 focus:bg-slate-800 focus:ring-2 focus:ring-indigo-500/40"
            />

            <button
                type="submit"
                disabled={!content.trim()}
                className="flex items-center gap-2 rounded-full bg-linear-to-br from-indigo-500 to-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition duration-200 hover:scale-[1.03] hover:shadow-indigo-500/40 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none disabled:hover:scale-100"
            >
                Send
                <svg
                    aria-hidden="true"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    className="h-4 w-4"
                >
                    <path d="M3.105 2.289a.75.75 0 0 0-.826.95l1.414 4.925A1.5 1.5 0 0 0 5.135 9.25h6.115a.75.75 0 0 1 0 1.5H5.135a1.5 1.5 0 0 0-1.442 1.086l-1.414 4.926a.75.75 0 0 0 .826.95 28.896 28.896 0 0 0 15.293-7.154.75.75 0 0 0 0-1.115A28.897 28.897 0 0 0 3.105 2.289Z" />
                </svg>
            </button>
        </form>
    );
};

export default MessageInput;