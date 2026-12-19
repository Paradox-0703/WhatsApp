const UserList = ({ users, selectedUserId, loading, onSelectUser }) => (
    <div className="hide-scrollbar flex-1 overflow-y-auto px-3 py-4">
        <h2 className="mb-3 px-2 text-[11px] font-semibold uppercase tracking-widest text-slate-500">
            USERS
        </h2>

        {loading ? (
            <div className="flex items-center gap-2.5 px-2 pt-2 text-sm text-slate-400">
                <span
                    aria-hidden="true"
                    className="h-4 w-4 animate-spin rounded-full border-2 border-slate-700 border-t-indigo-400"
                />
                <p>Loading users...</p>
            </div>
        ) : users.length === 0 ? (
            <p className="px-2 pt-2 text-sm text-slate-500">No other users found.</p>
        ) : (
            users.map((chatUser) => (
                <button
                    key={chatUser._id}
                    onClick={() => onSelectUser(chatUser)}
                    className={`group mb-1.5 flex w-full items-center gap-3 rounded-xl border p-3 text-left transition duration-200 ${
                        selectedUserId === chatUser._id
                            ? 'border-indigo-400/30 bg-linear-to-r from-indigo-500/25 to-blue-500/10 shadow-lg shadow-indigo-500/10'
                            : 'border-transparent hover:border-white/5 hover:bg-white/5'
                    }`}
                >
                    <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-slate-700 to-slate-800 font-bold text-slate-100 ring-2 ring-white/10 transition duration-200 group-hover:ring-indigo-400/40">
                        {chatUser.profilePicture ? (
                            <img
                                src={chatUser.profilePicture}
                                alt={`${chatUser.username}'s profile`}
                                className="h-full w-full rounded-full object-cover"
                            />
                        ) : (
                            chatUser.username?.[0]?.toUpperCase()
                        )}
                    </div>

                    <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-slate-100">
                            {chatUser.username}
                        </p>
                        <p className={`text-xs font-medium ${
                            chatUser.isOnline ? 'text-emerald-400' : 'text-slate-500'
                        }`}>
                            {chatUser.isOnline ? 'Online' : 'Offline'}
                        </p>
                    </div>

                    <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                        chatUser.isOnline
                            ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.7)]'
                            : 'bg-slate-600'
                    }`} />
                </button>
            ))
        )}
    </div>
);

export default UserList;