
import { useState, useEffect } from 'react';
import {
    connectSocket,
    disconnectSocket
} from '../services/socket';
import { AuthContext } from './AuthContext';

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(() => {
        const savedUser = localStorage.getItem('user');
        return savedUser ? JSON.parse(savedUser) : null;
    });

    const [token, setToken] = useState(() => {
        return localStorage.getItem('token') || null;
    });

    const login = (userData, jwtToken) => {
        localStorage.setItem('user', JSON.stringify(userData));
        localStorage.setItem('token', jwtToken);

        setUser(userData);
        setToken(jwtToken);
    };

    const logout = () => {
        disconnectSocket();
        localStorage.removeItem('user');
        localStorage.removeItem('token');

        setUser(null);
        setToken(null);
    };

    const updateUser = (userData) => {
        const updatedUser = {
            ...userData,
            id: userData.id || userData._id
        };

        localStorage.setItem('user', JSON.stringify(updatedUser));
        setUser(updatedUser);
    };
    useEffect(() => {
        if (token) {
            connectSocket(token);
        } else {
            disconnectSocket();
        }
    }, [token]);
    const value = {
        user,
        token,
        isAuthenticated: !!token,
        login,
        logout,
        updateUser
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};
