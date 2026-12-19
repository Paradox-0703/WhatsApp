const TypingIndicator = ({ username, isTyping }) => {
    if (!isTyping) return null;

    return (
        <div className="flex items-center gap-2.5 px-5 py-2">
            <span
                aria-hidden="true"
                className="flex items-center gap-1 rounded-full border border-white/5 bg-slate-800/70 px-2.5 py-2 backdrop-blur-sm"
            >
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-indigo-400 [animation-delay:-0.3s]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-indigo-400 [animation-delay:-0.15s]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-indigo-400" />
            </span>
            <p className="text-xs font-medium text-slate-400">
                {username} is typing...
            </p>
        </div>
    );
};

export default TypingIndicator;