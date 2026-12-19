import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { getSocket } from '../services/socket';

const Avatar = ({ user, size = 'h-11 w-11' }) => (
    user.profilePicture ? (
        <img
            src={user.profilePicture}
            alt={`${user.username}'s profile`}
            className={`${size} shrink-0 rounded-full object-cover ring-2 ring-white/10`}
        />
    ) : (
        <div className={`${size} flex shrink-0 items-center justify-center rounded-full bg-linear-to-br from-indigo-500 to-purple-600 font-bold text-white shadow-lg shadow-indigo-500/20 ring-2 ring-white/10`}>
            {user.username?.[0]?.toUpperCase()}
        </div>
    )
);

const Friends = () => {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState([]);
    const [requests, setRequests] = useState([]);
    const [searching, setSearching] = useState(false);
    const [loadingRequests, setLoadingRequests] = useState(true);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');
    const [busyId, setBusyId] = useState(null);

    useEffect(() => {
        let isMounted = true;

        const loadRequests = async () => {
            try {
                const response = await api.get('/friends/requests');

                if (isMounted) setRequests(response.data.requests);
            } catch (requestError) {
                if (isMounted) {
                    setError(requestError.response?.data?.message || 'Could not load friend requests.');
                }
            } finally {
                if (isMounted) setLoadingRequests(false);
            }
        };

        loadRequests();

        const socket = getSocket();
        if (!socket) {
            return () => {
                isMounted = false;
            };
        }

        socket.on('friendRequestReceived', loadRequests);

        return () => {
            isMounted = false;
            socket.off('friendRequestReceived', loadRequests);
        };
    }, []);

    const handleSearch = async (event) => {
        event.preventDefault();

        if (!query.trim()) return;

        setError('');
        setNotice('');
        setSearching(true);

        try {
            const response = await api.get('/friends/search', {
                params: { q: query.trim() }
            });
            setResults(response.data.users);
        } catch (searchError) {
            setError(searchError.response?.data?.message || 'Could not search users.');
        } finally {
            setSearching(false);
        }
    };

    const sendRequest = async (friend) => {
        setBusyId(friend._id);
        setError('');
        setNotice('');

        try {
            const response = await api.post(`/friends/requests/${friend._id}`);
            setResults((currentResults) => currentResults.map((result) =>
                result._id === friend._id
                    ? {
                        ...result,
                        relationship: {
                            status: 'outgoing',
                            requestId: response.data.request._id
                        }
                    }
                    : result
            ));
            setNotice(`Friend request sent to ${friend.username}.`);
        } catch (requestError) {
            setError(requestError.response?.data?.message || 'Could not send friend request.');
        } finally {
            setBusyId(null);
        }
    };

    const respondToRequest = async (request, action) => {
        setBusyId(request._id);
        setError('');
        setNotice('');

        try {
            await api.patch(`/friends/requests/${request._id}`, { action });
            setRequests((currentRequests) => currentRequests.filter(({ _id }) => _id !== request._id));
            setResults((currentResults) => currentResults.map((result) =>
                result._id === request.sender._id
                    ? {
                        ...result,
                        relationship: {
                            status: action === 'accept' ? 'friends' : 'rejected',
                            requestId: request._id
                        }
                    }
                    : result
            ));
            setNotice(action === 'accept' ? `You and ${request.sender.username} are now friends.` : 'Friend request rejected.');
        } catch (requestError) {
            setError(requestError.response?.data?.message || 'Could not update friend request.');
        } finally {
            setBusyId(null);
        }
    };

    const renderRelationshipAction = (friend) => {
        const { status } = friend.relationship;

        if (status === 'friends') {
            return (
                <span className="flex shrink-0 items-center gap-1.5 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-xs font-medium text-emerald-400">
                    <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    Friends
                </span>
            );
        }

        if (status === 'outgoing') {
            return (
                <span className="shrink-0 rounded-full border border-white/5 bg-white/5 px-3 py-1 text-xs font-medium text-slate-400">
                    Request sent
                </span>
            );
        }

        if (status === 'incoming') {
            return (
                <span className="flex shrink-0 items-center gap-1.5 rounded-full border border-amber-400/20 bg-amber-400/10 px-3 py-1 text-xs font-medium text-amber-400">
                    <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                    Request received
                </span>
            );
        }

        return (
            <button
                onClick={() => sendRequest(friend)}
                disabled={busyId === friend._id}
                className="shrink-0 rounded-full bg-linear-to-br from-indigo-500 to-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition duration-200 hover:scale-[1.03] hover:shadow-indigo-500/40 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none disabled:hover:scale-100"
            >
                {busyId === friend._id ? 'Sending...' : 'Add friend'}
            </button>
        );
    };

    return (
        <div className="relative min-h-screen overflow-hidden bg-linear-to-b from-slate-900 via-slate-950 to-slate-950 px-4 py-8 text-slate-100 sm:py-12">
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-32 left-1/2 h-72 w-160 -translate-x-1/2 rounded-full bg-indigo-500/10 blur-3xl"
            />

            <div className="relative mx-auto w-full max-w-2xl">
                <header className="mb-8 flex items-center justify-between">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-widest text-indigo-400">CONNECTIONS</p>
                        <h1 className="mt-1 bg-linear-to-r from-slate-50 to-slate-300 bg-clip-text text-3xl font-bold tracking-tight text-transparent">
                            Find friends
                        </h1>
                    </div>
                    <Link
                        to="/chat"
                        className="flex items-center gap-1.5 rounded-full border border-white/5 bg-white/5 px-4 py-2 text-sm font-medium text-slate-300 transition duration-200 hover:bg-white/10 hover:text-white"
                    >
                        <span aria-hidden="true">←</span>
                        Back to chat
                    </Link>
                </header>

                <section className="mb-6 rounded-3xl border border-white/5 bg-slate-900/70 p-5 shadow-xl shadow-black/20 backdrop-blur-xl sm:p-6">
                    <h2 className="text-lg font-semibold tracking-tight text-slate-100">Search registered users</h2>
                    <p className="mt-1 text-sm text-slate-400">Search by username or email address.</p>

                    <form onSubmit={handleSearch} className="mt-4 flex gap-3">
                        <input
                            type="search"
                            value={query}
                            onChange={(event) => setQuery(event.target.value)}
                            placeholder="Username or email"
                            className="min-w-0 flex-1 rounded-full border border-white/5 bg-slate-800/70 px-5 py-3 text-[15px] text-slate-100 placeholder-slate-500 outline-none transition duration-200 focus:border-indigo-400/40 focus:bg-slate-800 focus:ring-2 focus:ring-indigo-500/40"
                        />
                        <button
                            type="submit"
                            disabled={searching || !query.trim()}
                            className="rounded-full bg-linear-to-br from-indigo-500 to-blue-600 px-6 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition duration-200 hover:scale-[1.03] hover:shadow-indigo-500/40 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none disabled:hover:scale-100"
                        >
                            {searching ? 'Searching...' : 'Search'}
                        </button>
                    </form>

                    {results.length > 0 && (
                        <div className="mt-5 space-y-2.5">
                            {results.map((friend) => (
                                <div
                                    key={friend._id}
                                    className="flex items-center gap-3 rounded-2xl border border-white/5 bg-slate-800/60 p-3 transition duration-200 hover:border-white/10 hover:bg-slate-800"
                                >
                                    <Avatar user={friend} />
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-sm font-semibold text-slate-100">{friend.username}</p>
                                        <p className="truncate text-xs text-slate-400">{friend.email}</p>
                                    </div>
                                    {renderRelationshipAction(friend)}
                                </div>
                            ))}
                        </div>
                    )}

                    {!searching && query && results.length === 0 && (
                        <p className="mt-4 text-sm text-slate-500">No matching users found.</p>
                    )}
                </section>

                <section className="rounded-3xl border border-white/5 bg-slate-900/70 p-5 shadow-xl shadow-black/20 backdrop-blur-xl sm:p-6">
                    <h2 className="text-lg font-semibold tracking-tight text-slate-100">Incoming friend requests</h2>

                    {loadingRequests ? (
                        <div className="mt-4 flex items-center gap-2.5 text-sm text-slate-400">
                            <span
                                aria-hidden="true"
                                className="h-4 w-4 animate-spin rounded-full border-2 border-slate-700 border-t-indigo-400"
                            />
                            <p>Loading requests...</p>
                        </div>
                    ) : requests.length === 0 ? (
                        <p className="mt-4 text-sm text-slate-500">No pending friend requests.</p>
                    ) : (
                        <div className="mt-4 space-y-2.5">
                            {requests.map((request) => (
                                <div
                                    key={request._id}
                                    className="flex items-center gap-3 rounded-2xl border border-white/5 bg-slate-800/60 p-3 transition duration-200 hover:border-white/10 hover:bg-slate-800"
                                >
                                    <Avatar user={request.sender} />
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-sm font-semibold text-slate-100">{request.sender.username}</p>
                                        <p className="truncate text-xs text-slate-400">{request.sender.email}</p>
                                    </div>
                                    <div className="flex shrink-0 gap-2">
                                        <button
                                            onClick={() => respondToRequest(request, 'accept')}
                                            disabled={busyId === request._id}
                                            className="rounded-full bg-linear-to-br from-emerald-500 to-teal-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-emerald-500/20 transition duration-200 hover:scale-[1.03] hover:shadow-emerald-500/40 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none disabled:hover:scale-100"
                                        >
                                            Accept
                                        </button>
                                        <button
                                            onClick={() => respondToRequest(request, 'reject')}
                                            disabled={busyId === request._id}
                                            className="rounded-full border border-white/5 bg-white/5 px-4 py-2 text-sm font-medium text-slate-300 transition duration-200 hover:bg-red-500/10 hover:text-red-300 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
                                        >
                                            Reject
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>

                {error && (
                    <p className="mt-5 rounded-2xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                        {error}
                    </p>
                )}
                {notice && (
                    <p className="mt-5 rounded-2xl border border-emerald-400/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
                        {notice}
                    </p>
                )}
            </div>
        </div>
    );
};

export default Friends;