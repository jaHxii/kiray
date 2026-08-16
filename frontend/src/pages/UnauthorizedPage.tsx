import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';

const UnauthorizedPage: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-200px)] text-center px-4">
      <ShieldAlert className="w-16 h-16 text-red-500 mb-6" />
      <h1 className="text-4xl font-bold text-gray-800 dark:text-gray-200 mb-3">
        Access Denied
      </h1>
      <p className="text-lg text-gray-600 dark:text-gray-400 mb-8">
        You do not have the necessary permissions to access this page.
      </p>
      <Link
        to="/"
        className="px-6 py-3 rounded-lg bg-teal-600 hover:bg-teal-700 text-white font-medium transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-opacity-50"
      >
        Go to Homepage
      </Link>
    </div>
  );
};

export default UnauthorizedPage;