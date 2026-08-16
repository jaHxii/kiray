import React, { useState, useEffect, useRef } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { Message } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { Send } from 'lucide-react';
import apiClient from '../lib/api';
import { connectSocket, disconnectSocket, getSocket } from '../lib/websocket';

const ChatPage: React.FC = () => {
  const { ownerId } = useParams<{ ownerId: string }>();
  const [searchParams] = useSearchParams();
  const listingId = searchParams.get('listingId');
  const { user, token } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<null | HTMLDivElement>(null);

  useEffect(() => {
    const fetchMessages = async () => {
      if (!ownerId || !user) {
        setError('Invalid chat parameters');
        return;
      }

      try {
        setIsLoading(true);
        const response = await apiClient.get(`/messages/conversation/${ownerId}`);
        setMessages(response.data);
        setError(null);
      } catch (error) {
        console.error('Failed to fetch conversation:', error);
        setError('Failed to load messages. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchMessages();
  }, [ownerId, user]);

  useEffect(() => {
    if (user && token && ownerId) {
      try {
        const socket = connectSocket(token, user.id);

        const handleReceiveMessage = (message: Message) => {
          console.log('Received message:', message);
          // Add message only if it's part of the current conversation
          if (
            (message.senderId === user.id && message.receiverId === ownerId) ||
            (message.senderId === ownerId && message.receiverId === user.id)
          ) {
            setMessages((prevMessages) => {
              // Prevent adding duplicate messages
              if (prevMessages.some((m) => m.id === message.id)) {
                return prevMessages;
              }
              return [...prevMessages, message];
            });
          }
        };

        socket.on('receiveMessage', handleReceiveMessage);
        socket.on('error', (error: unknown) => {
          console.error('Socket error:', error);
          setError('Connection error. Please refresh the page.');
        });

        return () => {
          socket.off('receiveMessage', handleReceiveMessage);
          socket.off('error');
          disconnectSocket();
        };
      } catch (error) {
        console.error('Socket connection error:', error);
        setError('Failed to establish connection. Please refresh the page.');
      }
    }
  }, [ownerId, user, token]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages]);

  const handleSendMessage = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (newMessage.trim() === '' || !user || !ownerId) return;

    try {
      const socket = getSocket();
      const messagePayload = {
        receiverId: ownerId,
        content: newMessage.trim(),
        listingId: listingId,
      };

      if (!listingId) {
        setError('Cannot send message without a listing context.');
        return;
      }

      socket.emit('sendMessage', messagePayload);
      setNewMessage('');
    } catch (error) {
      console.error('Failed to send message:', error);
      setError('Failed to send message. Please try again.');
    }
  };

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-8">
        <p className="text-red-500">Please log in to access the chat.</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 flex flex-col h-[calc(100vh-120px)]">
      <h1 className="text-2xl font-bold mb-4 text-gray-800 dark:text-white">
        Chat with {messages[0]?.receiver?.name || messages[0]?.sender?.name || 'User'}
      </h1>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}
      
      <div className="flex-grow overflow-y-auto p-4 bg-white dark:bg-gray-800 rounded-md shadow-inner mb-4 space-y-4">
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-500"></div>
          </div>
        ) : messages.length === 0 ? (
          <div className="text-center text-gray-500 dark:text-gray-400">
            No messages yet. Start the conversation!
          </div>
        ) : (
          messages.map((msg) => {
          const isCurrentUser = msg.senderId === user?.id;
          return (
            <div key={msg.id} className={`flex ${isCurrentUser ? 'justify-end' : 'justify-start'}`}>
              <div
                  className={`max-w-xs md:max-w-md lg:max-w-lg px-4 py-2 rounded-xl shadow-md ${
                    isCurrentUser
                      ? 'bg-teal-600 text-white'
                      : 'bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200'
                  }`}
                >
                <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                  <p
                    className={`text-xs mt-1 ${
                      isCurrentUser ? 'text-teal-100' : 'text-gray-500 dark:text-gray-400'
                    } text-right`}
                  >
                    {new Date(msg.createdAt).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                </p>
              </div>
            </div>
          );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="mt-auto p-1 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 rounded-md shadow-sm">
        <form onSubmit={handleSendMessage} className="flex items-center space-x-2 p-2">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type your message..."
            className="flex-grow p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-700 dark:text-white transition-shadow duration-150 shadow-sm"
            aria-label="Chat message input"
          />
          <button
            type="submit"
            className="bg-teal-600 hover:bg-teal-700 text-white p-3 rounded-lg flex items-center justify-center transition-colors duration-150 shadow hover:shadow-md disabled:opacity-50"
            disabled={!newMessage.trim() || !user}
            aria-label="Send message"
          >
            <Send className="h-5 w-5" />
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatPage;
