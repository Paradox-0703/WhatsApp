import { Link } from 'react-router-dom';

const Navbar = ({ user, onLogout }) => (
    <>
        <div className="flex items-center justify-between border-b border-white/5 bg-slate-900/70 px-5 py-4 backdrop-blur-xl">
            <h1 className="flex items-center gap-2.5 text-xl font-bold tracking-tight">
                <span
                    aria-hidden="true"
                    className="h-2.5 w-2.5 rounded-full bg-linear-to-br from-indigo-400 to-purple-500 shadow-lg shadow-indigo-500/40"
                />
                <span className="bg-linear-to-r from-indigo-300 to-blue-400 bg-clip-text text-transparent">
                    Chat App
                </span>
            </h1>

            <div className="flex items-center gap-1">
                <Link
                    to="/profile"
                    className="rounded-full px-3 py-1.5 text-sm font-medium text-slate-300 transition duration-200 hover:bg-white/5 hover:text-white"
                >
                    Profile
                </Link>
                <Link
                    to="/friends"
                    className="rounded-full px-3 py-1.5 text-sm font-medium text-slate-300 transition duration-200 hover:bg-white/5 hover:text-white"
                >
                    Friends
                </Link>
                <button
                    onClick={onLogout}
                    className="rounded-full px-3 py-1.5 text-sm font-medium text-red-400 transition duration-200 hover:bg-red-500/10 hover:text-red-300"
                >
                    Logout
                </button>
            </div>
        </div>

        <div className="flex items-center gap-3 border-b border-white/5 px-5 py-3.5">
            <div
                aria-hidden="true"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-indigo-500 to-purple-600 text-sm font-bold text-white shadow-lg shadow-indigo-500/20 ring-2 ring-white/10"
            >
                {user?.username?.[0]?.toUpperCase()}
            </div>
            <div className="min-w-0">
                <p className="text-xs text-slate-500">Logged in as</p>
                <p className="truncate text-sm font-semibold text-slate-100">{user?.username}</p>
            </div>
        </div>
    </>
);

export default Navbar;