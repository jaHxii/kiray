// cspell:ignore timeago
import React, { useMemo } from 'react';
import { useNotifications } from '../../contexts/NotificationContext';
import { useNavigate } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';

const NotificationDropdown: React.FC = () => {
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const navigate = useNavigate();

  const handleNotificationClick = (notificationId: string, relatedEntityId?: string, type?: string) => {
    markAsRead(notificationId);
    if (type === 'NEW_MESSAGE' && relatedEntityId) {
      console.log('Navigating to messages... A more specific link is needed.');
      navigate('/dashboard/user');
    } else if (type === 'NEW_BOOKING' && relatedEntityId) {
      navigate('/dashboard/owner');
    } else {
      navigate('/notifications');
    }
  };

  const recentNotifications = useMemo(() => {
    return notifications.slice(0, 5);
  }, [notifications]);

  return (
    <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-800 rounded-lg shadow-xl overflow-hidden z-20">
      <div className="p-4 flex justify-between items-center border-b dark:border-gray-700">
        <h3 className="font-semibold text-gray-800 dark:text-white">Notifications</h3>
        {unreadCount > 0 && (
          <button
            onClick={() => markAllAsRead()}
            className="text-sm text-teal-600 hover:underline"
          >
            Mark all as read
          </button>
        )}
      </div>
      <div className="max-h-96 overflow-y-auto">
        {notifications.length === 0 ? (
          <div className="p-4 text-center text-gray-500">
            You have no notifications.
          </div>
        ) : (
          recentNotifications.map((notification) => (
            <div
              key={notification.id}
              onClick={() => handleNotificationClick(notification.id, notification.relatedEntityId, notification.type)}
              className={`p-4 border-b dark:border-gray-700 cursor-pointer ${
                !notification.readAt ? 'bg-gray-50 dark:bg-gray-700/50' : ''
              } hover:bg-gray-100 dark:hover:bg-gray-700`}
            >
              <div className="flex items-start">
                {notification.sender && (
                  <img
                    src={notification.sender.avatarUrl || `https://i.pravatar.cc/150?u=${notification.sender.id}`}
                    alt={`${notification.sender.name}'s avatar`}
                    className="w-8 h-8 rounded-full mr-3"
                  />
                )}
                <div className="flex-1">
                  <p className="text-sm text-gray-700 dark:text-gray-300">{notification.message}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
                  </p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
      <div className="p-2 text-center border-t dark:border-gray-700">
        <button
          onClick={() => navigate('/notifications')}
          className="w-full text-sm font-medium text-teal-600 hover:underline"
        >
          View all notifications
        </button>
      </div>
    </div>
  );
};

export default NotificationDropdown;
