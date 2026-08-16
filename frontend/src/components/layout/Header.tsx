import React, { useState, FormEvent, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Menu, X, Sun, Moon, User, LogIn, LogOut, Home, Search } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import apiClient from '../../lib/api';
import NotificationIcon from '../notification/NotificationIcon';
import NotificationDropdown from '../notification/NotificationDropdown';

const Header: React.FC = () => {
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [headerSearchTerm, setHeaderSearchTerm] = useState('');
  const { theme, toggleTheme } = useTheme();
  const { isAuthenticated, logout, user } = useAuth(); // user object contains the role
  const location = useLocation();

  const getAvatarSrc = () => {
    if (!user?.avatarUrl) return '';
    if (user.avatarUrl.startsWith('http')) {
      return user.avatarUrl;
    }
    const origin = apiClient.defaults.baseURL ? new URL(apiClient.defaults.baseURL).origin : '';
    return `${origin}${user.avatarUrl}`;
  };
  const avatarSrc = getAvatarSrc();


  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const getDashboardPath = () => {
    if (user?.role === 'owner') {
      return '/dashboard/owner';
    }
    return '/dashboard/user';
  };

  const handleSearchSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (headerSearchTerm.trim()) {
      navigate(`/?searchTerm=${encodeURIComponent(headerSearchTerm.trim())}`);
    }
  };

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (!params.has('searchTerm')) {
      setHeaderSearchTerm('');
    }
  }, [location.search]);

  return (
    <header className="sticky top-0 z-50 bg-white dark:bg-gray-800 shadow-sm">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center space-x-2">
            <Home className="h-8 w-8 text-teal-600 dark:text-teal-500" />
            <span className="text-2xl font-bold text-teal-600 dark:text-teal-500">KIRAY</span>
          </Link>

          <form className="hidden md:flex flex-1 max-w-md mx-4" onSubmit={handleSearchSubmit}>
            <div className="relative flex w-full">
              <input
                type="text"
                placeholder="Search for rentals..."
                className="w-full px-4 py-2 pl-10 pr-4 rounded-l-full border border-r-0 border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-teal-500 dark:bg-gray-700"
                value={headerSearchTerm}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setHeaderSearchTerm(e.target.value)}
              />
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-500 dark:text-gray-400 pointer-events-none" />
              <button 
                type="submit"
                className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-r-full transition-colors duration-200 flex items-center justify-center"
                aria-label="Search"
              >
                <Search className="h-5 w-5" />
              </button>
            </div>
          </form>
          
          <nav className="hidden md:flex items-center space-x-6">
            <button 
              onClick={toggleTheme}
              className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200"
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {theme === 'dark' ? (
                <Sun className="h-5 w-5 text-amber-400" />
              ) : (
                <Moon className="h-5 w-5 text-indigo-600" />
              )}
            </button>
            
            {isAuthenticated && user ? (
              <>
                <div className="relative">
                  <NotificationIcon onClick={() => setIsNotificationsOpen(!isNotificationsOpen)} />
                  {isNotificationsOpen && <NotificationDropdown onClose={() => setIsNotificationsOpen(false)} />}
                </div>

                <Link 
                  to={getDashboardPath()}
                  className="flex items-center space-x-2 text-gray-700 dark:text-gray-300 hover:text-teal-600 dark:hover:text-teal-500"
                >
                  {user.avatarUrl ? (
                    <img 
                      src={new URL(user.avatarUrl, apiClient.defaults.baseURL).href} 
                      alt={user.firstName || 'User Avatar'} 
                      className="h-8 w-8 rounded-full object-cover"
                    />
                  ) : (
                    <User className="h-6 w-6" />
                  )}
                  <span>{user?.firstName || 'Dashboard'}</span>
                </Link>
                <button 
                  onClick={logout}
                  className="flex items-center space-x-1 text-gray-700 dark:text-gray-300 hover:text-teal-600 dark:hover:text-teal-500"
                >
                  <LogOut className="h-5 w-5" />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <>
                <Link 
                  to="/login" 
                  className="flex items-center space-x-1 text-gray-700 dark:text-gray-300 hover:text-teal-600 dark:hover:text-teal-500"
                >
                  <LogIn className="h-5 w-5" />
                  <span>Login</span>
                </Link>
                <Link 
                  to="/register" 
                  className="px-4 py-2 rounded-full bg-teal-600 hover:bg-teal-700 text-white font-medium transition-colors duration-200"
                >
                  Sign Up
                </Link>
              </>
            )}
          </nav>
          
          <div className="flex md:hidden items-center space-x-4">
            <button 
              onClick={toggleTheme}
              className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200"
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {theme === 'dark' ? (
                <Sun className="h-5 w-5 text-amber-400" />
              ) : (
                <Moon className="h-5 w-5 text-indigo-600" />
              )}
            </button>
            
            <button
              onClick={toggleMenu}
              className="p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200"
              aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
            >
              {isMenuOpen ? (
                <X className="h-6 w-6 text-gray-700 dark:text-gray-300" />
              ) : (
                <Menu className="h-6 w-6 text-gray-700 dark:text-gray-300" />
              )}
            </button>
          </div>
        </div>
        
        <form className="mt-3 md:hidden" onSubmit={handleSearchSubmit}>
            <div className="relative flex w-full">
              <input
                type="text"
                placeholder="Search for rentals..."
                className="w-full px-4 py-2 pl-10 pr-4 rounded-l-full border border-r-0 border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-teal-500 dark:bg-gray-700"
                value={headerSearchTerm}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setHeaderSearchTerm(e.target.value)}
              />
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-500 dark:text-gray-400 pointer-events-none" />
              <button 
                type="submit"
                className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-r-full transition-colors duration-200 flex items-center justify-center"
                aria-label="Search"
              >
                <Search className="h-5 w-5" />
              </button>
            </div>
          </form>
      </div>
      
      {isMenuOpen && (
        <div className="md:hidden bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
          <div className="container mx-auto px-4 py-3">
            <nav className="flex flex-col space-y-4">
              {isAuthenticated && user ? (
                <>
                  <Link 
                    to={getDashboardPath()} 
                    className="flex items-center space-x-2 py-2 text-gray-700 dark:text-gray-300 hover:text-teal-600 dark:hover:text-teal-500"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {avatarSrc ? (
                      <img
                        src={avatarSrc}
                        alt={user.name || 'User Avatar'}
                        className="h-8 w-8 rounded-full object-cover"
                      />
                    ) : (
                      <User className="h-6 w-6" />
                    )}
                    <span>{user?.name || 'Dashboard'}</span>
                  </Link>
                  <button 
                    onClick={() => { logout(); setIsMenuOpen(false); }}
                    className="flex items-center space-x-2 py-2 text-gray-700 dark:text-gray-300 hover:text-teal-600 dark:hover:text-teal-500 w-full text-left"
                  >
                    <LogOut className="h-5 w-5" />
                    <span>Logout</span>
                  </button>
                </>
              ) : (
                <>
                  <Link 
                    to="/login" 
                    className="flex items-center space-x-2 py-2 text-gray-700 dark:text-gray-300 hover:text-teal-600 dark:hover:text-teal-500"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <LogIn className="h-5 w-5" />
                    <span>Login</span>
                  </Link>
                  <Link 
                    to="/register" 
                    className="w-full py-2 text-center rounded-full bg-teal-600 hover:bg-teal-700 text-white font-medium transition-colors duration-200"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Sign Up
                  </Link>
                </>
              )}
            </nav>
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;