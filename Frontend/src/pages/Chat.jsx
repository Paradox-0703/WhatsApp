import { useEffect, useState } from 'react';
import api from '../services/api';
import useAuth from '../hooks/useAuth';
import ChatWindow from '../components/Chatwindow';
import Sidebar from '../components/Sidebar';
import { connectSocket } from '../services/socket';

const Chat = () => {
    const { user, logout, token } = useAuth();

    const [users, setUsers] = useState([]);
    const [selectedUser, setSelectedUser] = useState(null);
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        const socket = connectSocket(token);

        const handleUserStatus = ({ userId, isOnline }) => {
            setUsers((prevUsers) =>
                prevUsers.map((chatUser) =>
                    chatUser._id === userId
                        ? { ...chatUser, isOnline }
                        : chatUser
                )
            );

            setSelectedUser((prev) =>
                prev?._id === userId
                    ? { ...prev, isOnline }
                    : prev
            );
        };

        const handleProfileUpdated = ({ userId, username, profilePicture }) => {
            const profileChanges = { username, profilePicture };

            setUsers((prevUsers) =>
                prevUsers.map((chatUser) =>
                    chatUser._id === userId
                        ? { ...chatUser, ...profileChanges }
                        : chatUser
                )
            );

            setSelectedUser((prev) =>
                prev?._id === userId
                    ? { ...prev, ...profileChanges }
                    : prev
            );
        };

        socket.on('userStatus', handleUserStatus);
        socket.on('profileUpdated', handleProfileUpdated);

        const refreshFriends = async () => {
            try {
                const response = await api.get('/users');
                setUsers(response.data.users);
            } catch (error) {
                console.error('Failed to refresh friends:', error);
            }
        };

        socket.on('friendshipUpdated', refreshFriends);

        return () => {
            socket.off('userStatus', handleUserStatus);
            socket.off('profileUpdated', handleProfileUpdated);
            socket.off('friendshipUpdated', refreshFriends);
        };
    }, [token]);
    useEffect(() => {
        const fetchUsers = async () => {
            try {
                const response = await api.get('/users');
                setUsers(response.data.users);
            } catch (error) {
                console.error('Failed to fetch users:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchUsers();
    }, []);

    return (
        <div className="flex h-screen overflow-hidden bg-slate-950 text-slate-100">

            <Sidebar
                user={user}
                users={users}
                selectedUser={selectedUser}
                loading={loading}
                onLogout={logout}
                onSelectUser={setSelectedUser}
            />

            {/* Chat area */}
            <main className="relative flex min-h-0 min-w-0 flex-1 flex-col bg-linear-to-b from-slate-900 via-slate-900 to-slate-950">
                {selectedUser ? (
                    <ChatWindow selectedUser={selectedUser} />
                ) : (
                    <div className="relative m-auto flex flex-col items-center px-6 text-center">
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute -top-24 left-1/2 h-56 w-80 -translate-x-1/2 rounded-full bg-indigo-500/15 blur-3xl"
                        />
                        <div
                            aria-hidden="true"
                            className="relative mb-6 flex h-20 w-20 items-center justify-center rounded-3xl border border-white/5 bg-linear-to-br from-indigo-500/25 to-purple-500/10 text-4xl shadow-2xl shadow-indigo-500/20"
                        >
                            💬
                        </div>
                        <h2 className="relative text-3xl font-bold tracking-tight">
                            <span className="bg-linear-to-r from-indigo-300 via-blue-300 to-purple-300 bg-clip-text text-transparent">
                                Welcome to Chat App
                            </span>
                        </h2>
                        <p className="relative mt-3 max-w-xs text-sm leading-relaxed text-slate-400">
                            Select a user to start chatting.
                        </p>
                    </div>
                )}
            </main>

        </div>
    );
};

export default Chat;