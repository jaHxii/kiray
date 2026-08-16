// cspell:ignore timeago
import React from 'react';
import { useNotifications } from '../contexts/NotificationContext';
import { useNavigate } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { Bell, CheckCircle } from 'lucide-react';

const NotificationsPage: React.FC = () => {
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const navigate = useNavigate();

  const handleNotificationClick = (notificationId: string, relatedEntityId?: string, type?: string) => {
    markAsRead(notificationId);
    // This navigation logic should mirror the one in NotificationDropdown
    if (type === 'NEW_MESSAGE' && relatedEntityId) {
      console.log('Navigating to messages tab...');
      navigate('/dashboard/user');
    } else if (type === 'NEW_BOOKING' && relatedEntityId) {
      navigate('/dashboard/owner');
    }
    // No fallback needed here as we are already on the notifications page
  };

  return (
    <div className="container mx-auto max-w-4xl px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Notifications</h1>
        {unreadCount > 0 && (
          <button
            onClick={() => markAllAsRead()}
            className="flex items-center px-4 py-2 bg-teal-600 text-white rounded-lg shadow-sm hover:bg-teal-700 transition-colors"
          >
            <CheckCircle className="w-5 h-5 mr-2" />
            Mark all as read
          </button>
        )}
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md">
        {notifications.length === 0 ? (
          <div className="p-8 text-center text-gray-500 dark:text-gray-400">
            <Bell className="w-12 h-12 mx-auto mb-4 text-gray-300 dark:text-gray-600" />
            <h2 className="text-xl font-semibold">No notifications yet</h2>
            <p className="mt-2">When you get a new notification, it will show up here.</p>
          </div>
        ) : (
          <ul className="divide-y divide-gray-200 dark:divide-gray-700">
            {notifications.map((notification) => (
              <li
                key={notification.id}
                onClick={() => handleNotificationClick(notification.id, notification.relatedEntityId, notification.type)}
                className={`p-4 cursor-pointer transition-colors ${
                  !notification.readAt
                    ? 'bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-700'
                    : 'hover:bg-gray-50 dark:hover:bg-gray-900/20'
                }`}
              >
                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0">
                    {notification.sender ? (
                      <img
                        src={notification.sender.avatarUrl || `https://i.pravatar.cc/150?u=${notification.sender.id}`}
                        alt={`${notification.sender.name}'s avatar`}
                        className="w-10 h-10 rounded-full"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-600 flex items-center justify-center">
                        <Bell className="w-5 h-5 text-gray-500" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <p className={`text-sm ${!notification.readAt ? 'font-semibold text-gray-800 dark:text-white' : 'text-gray-600 dark:text-gray-400'}`}>
                      {notification.message}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
                    </p>
                  </div>
                  {!notification.readAt && (
                    <div className="flex-shrink-0 self-center">
                      <div className="w-2.5 h-2.5 rounded-full bg-teal-500" title="Unread"></div>
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default NotificationsPage;

