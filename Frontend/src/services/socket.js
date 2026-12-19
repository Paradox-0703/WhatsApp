
import { io } from 'socket.io-client';

let socket = null;

export const connectSocket = (token) => {
    if (socket) {
        // React Strict Mode can disconnect and immediately mount the provider
        // again in development. Reuse the existing client, but reconnect it.
        socket.auth = { token };

        if (!socket.connected) {
            socket.connect();
        }

        return socket;
    }

    socket = io(import.meta.env.VITE_SOCKET_URL, {
        auth: { token }
    });

    return socket;
};

export const getSocket = () => socket;

export const disconnectSocket = () => {
    if (socket) {
        socket.disconnect();
        socket = null;
    }
};
