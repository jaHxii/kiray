import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import apiClient from '../lib/api';
import { connectSocket, disconnectSocket } from '../lib/websocket';
import { User as GlobalUser } from '../types';
import { Socket } from 'socket.io-client';

interface AuthContextType {
  user: GlobalUser | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (token: string, userData: GlobalUser) => void;
  logout: () => void;
  updateUserProfile: (updatedData: Partial<GlobalUser>) => void;
  socket: Socket | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<GlobalUser | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('authToken'));
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [socket, setSocketInstance] = useState<Socket | null>(null);

  useEffect(() => {
    const initializeAuth = async () => {
      if (token) {
        try {
          apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`;
          const response = await apiClient.get('/auth/profile');
          setUser(response.data);
          const ws = connectSocket(token);
          setSocketInstance(ws);
        } catch (error) {
          console.error('Failed to authenticate with token:', error);
          localStorage.removeItem('authToken');
          setToken(null);
          setUser(null);
          disconnectSocket();
        }
      } else {
        disconnectSocket();
      }
      setIsLoading(false);
    };

    initializeAuth();

    return () => {};
  }, [token]);

  const login = (newToken: string, userData: GlobalUser) => {
    localStorage.setItem('authToken', newToken);
    setToken(newToken);
    const standardizedUser = { ...userData, role: userData.role.toLowerCase() as 'owner' | 'renter' };
    setUser(standardizedUser);
    apiClient.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
    const ws = connectSocket(newToken);
    setSocketInstance(ws);
  };

  const updateUserProfile = (updatedData: Partial<GlobalUser>) => {
    setUser(prevUser => {
      if (!prevUser) return null;
      return { ...prevUser, ...updatedData };
    });
  };

  const logout = async () => {
    try {
      await apiClient.post('/auth/logout');
    } catch (error) {
      console.error('Backend logout failed, proceeding with client-side logout:', error);
    } finally {
      setUser(null);
      setToken(null);
      localStorage.removeItem('authToken');

      delete apiClient.defaults.headers.common['Authorization'];

      if (socket) {
        socket.disconnect();
      }
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, isLoading, isAuthenticated: !!user, login, logout, updateUserProfile, socket }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};