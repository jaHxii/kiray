import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import apiClient from '../../lib/api';
import { useAuth } from '../../contexts/AuthContext';
import { Message, User } from '../../types';

interface Conversation {
  otherUser: Partial<User>;
  listing: {
    id: string;
    title: string;
    imageUrl: string | null;
  };
  lastMessage: Message;
  unreadCount: number;
}

const ConversationList: React.FC = () => {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    const fetchConversations = async () => {
      try {
        setIsLoading(true);
        const response = await apiClient.get('/messages/conversations');
        setConversations(response.data);
        setError(null);
      } catch (err) {
        console.error('Failed to fetch conversations:', err);
        setError('Could not load your messages. Please try again later.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchConversations();
  }, []);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-500"></div>
      </div>
    );
  }

  if (error) {
    return <div className="text-red-500 text-center p-4">{error}</div>;
  }

  if (conversations.length === 0) {
    return (
      <div className="text-center text-gray-500 dark:text-gray-400 p-8 bg-gray-50 dark:bg-gray-800 rounded-lg">
        <h3 className="text-lg font-semibold">No conversations yet</h3>
        <p className="mt-2">When you start a conversation with a property owner, it will appear here.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-6">Your Messages</h2>
      {conversations.map(({ otherUser, listing, lastMessage, unreadCount }) => (
        <Link
          key={`${otherUser.id}-${listing.id}`}
          to={`/messages/${otherUser.id}?listingId=${listing.id}`}
          className="flex items-center p-4 bg-white dark:bg-gray-800 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200"
        >
          <img
            src={otherUser.avatarUrl || `https://i.pravatar.cc/150?u=${otherUser.id}`}
            alt={otherUser.name || 'User Avatar'}
            className="h-14 w-14 rounded-full object-cover mr-4"
          />
          <div className="flex-grow">
            <div className="flex justify-between items-center">
              <p className="font-bold text-gray-900 dark:text-white">{otherUser.name}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {new Date(lastMessage.createdAt).toLocaleDateString()}
              </p>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-300 truncate">
              Re: {listing.title}
            </p>
            <p
              className={`text-sm truncate ${
                unreadCount > 0 ? 'text-gray-800 dark:text-white font-bold' : 'text-gray-500 dark:text-gray-400'
              }`}
            >
              {lastMessage.senderId === user?.id && 'You: '}
              {lastMessage.content}
            </p>
          </div>
          {unreadCount > 0 && (
            <div className="ml-4 flex-shrink-0">
              <span className="inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white bg-teal-600 rounded-full">
                {unreadCount}
              </span>
            </div>
          )}
        </Link>
      ))}
    </div>
  );
};

export default ConversationList; 