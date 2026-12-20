
import { Routes, Route, Navigate } from 'react-router-dom';

import Login from '../pages/Login';
import Register from '../pages/Register';
import useAuth from '../hooks/useAuth';
import Chat from '../pages/Chat';
import Profile from '../pages/Profile';
import Friends from '../pages/Friends';
import VerifyEmail from '../pages/VerifyEmail';

const AppRoutes = () => {
    const { isAuthenticated } = useAuth();

    return (
        <Routes>
            <Route
                path="/"
                element={
                    <Navigate
                        to={isAuthenticated ? '/chat' : '/login'}
                        replace
                    />
                }
            />

            <Route
                path="/login"
                element={
                    isAuthenticated
                        ? <Navigate to="/chat" replace />
                        : <Login />
                }
            />

            <Route
                path="/register"
                element={
                    isAuthenticated
                        ? <Navigate to="/chat" replace />
                        : <Register />
                }
            />

            <Route path="/verify-email" element={<VerifyEmail />} />

            <Route
                path="/chat"
                element={
                    isAuthenticated
                        ? <Chat/>
                        : <Navigate to="/login" replace />
                }
            />

            <Route
                path="/profile"
                element={
                    isAuthenticated
                        ? <Profile />
                        : <Navigate to="/login" replace />
                }
            />

            <Route
                path="/friends"
                element={
                    isAuthenticated
                        ? <Friends />
                        : <Navigate to="/login" replace />
                }
            />

            <Route
                path="*"
                element={<Navigate to="/" replace />}
            />
        </Routes>
    );
};

export default AppRoutes;
