import { io, Socket, ManagerOptions, SocketOptions } from 'socket.io-client';

const WS_URL = import.meta.env.VITE_WS_URL || 'http://localhost:3000';

let socket: Socket | null = null;

export const getSocket = (): Socket => {
  if (!socket) {
    throw new Error('Socket not initialized. Call connectSocket first.');
  }
  return socket;
};

export const connectSocket = (token?: string, userId?: string): Socket => {
  if (socket && socket.connected) {
    return socket;
  }

  const options: Partial<ManagerOptions & SocketOptions> = {
    query: {},
    transportOptions: {
      polling: {
        extraHeaders: {},
      },
    },
  };

  if (token) {
    options.auth = { token };
  }

  if (userId) {
    options.query.userId = userId;
  }

  socket = io(WS_URL, options);

  socket.on('connect', () => {
    console.log('WebSocket connected:', socket?.id);
  });

  socket.on('disconnect', (reason) => {
    console.log('WebSocket disconnected:', reason);
  });

  socket.on('connect_error', (error) => {
    console.error('WebSocket connection error:', error);
  });

  return socket;
};

export const disconnectSocket = () => {
  if (socket && socket.connected) {
    socket.disconnect();
    console.log('WebSocket disconnected by client.');
  }
  socket = null;
};