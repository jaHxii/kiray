import React from 'react';
import { Bell } from 'lucide-react';
import { useNotifications } from '../../contexts/NotificationContext';

type NotificationIconProps = {
  onClick: () => void;
};

const NotificationIcon: React.FC<NotificationIconProps> = ({ onClick }) => {
  const { unreadCount } = useNotifications();

  return (
    <button 
      onClick={onClick}
      className="relative p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200"
      aria-label={`View notifications (${unreadCount} unread)`}
    >
      <Bell className="h-5 w-5 text-gray-700 dark:text-gray-300" />
      {unreadCount > 0 && (
        <span className="absolute top-0 right-0 block h-4 w-4 rounded-full bg-red-500 text-white text-xs font-bold flex items-center justify-center transform translate-x-1/4 -translate-y-1/4">
          {unreadCount > 9 ? '9+' : unreadCount}
        </span>
      )}
    </button>
  );
};

export default NotificationIcon;
