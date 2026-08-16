import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';
import apiClient from '../lib/api';
import { AxiosError } from 'axios';
import { Calendar, MessageSquare, Settings, LogOut, XCircle, Star, Edit, Save, UserCircle, Mail } from 'lucide-react';
import OwnerDashboardPage from './OwnerDashboardPage';
import { BookingStatus } from '../bookingUtils';
import ConversationList from '../components/dashboard/ConversationList';
import BookingCard, { ActualBooking } from '../components/dashboard/BookingCard';

interface ProfileFormData {
  firstName: string;
  lastName: string;
  phone?: string;
}

const UserDashboardPage = (): JSX.Element | null => {
  const { user } = useAuth();

  if (!user) {
    return null;
  }

  if (user.role === 'owner') {
    return <OwnerDashboardPage />;
  }

  return <RenterDashboard />; 
};

const RenterDashboard = (): JSX.Element => {
  const { user, updateUserProfile, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('bookings');
  const [bookingFilterTab, setBookingFilterTab] = useState<'ALL' | 'UPCOMING' | 'COMPLETED' | 'CANCELLED'>('ALL');

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const [actualBookings, setActualBookings] = useState<ActualBooking[]>([]);
  const [isLoadingBookings, setIsLoadingBookings] = useState(true);
  const [bookingsError, setBookingsError] = useState<string | null>(null);

  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileFormData, setProfileFormData] = useState<ProfileFormData>({
    firstName: '',
    lastName: '',
    phone: '',
  });
  const [isProfileLoading, setIsProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const [showPasswordChangeForm, setShowPasswordChangeForm] = useState(false);
  const [passwordFormData, setPasswordFormData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: '',
  });
  const [passwordChangeError, setPasswordChangeError] = useState<string | null>(null);
  const [passwordChangeSuccess, setPasswordChangeSuccess] = useState<string | null>(null);
  const [isPasswordSaving, setIsPasswordSaving] = useState(false);

  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [reviewingBooking, setReviewingBooking] = useState<ActualBooking | null>(null);
  const [currentRating, setCurrentRating] = useState(0);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);


  useEffect(() => {
    if (user) {
      setProfileFormData({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        phone: user.phone || '',
      });
      if (user.avatarUrl) {
        setPreviewUrl(new URL(user.avatarUrl, apiClient.defaults.baseURL!).href);
      }
    }
  }, [user]);

  const handleOpenReviewModal = (booking: ActualBooking) => {
    setReviewingBooking(booking);
    setCurrentRating(0);
    setReviewComment('');
    setReviewError(null);
    setIsReviewModalOpen(true);
  };

  const handleCloseReviewModal = () => {
    setIsReviewModalOpen(false);
    setReviewingBooking(null);
  };

  const handleSubmitReview = async () => {
    if (!reviewingBooking || currentRating === 0) {
      setReviewError('Please select a rating and ensure a booking is selected.');
      return;
    }
    setIsSubmittingReview(true);
    setReviewError(null);
    try {
      const reviewData = {
        bookingId: reviewingBooking.id,
        listingId: reviewingBooking.listing.id,
        rating: currentRating,
        comment: reviewComment,
      };

      await apiClient.post('/reviews', reviewData); 

      toast.success('Review submitted successfully!');
      setActualBookings(prevBookings => 
        prevBookings.map(b => 
          b.id === reviewingBooking.id ? { ...b, reviewed: true } : b
        )
      );
      handleCloseReviewModal();
    } catch (error) {
      console.error('Failed to submit review:', error);
      const errorMessage = error instanceof AxiosError && error.response?.data?.message 
                         ? error.response.data.message 
                         : 'Failed to submit review. Please try again.';
      setReviewError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const handleCancelBooking = async (bookingId: string) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) {
      return;
    }

    try {
      const response = await apiClient.patch<ActualBooking>(`/bookings/${bookingId}/cancel`);
      setActualBookings(prevBookings =>
        prevBookings.map(b => (b.id === bookingId ? response.data : b))
      );
      toast.success('Booking cancelled successfully.');
    } catch (error) {
      console.error('Failed to cancel booking:', error);
      const errorMessage = error instanceof AxiosError && error.response?.data?.message
                         ? error.response.data.message
                         : 'Failed to cancel booking. Please try again.';
      toast.error(errorMessage);
    }
  };

  useEffect(() => {
    const fetchBookings = async () => {
      if (!user) {
        setIsLoadingBookings(false);
        return;
      }
      setIsLoadingBookings(true);
      setBookingsError(null);
      try {
        const response = await apiClient.get<ActualBooking[]>('/bookings/my-bookings');
        setActualBookings(response.data);
        console.log('Fetched Actual Bookings:', response.data);
      } catch (error) {
        console.error('Failed to fetch bookings:', error);
        let message = 'Failed to load bookings.';
        if (error instanceof AxiosError && error.response?.data?.message) {
          message = error.response.data.message;
        } else if (error instanceof Error) {
          message = error.message;
        }
        setBookingsError(message);
      }
      setIsLoadingBookings(false);
    };

    fetchBookings();
  }, [user]);

  const filteredBookings = actualBookings.filter(booking => {
    if (bookingFilterTab === 'ALL') return true;
    if (bookingFilterTab === 'UPCOMING') {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      return (booking.status === BookingStatus.PENDING || booking.status === BookingStatus.CONFIRMED) && new Date(booking.endDate) >= today;
    }
    if (bookingFilterTab === 'COMPLETED') return booking.status === BookingStatus.COMPLETED;
    if (bookingFilterTab === 'CANCELLED') return booking.status === BookingStatus.CANCELLED;
    return true;
  });

  const handleProfileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setProfileFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleEditProfileToggle = () => {
    if (isEditingProfile) {
      if (user) {
        setProfileFormData({
          firstName: user.firstName || '',
          lastName: user.lastName || '',
          phone: user.phone || '',
        });
        setPreviewUrl(user.avatarUrl ? new URL(user.avatarUrl, apiClient.defaults.baseURL!).href : null);
      }
      setProfileError(null);
      setSelectedFile(null); 
    }
    setIsEditingProfile(!isEditingProfile);
  };

  const handleSaveProfile = async () => {
    if (!user) return;
    setIsProfileLoading(true);
    setProfileError(null);
    try {
      const name = `${profileFormData.firstName} ${profileFormData.lastName}`.trim();
      const payload: { name?: string; phone?: string } = {};
      if (name !== user.name) payload.name = name;
      if (profileFormData.phone !== user.phone) {
        payload.phone = profileFormData.phone ? profileFormData.phone.trim() : undefined;
      }

      if (Object.keys(payload).length > 0) {
        const response = await apiClient.patch(`/users/me/profile`, payload);
        if (updateUserProfile) updateUserProfile(response.data.user);
        toast.success('Profile updated successfully!');
      }
      setIsEditingProfile(false);
    } catch (error: unknown) {
      const err = error as AxiosError<{ message?: string }>;
      const message = err.response?.data?.message || err.message || 'Failed to update profile.';
      setProfileError(message);
      toast.error(message);
    }
    setIsProfileLoading(false);
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleAvatarUpload = async () => {
    if (!selectedFile || !user) return;
    setIsProfileLoading(true);
    setProfileError(null);
    const uploadFormData = new FormData();
    uploadFormData.append('avatar', selectedFile);
    try {
      const response = await apiClient.patch(`/users/me/avatar`, uploadFormData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      if (updateUserProfile) updateUserProfile(response.data.user);
      toast.success('Avatar updated successfully!');
      setSelectedFile(null);
    } catch (error: unknown) {
      const err = error as AxiosError<{ message?: string }>;
      const message = err.response?.data?.message || err.message || 'Failed to update avatar.';
      setProfileError(message);
      toast.error(message);
    }
    setIsProfileLoading(false);
  };

  const handlePasswordInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPasswordFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleTogglePasswordForm = () => {
    setShowPasswordChangeForm(!showPasswordChangeForm);
    setPasswordChangeError(null);
    setPasswordChangeSuccess(null);
    setPasswordFormData({
      currentPassword: '',
      newPassword: '',
      confirmNewPassword: '',
    });
  };

  const handleChangePassword = async () => {
    if (passwordFormData.newPassword !== passwordFormData.confirmNewPassword) {
      setPasswordChangeError('New passwords do not match.');
      toast.error('New passwords do not match.');
      return;
    }
    if (!passwordFormData.currentPassword || !passwordFormData.newPassword) {
        setPasswordChangeError('All password fields are required.');
        toast.error('All password fields are required.');
        return;
    }
    setIsPasswordSaving(true);
    setPasswordChangeError(null);
    setPasswordChangeSuccess(null);
    try {
      await apiClient.patch('/auth/change-password', {
        currentPassword: passwordFormData.currentPassword,
        newPassword: passwordFormData.newPassword,
      });
      setPasswordChangeSuccess('Password changed successfully!');
      toast.success('Password changed successfully!');
      setShowPasswordChangeForm(false);
      setPasswordFormData({ currentPassword: '', newPassword: '', confirmNewPassword: '' });
    } catch (error: unknown) {
      const err = error as AxiosError<{ message?: string }>;
      const message = err.response?.data?.message || err.message || 'Failed to change password.';
      setPasswordChangeError(message);
      toast.error(message);
    } finally {
      setIsPasswordSaving(false);
    }
  };

  return (
    <div className="bg-gray-50 dark:bg-gray-900 min-h-screen">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="md:flex md:items-start md:space-x-8">
          <div className="w-full md:w-1/4 mb-8 md:mb-0">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg">
              <div className="flex items-center space-x-4 mb-6">
                <div className="relative">
                  <img
                    src={previewUrl || user?.avatarUrl || `https://i.pravatar.cc/150?u=${user?.id}`}
                    alt="User Avatar"
                    className="h-20 w-20 rounded-full object-cover border-4 border-gray-200 dark:border-gray-700"
                  />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">{user?.name}</h2>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Renter</p>
                </div>
              </div>
              <nav className="space-y-2">
                <button
                  onClick={() => setActiveTab('bookings')}
                  className={`w-full flex items-center px-4 py-3 text-left text-sm font-medium rounded-md transition-colors duration-150 ${
                    activeTab === 'bookings'
                      ? 'bg-teal-100 text-teal-700 dark:bg-teal-800 dark:text-white'
                      : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                  }`}
                >
                  <Calendar className="h-5 w-5 mr-3" />
                  My Bookings
                </button>
                <button
                  onClick={() => setActiveTab('messages')}
                  className={`w-full flex items-center px-4 py-3 text-left text-sm font-medium rounded-md transition-colors duration-150 ${
                    activeTab === 'messages'
                      ? 'bg-teal-100 text-teal-700 dark:bg-teal-800 dark:text-white'
                      : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                  }`}
                >
                  <MessageSquare className="h-5 w-5 mr-3" />
                  Messages
                </button>
                <button
                  onClick={() => setActiveTab('settings')}
                  className={`w-full flex items-center px-4 py-3 text-left text-sm font-medium rounded-md transition-colors duration-150 ${
                    activeTab === 'settings'
                      ? 'bg-teal-100 text-teal-700 dark:bg-teal-800 dark:text-white'
                      : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                  }`}
                >
                  <Settings className="h-5 w-5 mr-3" />
                  Profile Settings
                </button>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center px-4 py-3 text-left text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/50 rounded-md transition-colors duration-150"
                >
                  <LogOut className="h-5 w-5 mr-3" />
                  Logout
                </button>
              </nav>
            </div>
          </div>

          <div className="w-full md:w-3/4">
            <div className="bg-white dark:bg-gray-800 p-6 sm:p-8 rounded-lg shadow-lg">
              {activeTab === 'bookings' && (
                <div>
                  <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-6">My Bookings</h2>
                  <div className="mb-6 border-b border-gray-200 dark:border-gray-700">
                    <nav className="-mb-px flex space-x-6" aria-label="Tabs">
                        {(['ALL', 'UPCOMING', 'COMPLETED', 'CANCELLED'] as const).map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setBookingFilterTab(tab)}
                                className={`${
                                    bookingFilterTab === tab
                                        ? 'border-teal-500 text-teal-600'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors duration-150`}
                            >
                                {tab.charAt(0) + tab.slice(1).toLowerCase()}
                            </button>
                        ))}
                    </nav>
                </div>

                {isLoadingBookings ? (
                    <div className="text-center p-8"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-500 mx-auto"></div></div>
                ) : bookingsError ? (
                    <div className="text-center p-8 text-red-500">{bookingsError}</div>
                ) : filteredBookings.length === 0 ? (
                    <div className="text-center p-8 text-gray-500">
                        <h3 className="text-lg font-semibold">No bookings found</h3>
                        <p>You haven't made any bookings in this category yet.</p>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {filteredBookings.map(booking => (
                          <BookingCard
                            key={booking.id}
                            booking={booking}
                            onCancel={handleCancelBooking}
                            onReview={handleOpenReviewModal}
                          />
                        ))}
                    </div>
                )}
                </div>
              )}

              {activeTab === 'messages' && (
                <ConversationList />
              )}

              {activeTab === 'settings' && (
                <div className="flex justify-center">
                  <div className="w-full max-w-2xl bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 md:p-8">
                    <div className="flex flex-col items-center md:flex-row md:items-start mb-6 md:mb-8">
                      <div className="w-32 h-32 md:w-40 md:h-40 rounded-full bg-gray-300 dark:bg-gray-700 flex items-center justify-center text-gray-500 dark:text-gray-400 mb-4 md:mb-0 md:mr-8 relative group">
                        {previewUrl ? (
                          <img src={previewUrl} alt="Profile preview" className="w-full h-full rounded-full object-cover" />
                        ) : user?.avatarUrl ? (
                          <img src={user.avatarUrl} alt={`${user.firstName} ${user.lastName}`} className="w-full h-full rounded-full object-cover" />
                        ) : (
                          <UserCircle size={64} />
                        )}
                        <input
                          type="file"
                          id="avatar-upload"
                          onChange={handleFileSelect}
                          accept="image/*"
                          className="hidden"
                        />
                        <button
                          onClick={() => document.getElementById('avatar-upload')?.click()}
                          className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 flex items-center justify-center rounded-full transition-opacity duration-200 opacity-0 group-hover:opacity-100 cursor-pointer"
                          aria-label="Change profile picture"
                        >
                          <Edit size={24} className="text-white" />
                        </button>
                      </div>
                      <div className="text-center md:text-left flex-grow">
                        {selectedFile && previewUrl && (
                          <div className="mb-4 p-3 bg-blue-50 dark:bg-blue-900/30 rounded-md border border-blue-200 dark:border-blue-700">
                            <p className="text-sm font-medium text-blue-700 dark:text-blue-300 mb-2">New profile picture selected:</p>
                            <img src={previewUrl} alt="New avatar preview" className="w-20 h-20 rounded-full object-cover mx-auto md:mx-0 mb-2" />
                            <div className="flex justify-center md:justify-start space-x-2">
                              <button
                                onClick={handleAvatarUpload}
                                disabled={isProfileLoading}
                                className="px-3 py-1.5 text-xs bg-green-600 hover:bg-green-700 text-white rounded-md flex items-center transition-colors duration-200 disabled:opacity-50"
                              >
                                <Save size={14} className="mr-1" /> {isProfileLoading ? 'Uploading...' : 'Upload Picture'}
                              </button>
                              <button
                                onClick={() => { setSelectedFile(null); setPreviewUrl(user?.avatarUrl || null); }}
                                disabled={isProfileLoading}
                                className="px-3 py-1.5 text-xs bg-gray-200 hover:bg-gray-300 text-gray-700 dark:bg-gray-600 dark:hover:bg-gray-500 dark:text-gray-200 rounded-md flex items-center transition-colors duration-200"
                              >
                                <XCircle size={14} className="mr-1" /> Cancel
                              </button>
                            </div>
                          </div>
                        )}
                        {isEditingProfile ? (
                          <div className="space-y-4">
                            <div>
                              <label htmlFor="firstName" className="block text-sm font-medium text-gray-700 dark:text-gray-300">First Name</label>
                              <input
                                type="text"
                                name="firstName"
                                id="firstName"
                                value={profileFormData.firstName}
                                onChange={handleProfileInputChange}
                                className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm dark:bg-gray-700 dark:text-white"
                              />
                            </div>
                            <div>
                              <label htmlFor="lastName" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Last Name</label>
                              <input
                                type="text"
                                name="lastName"
                                id="lastName"
                                value={profileFormData.lastName}
                                onChange={handleProfileInputChange}
                                className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm dark:bg-gray-700 dark:text-white"
                              />
                            </div>
                            <div>
                              <label htmlFor="phone" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Phone</label>
                              <input
                                type="text"
                                name="phone"
                                id="phone"
                                value={profileFormData.phone}
                                onChange={handleProfileInputChange}
                                className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm dark:bg-gray-700 dark:text-white"
                              />
                            </div>
                          </div>
                        ) : (
                          <>
                            <h2 className="text-2xl font-semibold text-gray-800 dark:text-white">{user?.name || `${user?.firstName} ${user?.lastName}`}</h2>
                            <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center">
                              <Mail size={16} className="mr-2" />
                              {user?.email}
                            </p>
                            <p className="text-sm text-gray-500 dark:text-gray-500 mt-1">
                              Role: {user?.role}
                            </p>
                            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                              Phone: {user?.phone || 'Not provided'}
                            </p>
                          </>
                        )}
                        <div className="mt-6 flex space-x-3">
                          {isEditingProfile ? (
                            <>
                              <button
                                onClick={handleSaveProfile}
                                disabled={isProfileLoading}
                                className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-md flex items-center transition-colors duration-200 disabled:opacity-50"
                              >
                                <Save size={16} className="mr-2" />
                                {isProfileLoading ? 'Saving...' : 'Save Changes'}
                              </button>
                              <button
                                onClick={handleEditProfileToggle}
                                disabled={isProfileLoading}
                                className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 dark:bg-gray-600 dark:hover:bg-gray-500 dark:text-gray-200 rounded-md flex items-center transition-colors duration-200"
                              >
                                <XCircle size={16} className="mr-2" />
                                Cancel
                              </button>
                            </>
                          ) : (
                            <button
                              onClick={handleEditProfileToggle}
                              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md flex items-center transition-colors duration-200"
                            >
                              <Edit size={16} className="mr-2" />
                              Edit Profile
                            </button>
                          )}
                        </div>
                        {profileError && <p className="mt-2 text-sm text-red-600 dark:text-red-400">{profileError}</p>}
                      </div>
                    </div>
                    <div className="border-t border-gray-200 dark:border-gray-700 pt-6 mt-6">
                      <div className="flex justify-between items-center mb-4">
                        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Security Settings</h2>
                        {!showPasswordChangeForm && (
                          <button
                            onClick={handleTogglePasswordForm}
                            className="px-4 py-2 text-sm bg-gray-500 hover:bg-gray-600 text-white rounded-md transition-colors duration-200"
                          >
                            Change Password
                          </button>
                        )}
                      </div>
                      {showPasswordChangeForm && (
                        <div className="space-y-4 p-4 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-700/30">
                          <h3 className="text-lg font-medium text-gray-800 dark:text-gray-200">Update Your Password</h3>
                          <div>
                            <label htmlFor="currentPassword" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Current Password</label>
                            <input
                              type="password"
                              name="currentPassword"
                              id="currentPassword"
                              value={passwordFormData.currentPassword}
                              onChange={handlePasswordInputChange}
                              className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm dark:bg-gray-700 dark:text-white"
                              required
                            />
                          </div>
                          <div>
                            <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700 dark:text-gray-300">New Password</label>
                            <input
                              type="password"
                              name="newPassword"
                              id="newPassword"
                              value={passwordFormData.newPassword}
                              onChange={handlePasswordInputChange}
                              className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm dark:bg-gray-700 dark:text-white"
                              required
                            />
                          </div>
                          <div>
                            <label htmlFor="confirmNewPassword" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Confirm New Password</label>
                            <input
                              type="password"
                              name="confirmNewPassword"
                              id="confirmNewPassword"
                              value={passwordFormData.confirmNewPassword}
                              onChange={handlePasswordInputChange}
                              className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm dark:bg-gray-700 dark:text-white"
                              required
                            />
                          </div>
                          {passwordChangeError && <p className="text-sm text-red-600 dark:text-red-400">{passwordChangeError}</p>}
                          {passwordChangeSuccess && <p className="text-sm text-green-600 dark:text-green-400">{passwordChangeSuccess}</p>}
                          <div className="flex space-x-3 pt-2">
                            <button
                              onClick={handleChangePassword}
                              disabled={isPasswordSaving}
                              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-md flex items-center transition-colors duration-200 disabled:opacity-50"
                            >
                              <Save size={16} className="mr-2" />
                              {isPasswordSaving ? 'Saving...' : 'Save New Password'}
                            </button>
                            <button
                              onClick={handleTogglePasswordForm}
                              disabled={isPasswordSaving}
                              className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 dark:bg-gray-600 dark:hover:bg-gray-500 dark:text-gray-200 rounded-md flex items-center transition-colors duration-200"
                            >
                              <XCircle size={16} className="mr-2" />
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {isReviewModalOpen && reviewingBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-md transform transition-all">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Leave a Review for</h3>
              <button onClick={handleCloseReviewModal} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                <XCircle size={24} />
              </button>
            </div>
            <p className="text-sm text-gray-700 dark:text-gray-300 mb-1">{reviewingBooking?.listing?.title}</p>
            <img 
              src={reviewingBooking?.listing?.imageUrl || (reviewingBooking?.listing?.images && reviewingBooking.listing.images[0]) || '/placeholder-image.png'}
              alt={reviewingBooking?.listing?.title}
              className="w-full h-40 object-cover rounded-md mb-4"
              onError={(e) => (e.currentTarget.src = '/placeholder-image.png')}
            />
            
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Your Rating</label>
              <div className="flex space-x-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button 
                    key={star} 
                    onClick={() => setCurrentRating(star)} 
                    className={`p-1 rounded-full transition-colors duration-150 ${currentRating >= star ? 'text-yellow-400' : 'text-gray-300 dark:text-gray-500 hover:text-yellow-300'}`}
                  >
                    <Star size={28} fill={currentRating >= star ? 'currentColor' : 'none'} />
                  </button>
                ))}
              </div>
            </div>

            <div className="mb-6">
              <label htmlFor="reviewComment" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Your Review (Optional)</label>
              <textarea
                id="reviewComment"
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                rows={4}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm dark:bg-gray-700 dark:text-white"
                placeholder="Share your experience..."
              />
            </div>

            {reviewError && <p className="text-sm text-red-600 dark:text-red-400 mb-4">{reviewError}</p>}

            <div className="flex justify-end space-x-3">
              <button 
                onClick={handleCloseReviewModal} 
                disabled={isSubmittingReview}
                className="px-4 py-2 text-sm bg-gray-200 hover:bg-gray-300 text-gray-700 dark:bg-gray-600 dark:hover:bg-gray-500 dark:text-gray-200 rounded-md flex items-center transition-colors duration-200"
              >
                Cancel
              </button>
              <button 
                onClick={handleSubmitReview} 
                disabled={isSubmittingReview || currentRating === 0}
                className="px-4 py-2 text-sm bg-teal-600 hover:bg-teal-700 text-white rounded-md flex items-center transition-colors duration-200 disabled:opacity-50"
              >
                {isSubmittingReview ? 'Submitting...' : 'Submit Review'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserDashboardPage;