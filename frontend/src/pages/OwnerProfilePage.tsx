import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { UserCircle, Mail, Edit, Save, XCircle } from 'lucide-react';
import apiClient from '../lib/api';
import toast from 'react-hot-toast';

interface ProfileFormData {
  firstName: string;
  lastName: string;
  // email will not be editable for now
}

const OwnerProfilePage: React.FC = () => {
  const { user, updateUserProfile } = useAuth();

  const getAvatarSrc = () => {
    if (!user?.avatarUrl) return '';
    if (user.avatarUrl.startsWith('http')) {
      return user.avatarUrl;
    }
    // Ensure baseURL is defined before creating a URL from it
    const origin = apiClient.defaults.baseURL ? new URL(apiClient.defaults.baseURL).origin : '';
    return `${origin}${user.avatarUrl}`;
  };

  const avatarSrc = getAvatarSrc();
  
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<ProfileFormData>({
    firstName: '',
    lastName: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [showPasswordChangeForm, setShowPasswordChangeForm] = useState(false);
  const [passwordFormData, setPasswordFormData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: '',
  });
  const [passwordChangeError, setPasswordChangeError] = useState<string | null>(null);
  const [passwordChangeSuccess, setPasswordChangeSuccess] = useState<string | null>(null);
  const [isPasswordSaving, setIsPasswordSaving] = useState(false);

  useEffect(() => {
    if (user) {
      let formFirstName = '';
      let formLastName = '';
      if (user.name) {
        const nameParts = user.name.split(' ');
        formFirstName = nameParts[0] || '';
        formLastName = nameParts.slice(1).join(' ') || '';
      } else {
        formFirstName = user.firstName || '';
        formLastName = user.lastName || '';
      }
      setFormData({
        firstName: formFirstName,
        lastName: formLastName,
      });
    }
  }, [user]);

  if (!user) {
    return <p className="text-center py-10">Loading profile...</p>;
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleEditToggle = () => {
    if (isEditing) {
      setFormData({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
      });
      setError(null);
    }
    setIsEditing(!isEditing);
    setSelectedFile(null);
    setPreviewUrl(null);
  };

  const handleSaveProfile = async () => {
    if (!user) return;
    setIsLoading(true);
    setError(null);
    try {
      if (!user || !user.id) {
        setError('User information is missing. Cannot update profile.');
        setIsLoading(false);
        return;
      }
      const fullName = `${formData.firstName} ${formData.lastName}`.trim();
      if (!fullName) {
        setError('Name cannot be empty.');
        setIsLoading(false);
        toast.error('Name cannot be empty.');
        return;
      }

      const payload = { name: fullName };
      // The backend now expects PATCH /api/users/me/profile
      const response = await apiClient.patch(`/users/me/profile`, payload);
      
      // Assuming the backend returns { message: string, user: { id, name, email, avatarUrl, ... } }
      const updatedUserFromServer = response.data.user; 

      const updatedAuthUser = {
        ...user,
        name: updatedUserFromServer.name,
        avatarUrl: updatedUserFromServer.avatarUrl !== undefined ? updatedUserFromServer.avatarUrl : user.avatarUrl,
      };

      if (updateUserProfile) {
        updateUserProfile(updatedAuthUser);
      }
      
      setIsEditing(false);
      toast.success('Profile updated successfully!');
    } catch (err: unknown) {
      console.error('Failed to update profile:', err);
      let errorMessage = 'Failed to update profile. Please try again.';
      if (err instanceof Error) {
        const axiosError = err as { response?: { data?: { message?: string } } };
        if (axiosError.response && axiosError.response.data && axiosError.response.data.message) {
          errorMessage = axiosError.response.data.message;
        } else {
          errorMessage = err.message;
        }
      } else if (typeof err === 'string') {
        errorMessage = err;
      }
      setError(errorMessage);
      toast.error(errorMessage);
    }
    setIsLoading(false);
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    } else {
      setSelectedFile(null);
      setPreviewUrl(null);
    }
  };

  const handleAvatarUpload = async () => {
    if (!selectedFile || !user) return;
    setIsLoading(true);
    setError(null);
    const uploadFormData = new FormData();
    uploadFormData.append('avatar', selectedFile);
    try {
      if (!user || !user.id) {
        setError('User information is missing. Cannot upload avatar.');
        setIsLoading(false);
        return;
      }
      const response = await apiClient.patch(`/users/me/avatar`, uploadFormData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const updatedUser = response.data.user;

      if (updateUserProfile && updatedUser) {
        // The updateUserProfile function from AuthContext will merge the new user data
        updateUserProfile(updatedUser);
      }
      setSelectedFile(null);
      setPreviewUrl(null);
      toast.success('Avatar updated successfully!');
    } catch (err: unknown) {
      console.error('Failed to upload avatar:', err);
      let errorMessage = 'Failed to upload avatar. Please try again.';
      if (err instanceof Error) {
        const axiosError = err as { response?: { data?: { message?: string } } };
        if (axiosError.response && axiosError.response.data && axiosError.response.data.message) {
          errorMessage = axiosError.response.data.message;
        } else {
          errorMessage = err.message;
        }
      } else if (typeof err === 'string') {
        errorMessage = err;
      }
      setError(errorMessage);
      toast.error(errorMessage);
    }
    setIsLoading(false);
  };

  const handlePasswordInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPasswordFormData(prev => ({ ...prev, [name]: value }));
    setPasswordChangeError(null);
    setPasswordChangeSuccess(null);
  };

  const handleTogglePasswordForm = () => {
    setShowPasswordChangeForm(!showPasswordChangeForm);
    setPasswordFormData({
      currentPassword: '',
      newPassword: '',
      confirmNewPassword: '',
    });
    setPasswordChangeError(null);
    setPasswordChangeSuccess(null);
  };

  const handleChangePassword = async () => {
    if (passwordFormData.newPassword !== passwordFormData.confirmNewPassword) {
      setPasswordChangeError('New passwords do not match.');
      return;
    }
    if (passwordFormData.newPassword.length < 6) {
        setPasswordChangeError('New password must be at least 6 characters long.');
        return;
    }
    setIsPasswordSaving(true);
    setPasswordChangeError(null);
    setPasswordChangeSuccess(null);
    try {
      if (!user || !user.id) {
        setPasswordChangeError('User information is missing. Cannot change password.');
        setIsPasswordSaving(false);
        return;
      }
      await apiClient.patch(`/auth/change-password`, {
        currentPassword: passwordFormData.currentPassword,
        newPassword: passwordFormData.newPassword,
      });
      
      setPasswordChangeSuccess('Password changed successfully!');
      toast.success('Password changed successfully!');
      handleTogglePasswordForm();
    } catch (err: unknown) {
      console.error('Failed to change password:', err);
      let errorMessage = 'Failed to change password. Please check your current password and try again.';

      if (err instanceof Error) {
        // Check if it's an Axios-like error with a response object
        const axiosError = err as { response?: { data?: { message?: string } } };
        if (axiosError.response && axiosError.response.data && axiosError.response.data.message) {
          errorMessage = axiosError.response.data.message;
        } else {
          errorMessage = err.message;
        }
      } else if (typeof err === 'string') {
        errorMessage = err;
      }
      // If it's not an Error object or string, the default message is used.
      
      setPasswordChangeError(errorMessage);
      toast.error(errorMessage);
    }
    setIsPasswordSaving(false);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-2xl mx-auto bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 md:p-8">
        <div className="flex flex-col items-center md:flex-row md:items-start mb-6 md:mb-8">
          <div className="w-32 h-32 md:w-40 md:h-40 rounded-full bg-gray-300 dark:bg-gray-700 flex items-center justify-center text-gray-500 dark:text-gray-400 mb-4 md:mb-0 md:mr-8 relative group">
            {previewUrl ? (
              <img src={previewUrl} alt="Profile preview" className="w-full h-full rounded-full object-cover" />
            ) : avatarSrc ? (
              <img src={avatarSrc} alt={`${user.firstName} ${user.lastName}`} className="w-full h-full rounded-full object-cover" />
            ) : (
              <UserCircle size={64} />
            )}
            <input 
              type="file"
              ref={fileInputRef}
              onChange={handleFileSelect}
              accept="image/*"
              className="hidden"
            />
            <button 
              onClick={() => fileInputRef.current?.click()}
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
                <img src={previewUrl} alt="New avatar preview" className="w-20 h-20 rounded-full object-cover mx-auto md:mx-0 mb-2"/>
                <div className="flex justify-center md:justify-start space-x-2">
                  <button 
                    onClick={handleAvatarUpload}
                    disabled={isLoading}
                    className="px-3 py-1.5 text-xs bg-green-600 hover:bg-green-700 text-white rounded-md flex items-center transition-colors duration-200 disabled:opacity-50"
                  >
                    <Save size={14} className="mr-1" /> {isLoading ? 'Uploading...' : 'Upload Picture'}
                  </button>
                  <button 
                    onClick={() => { setSelectedFile(null); setPreviewUrl(null); }}
                    disabled={isLoading}
                    className="px-3 py-1.5 text-xs bg-gray-200 hover:bg-gray-300 text-gray-700 dark:bg-gray-600 dark:hover:bg-gray-500 dark:text-gray-200 rounded-md flex items-center transition-colors duration-200"
                  >
                    <XCircle size={14} className="mr-1" /> Cancel
                  </button>
                </div>
              </div>
            )}
            {isEditing ? (
              <div className="space-y-4">
                <div>
                  <label htmlFor="firstName" className="block text-sm font-medium text-gray-700 dark:text-gray-300">First Name</label>
                  <input 
                    type="text" 
                    name="firstName" 
                    id="firstName" 
                    value={formData.firstName}
                    onChange={handleInputChange}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm dark:bg-gray-700 dark:text-white"
                  />
                </div>
                <div>
                  <label htmlFor="lastName" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Last Name</label>
                  <input 
                    type="text" 
                    name="lastName" 
                    id="lastName" 
                    value={formData.lastName}
                    onChange={handleInputChange}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm dark:bg-gray-700 dark:text-white"
                  />
                </div>
              </div>
            ) : (
              <>
                <h2 className="text-2xl font-semibold text-gray-800 dark:text-white">{user.name || `${user.firstName} ${user.lastName}`}</h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center">
                  <Mail size={16} className="mr-2" />
                  {user.email}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-500 mt-1">
                  Role: {user.role}
                </p>
              </>
            )}

            <div className="mt-6 flex space-x-3">
              {isEditing ? (
                <>
                  <button 
                    onClick={handleSaveProfile}
                    disabled={isLoading}
                    className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-md flex items-center transition-colors duration-200 disabled:opacity-50"
                  >
                    <Save size={16} className="mr-2" />
                    {isLoading ? 'Saving...' : 'Save Changes'}
                  </button>
                  <button 
                    onClick={handleEditToggle} 
                    disabled={isLoading}
                    className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 dark:bg-gray-600 dark:hover:bg-gray-500 dark:text-gray-200 rounded-md flex items-center transition-colors duration-200"
                  >
                    <XCircle size={16} className="mr-2" />
                    Cancel
                  </button>
                </>
              ) : (
                <button 
                  onClick={handleEditToggle} 
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md flex items-center transition-colors duration-200"
                >
                  <Edit size={16} className="mr-2" />
                  Edit Profile
                </button>
              )}
            </div>
            {error && <p className="mt-2 text-sm text-red-600 dark:text-red-400">{error}</p>}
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
  );
};

export default OwnerProfilePage;
