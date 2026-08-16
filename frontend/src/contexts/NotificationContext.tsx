import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import apiClient from '../lib/api';
import { io, Socket } from 'socket.io-client';
import { useAuth } from './AuthContext';

// cspell:ignore timeago

export interface Notification {
  id: string;
  message: string;
  readAt: string | null;
  createdAt: string;
  type: string;
  relatedEntityId?: string;
  sender?: {
    id: string;
    name: string;
    avatarUrl?: string;
  };
}

interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  markAsRead: (notificationId: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { token, isAuthenticated } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    let socket: Socket | null = null;

    if (isAuthenticated && token) {
      socket = io('ws://localhost:3000/notifications', {
        auth: { token },
        transports: ['websocket'],
      });

      socket.on('connect', () => {
        console.log('Connected to notifications namespace.');
      });

      socket.on('initialUnreadNotifications', (initialNotifications: Notification[]) => {
        setNotifications(initialNotifications);
        setUnreadCount(initialNotifications.length);
      });

      socket.on('newNotification', (newNotification: Notification) => {
        setNotifications(prev => [newNotification, ...prev]);
        setUnreadCount(prev => prev + 1);
      });

      socket.on('disconnect', () => {
        console.log('Disconnected from notifications namespace.');
      });

      socket.on('error', (err) => {
        console.error('Notification socket error:', err);
      });
    }

    return () => {
      socket?.disconnect();
    };
  }, [isAuthenticated, token]);

  const markAsRead = useCallback(async (notificationId: string) => {
    const notification = notifications.find(n => n.id === notificationId);
    if (!notification || notification.readAt) {
      return;
    }

    setNotifications(prev =>
      prev.map(n => (n.id === notificationId ? { ...n, readAt: new Date().toISOString() } : n))
    );
    setUnreadCount(prev => (prev > 0 ? prev - 1 : 0));

    try {
      await apiClient.patch(`/notifications/${notificationId}/read`);
    } catch (error) {
      console.error('Failed to mark notification as read on server:', error);
      // Revert optimistic update on failure
      setNotifications(prev =>
        prev.map(n => (n.id === notificationId ? { ...n, readAt: null } : n))
      );
      setUnreadCount(prev => prev + 1);
    }
  }, [notifications]);

  const markAllAsRead = useCallback(async () => {
    if (unreadCount === 0) return;

    const originalNotifications = [...notifications];
    setNotifications(prev => prev.map(n => ({ ...n, readAt: new Date().toISOString() })));
    setUnreadCount(0);

    try {
      await apiClient.patch('/notifications/read-all');
    } catch (error) {
      console.error('Failed to mark all notifications as read:', error);
      setNotifications(originalNotifications);
      setUnreadCount(originalNotifications.filter(n => !n.readAt).length);
    }
  }, [notifications, unreadCount]);

  const value = {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
  };

  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
};
