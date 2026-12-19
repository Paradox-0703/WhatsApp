const ChatHeader = ({ user }) => (
    <div className="sticky top-0 z-10 border-b border-white/5 bg-slate-900/70 px-5 py-3.5 backdrop-blur-xl">
        <div className="flex items-center gap-3.5">
            <div className="relative shrink-0">
                {user.profilePicture ? (
                    <img
                        src={user.profilePicture}
                        alt={`${user.username}'s profile`}
                        className="h-11 w-11 rounded-full object-cover ring-2 ring-white/10 transition duration-200 hover:ring-indigo-400/60"
                    />
                ) : (
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-linear-to-br from-indigo-500 to-purple-600 font-bold text-white shadow-lg shadow-indigo-500/20 ring-2 ring-white/10">
                        {user.username?.[0]?.toUpperCase()}
                    </div>
                )}
                <span
                    className={`absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-slate-900 ${
                        user.isOnline ? 'bg-emerald-400' : 'bg-slate-500'
                    }`}
                />
            </div>
            <div className="min-w-0">
                <h2 className="truncate text-base font-semibold tracking-tight text-slate-100">
                    {user.username}
                </h2>
                <p
                    className={`text-xs font-medium ${
                        user.isOnline ? 'text-emerald-400' : 'text-slate-500'
                    }`}
                >
                    {user.isOnline ? 'Online' : 'Offline'}
                </p>
            </div>
        </div>
    </div>
);

export default ChatHeader;