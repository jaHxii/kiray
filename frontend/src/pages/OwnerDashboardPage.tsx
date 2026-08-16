import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { ListChecks, DollarSign, Settings, Users, PlusCircle, LogOut, LayoutDashboard, MessageSquare } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import apiClient from '../lib/api';
import Modal from '../components/Modal';
import CreateListingPage from './CreateListingPage';
import { Listing } from '../types';
import OwnerListingCard from '../components/listing/OwnerListingCard';
import ConversationList from '../components/dashboard/ConversationList';

// Type definitions for earnings
interface EarningsSummary {
  thisMonthEarnings: number;
  totalLifetimeEarnings: number;
  pendingClearance: number;
}

interface RecentTransaction {
  id: string;
  date: string; 
  description: string;
  amount: number;
  status: string; 
}

// Type definitions for owner bookings
interface RenterInfo {
  id: string;
  name: string | null;
  email: string;
}

interface BookedListingInfo {
  id: string;
  title: string;
  type: string; 
}

interface OwnerBookingType {
  id: string;
  startDate: string; 
  endDate: string;   
  totalPrice: number;
  status: string; 
  createdAt: string; 
  listing: BookedListingInfo;
  user: RenterInfo;
}



const OwnerDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const updatedTimestamp = queryParams.get('updated');
  const [activeTab, setActiveTab] = useState('dashboardHome');
  const [ownerBookings, setOwnerBookings] = useState<OwnerBookingType[]>([]);
  const [isLoadingBookings, setIsLoadingBookings] = useState(false);
  const [bookingsError, setBookingsError] = useState<string | null>(null);
  const [bookingUpdateSuccessMessage, setBookingUpdateSuccessMessage] = useState<string | null>(null);

  const [earningsSummary, setEarningsSummary] = useState<EarningsSummary | null>(null);
  const [recentTransactions, setRecentTransactions] = useState<RecentTransaction[]>([]);
  const [isLoadingEarnings, setIsLoadingEarnings] = useState(false);

  const [myListings, setMyListings] = useState<Listing[]>([]);
  const [isLoadingListings, setIsLoadingListings] = useState(false);
  const [listingsError, setListingsError] = useState<string | null>(null);
  const [earningsError, setEarningsError] = useState<string | null>(null);
  const [isAddListingModalOpen, setIsAddListingModalOpen] = useState(false);

  const getFullImageUrl = (relativeUrl?: string | null) => {
    if (!relativeUrl) return '/default-avatar.png';
    if (relativeUrl.startsWith('http')) {
      return relativeUrl;
    }
    const origin = apiClient.defaults.baseURL ? new URL(apiClient.defaults.baseURL).origin : '';
    return `${origin}${relativeUrl}`;
  };

  const updateBookingStatusOnServer = async (bookingId: string, status: 'CONFIRMED' | 'REJECTED') => {
    try {
      const response = await apiClient.patch<OwnerBookingType>(`/bookings/${bookingId}/status`, { status });
      setOwnerBookings(prevBookings =>
        prevBookings.map(b => (b.id === bookingId ? { ...b, status: response.data.status } : b))
      );
      setBookingUpdateSuccessMessage(`Booking ${status.toLowerCase()} successfully!`);
      setBookingsError(null);
    } catch (error: unknown) {
      console.error(`Failed to ${status.toLowerCase()} booking:`, error);
      let errorMessage = `Failed to ${status.toLowerCase()} booking. Please try again.`;
      if (typeof error === 'object' && error !== null && 'response' in error) {
        const axiosError = error as { response?: { data?: { message?: string } } };
        if (axiosError.response?.data?.message) {
          errorMessage = axiosError.response.data.message;
        }
      }
      setBookingsError(errorMessage);
      setBookingUpdateSuccessMessage(null);
    }
  };

  const handleApproveBooking = async (bookingId: string) => {
    console.log('Approving booking:', bookingId);
    if (window.confirm('Are you sure you want to approve this booking?')) {
      await updateBookingStatusOnServer(bookingId, 'CONFIRMED');
    }
  };

  const handleRejectBooking = async (bookingId: string) => {
    console.log('Rejecting booking:', bookingId);
    if (window.confirm('Are you sure you want to reject this booking?')) {
      await updateBookingStatusOnServer(bookingId, 'REJECTED');
    }
  };

  const fetchOwnerListings = React.useCallback(async () => {
    if (!user?.id) return;
    setIsLoadingListings(true);
    setListingsError(null);
    try {
            const response = await apiClient.get<Listing[]>('/listings', {
        params: { ownerId: user.id },
      });
      setMyListings(response.data);
    } catch (error: unknown) {
      console.error('Failed to fetch owner listings:', error);
      let errorMessage = 'Failed to load your listings.';
      if (typeof error === 'object' && error !== null && 'response' in error) {
        const axiosError = error as { response?: { data?: { message?: string } }, message?: string };
        errorMessage = axiosError.response?.data?.message || axiosError.message || 'Failed to load your listings.';
      } else if (error instanceof Error) {
        errorMessage = error.message;
      }
      setListingsError(errorMessage);
    }
    setIsLoadingListings(false);
  }, [user?.id]);
  useEffect(() => {
    if (user?.id) {
      fetchOwnerListings();
    }
  }, [user?.id, updatedTimestamp, fetchOwnerListings]);

  useEffect(() => {
    if (activeTab === 'bookings') {
      const fetchOwnerBookings = async () => {
        setIsLoadingBookings(true);
        setBookingsError(null);
        try {
          const response = await apiClient.get<OwnerBookingType[]>('/bookings/owner/all-bookings');
          console.log('Owner Bookings API Response:', response.data);
          setOwnerBookings(response.data);
        } catch (error: unknown) {
          console.error('Failed to fetch owner bookings:', error);
          let errorMessage = 'Failed to load bookings.';
          if (typeof error === 'object' && error !== null && 'response' in error) {
            const axiosError = error as { response?: { data?: { message?: string } }, message?: string };
            errorMessage = axiosError.response?.data?.message || axiosError.message || 'Failed to load bookings.';
          } else if (error instanceof Error) {
            errorMessage = error.message;
          }
          console.error('Error fetching owner bookings:', errorMessage, error);
          setBookingsError(errorMessage);
        }
        setIsLoadingBookings(false);
      };
      fetchOwnerBookings();
    }
  }, [activeTab]);

  useEffect(() => {
    if (activeTab === 'earnings') {
      const fetchEarningsData = async () => {
        setIsLoadingEarnings(true);
        setEarningsError(null);
        try {
          const summaryResponse = await apiClient.get('/earnings/summary');
          const transactionsResponse = await apiClient.get<RecentTransaction[]>('/earnings/recent-transactions');

          const summaryData = summaryResponse.data;
          const transformedSummary: EarningsSummary = {
            thisMonthEarnings: summaryData.thisMonthEarnings || 0,
            totalLifetimeEarnings: summaryData.totalLifetimeEarnings || 0,
            pendingClearance: summaryData.pendingClearance || 0,
          };

          const transformedTransactions: RecentTransaction[] = transactionsResponse.data || [];

          setEarningsSummary(transformedSummary);
          setRecentTransactions(transformedTransactions);
        } catch (error: unknown) {
          console.error('Failed to fetch earnings data:', error);
          let errorMessage = 'Failed to load earnings data.';
          if (typeof error === 'object' && error !== null && 'response' in error) {
            const axiosError = error as { response?: { data?: { message?: string } }, message?: string };
            errorMessage = axiosError.response?.data?.message || axiosError.message || 'Failed to load earnings data.';
          } else if (error instanceof Error) {
            errorMessage = error.message;
          }
          setEarningsError(errorMessage);
        }
        setIsLoadingEarnings(false);
      };
      fetchEarningsData();
    }
  }, [activeTab]);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row gap-6">
        <div className="w-full md:w-64 bg-white dark:bg-gray-800 rounded-lg shadow-md p-4">
          <div className="flex flex-col items-center space-y-3 mb-6 p-2">
            <img
              src={getFullImageUrl(user?.avatarUrl)}
              alt={user?.name || 'Owner'}
              className="w-20 h-20 rounded-full object-cover border-4 border-white dark:border-gray-700 shadow-lg"
            />
            <div className="text-center">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">{user?.name || 'Owner'}</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">{user?.email}</p>
            </div>
          </div>
          
          <nav className="space-y-1">
            <button
              className={`w-full flex items-center space-x-3 px-3 py-2 rounded-md transition-colors duration-200 ${
                activeTab === 'dashboardHome'
                  ? 'bg-teal-100 dark:bg-teal-700 text-teal-600 dark:text-teal-200 font-semibold'
                  : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
              onClick={() => setActiveTab('dashboardHome')}
            >
              <LayoutDashboard className="h-5 w-5" />
              <span>Dashboard</span>
            </button>

            <button
              className={`w-full flex items-center space-x-3 px-3 py-2 rounded-md transition-colors duration-200 ${
                activeTab === 'listings'
                  ? 'bg-teal-600 text-white'
                  : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
              onClick={() => setActiveTab('listings')}
            >
              <ListChecks className="h-5 w-5" />
              <span>My Listings</span>
            </button>
            
            <button
              className={`w-full flex items-center space-x-3 px-3 py-2 rounded-md transition-colors duration-200 ${
                activeTab === 'bookings'
                  ? 'bg-teal-600 text-white'
                  : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
              onClick={() => setActiveTab('bookings')}
            >
              <Users className="h-5 w-5" />
              <span>Bookings</span>
            </button>
            
            <button
              className={`w-full flex items-center space-x-3 px-3 py-2 rounded-md transition-colors duration-200 ${
                activeTab === 'messages'
                  ? 'bg-teal-600 text-white'
                  : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
              onClick={() => setActiveTab('messages')}
            >
              <MessageSquare className="h-5 w-5" />
              <span>Messages</span>
            </button>
            
            <button
              className={`w-full flex items-center space-x-3 px-3 py-2 rounded-md transition-colors duration-200 ${
                activeTab === 'earnings'
                  ? 'bg-teal-600 text-white'
                  : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
              onClick={() => setActiveTab('earnings')}
            >
              <DollarSign className="h-5 w-5" />
              <span>Earnings</span>
            </button>
            
            <Link
              to="/dashboard/owner/profile"
              className="w-full flex items-center space-x-3 px-3 py-2 rounded-md transition-colors duration-200 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              <Settings className="h-5 w-5" />
              <span>My Profile</span>
            </Link>
            
            <button
              className="w-full flex items-center space-x-3 px-3 py-2 rounded-md text-red-600 dark:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors duration-200"
              onClick={() => { logout(); navigate('/'); }}
            >
              <LogOut className="h-5 w-5" />
              <span>Logout</span>
            </button>
          </nav>
        </div>
        
        <div className="w-full md:w-3/4 xl:w-2/3 p-4">
          {activeTab === 'dashboardHome' && (
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Welcome, {user?.firstName || 'Owner'}!</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
                  <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-1">Total Listings</h3>
                  <p className="text-3xl font-bold text-teal-600 dark:text-teal-400">{myListings.length}</p>
                </div>
                
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
                  <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-1">Earnings This Month</h3>
                  <p className="text-3xl font-bold text-teal-600 dark:text-teal-400">
                    ${earningsSummary?.thisMonthEarnings?.toFixed(2) || '0.00'}
                  </p>
                </div>

                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
                  <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-1">Upcoming Bookings</h3>
                  <p className="text-3xl font-bold text-teal-600 dark:text-teal-400">
                    {ownerBookings.filter(b => new Date(b.startDate) > new Date() && (b.status === 'CONFIRMED' || b.status === 'PENDING')).length}
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'listings' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">My Listings</h2>
                <button 
                  className="flex items-center space-x-2 bg-teal-600 hover:bg-teal-700 text-white font-semibold px-4 py-2 rounded-md transition-colors duration-200"
                  onClick={() => setIsAddListingModalOpen(true)}
                >
                  <PlusCircle className="h-5 w-5" />
                  <span>Add New Listing</span>
                </button>
              </div>

              {isLoadingListings && (
                <div className="text-center py-10">
                  <p>Loading your listings...</p>
                </div>
              )}
              {listingsError && (
                <div className="text-center py-10 text-red-500">
                  <p>Error: {listingsError}</p>
                </div>
              )}
              {!isLoadingListings && !listingsError && myListings.length === 0 && (
                <div className="text-center py-10">
                  <ListChecks className="w-16 h-16 mx-auto mb-4 text-gray-400 dark:text-gray-500" />
                  <p className="text-xl mb-2">No listings yet</p>
                  <p className="mb-4">You haven't created any listings. Click 'Add New Listing' to get started!</p>
                </div>
              )}
              {!isLoadingListings && !listingsError && myListings.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {myListings.map((listing) => (
                    <OwnerListingCard
                      key={listing.id}
                      id={listing.id}
                      title={listing.title}
                      description={listing.description}
                      price={listing.price}
                      locationId={listing.locationId}
                      status={listing.status}
                      imageUrl={listing.imageUrl}
                      images={listing.images}
                      averageRating={listing.averageRating}
                      reviewCount={listing.reviewCount}
                      bookingCount={listing.bookingCount}
                      messageCount={listing.messageCount}
                      cleaningFee={listing.cleaningFee}
                      serviceFee={listing.serviceFee}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
          
          {activeTab === 'messages' && (
            <ConversationList />
          )}
          
          {activeTab === 'earnings' && (
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Earnings Overview</h2>
              {isLoadingEarnings && <p className="text-gray-600 dark:text-gray-400">Loading earnings data...</p>}
              {earningsError && <p className="text-red-500">Error: {earningsError}</p>}
              {!isLoadingEarnings && !earningsError && earningsSummary && (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                    <div className="bg-gradient-to-r from-teal-500 to-teal-600 text-white p-6 rounded-lg shadow-md">
                      <p className="text-sm font-medium mb-1 opacity-90">This Month</p>
                      <h3 className="text-3xl font-bold">${earningsSummary.thisMonthEarnings.toFixed(2)}</h3>
                      <p className="text-sm mt-2 opacity-90">Earnings for the current month.</p>
                    </div>
                    
                    <div className="bg-gradient-to-r from-indigo-500 to-indigo-600 text-white p-6 rounded-lg shadow-md">
                      <p className="text-sm font-medium mb-1 opacity-90">Total Lifetime Earnings</p>
                      <h3 className="text-3xl font-bold">${earningsSummary.totalLifetimeEarnings.toFixed(2)}</h3>
                      <p className="text-sm mt-2 opacity-90">All-time confirmed earnings.</p>
                    </div>
                    
                    <div className="bg-gradient-to-r from-amber-500 to-amber-600 text-white p-6 rounded-lg shadow-md">
                      <p className="text-sm font-medium mb-1 opacity-90">Pending Clearance</p>
                      <h3 className="text-3xl font-bold">${earningsSummary.pendingClearance.toFixed(2)}</h3>
                      <p className="text-sm mt-2 opacity-90">Future earnings from confirmed bookings.</p>
                    </div>
                  </div>
                  
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Recent Transactions</h3>
                  {recentTransactions.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                        <thead className="bg-gray-50 dark:bg-gray-700">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Date</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Description</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Amount</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Status</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                          {recentTransactions.map((transaction) => (
                            <tr key={transaction.id}>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                                {new Date(transaction.date).toLocaleDateString()}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                                {transaction.description}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                                ${transaction.amount.toFixed(2)}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <span className={`px-2 py-1 text-xs font-medium rounded-full ${ 
                                  transaction.status === 'CONFIRMED' 
                                    ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' 
                                    : transaction.status === 'PENDING' 
                                      ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300' 
                                      : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                                }`}>
                                  {transaction.status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p className="text-gray-600 dark:text-gray-400">No recent transactions found.</p>
                  )}
                </>
              )}
              {!isLoadingEarnings && !earningsError && !earningsSummary && (
                <p className="text-gray-600 dark:text-gray-400">No earnings data available.</p>
              )}
            </div>
          )}
          
          {activeTab === 'bookings' && (
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Bookings Received</h2>

              {bookingsError && (
                <div className="mb-4 p-3 rounded-md bg-red-100 dark:bg-red-900 border border-red-400 dark:border-red-700 text-red-600 dark:text-red-300">
                  {bookingsError}
                </div>
              )}
              {bookingUpdateSuccessMessage && (
                <div className="mb-4 p-3 rounded-md bg-green-100 dark:bg-green-900 border border-green-400 dark:border-green-700 text-green-600 dark:text-green-300">
                  {bookingUpdateSuccessMessage}
                </div>
              )}

              {isLoadingBookings && <p className="text-gray-600 dark:text-gray-400">Loading bookings...</p>}
              {bookingsError && <p className="text-red-500">Error: {bookingsError}</p>}
              {!isLoadingBookings && !bookingsError && ownerBookings.length === 0 && (
                <p className="text-gray-600 dark:text-gray-400">No bookings found for your listings.</p>
              )}
              {!isLoadingBookings && !bookingsError && ownerBookings.length > 0 && (
                <div className="space-y-4">
                  {ownerBookings.map((booking) => (
                    <div key={booking.id} className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-sm p-4">
                      <h3 className="text-lg font-semibold text-teal-600 dark:text-teal-400">{booking.listing.title}</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Booked by: {booking.user.name || 'N/A'} ({booking.user.email})</p>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-2 text-sm">
                        <div>
                          <p className="font-medium text-gray-700 dark:text-gray-300">Dates:</p>
                          <p className="text-gray-600 dark:text-gray-400">{new Date(booking.startDate).toLocaleDateString()} - {new Date(booking.endDate).toLocaleDateString()}</p>
                        </div>
                        <div>
                          <p className="font-medium text-gray-700 dark:text-gray-300">Total Price:</p>
                          <p className="text-gray-600 dark:text-gray-400">${booking.totalPrice.toFixed(2)}</p>
                        </div>
                        <div>
                          <p className="font-medium text-gray-700 dark:text-gray-300">Status:</p>
                          <span className={`px-2 py-1 text-xs font-semibold rounded-full ${booking.status === 'CONFIRMED' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' : booking.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300' : booking.status === 'CANCELLED' ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300' : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'}`}>
                            {booking.status}
                          </span>
                        </div>
                      </div>
                      <p className="text-xs text-gray-400 dark:text-gray-500 mt-3">Booked on: {new Date(booking.createdAt).toLocaleDateString()}</p>
                      {booking.status === 'PENDING' && (
                        <div className="mt-4 flex space-x-2">
                          <button
                            onClick={() => handleApproveBooking(booking.id)}
                            className="px-3 py-1 text-xs font-medium text-white bg-green-600 hover:bg-green-700 rounded-md transition-colors"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => handleRejectBooking(booking.id)}
                            className="px-3 py-1 text-xs font-medium text-white bg-red-600 hover:bg-red-700 rounded-md transition-colors"
                          >
                            Reject
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
          
          {activeTab === 'settings' && (
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Settings</h2>
              <p className="text-gray-600 dark:text-gray-400">Your settings will appear here.</p>
            </div>
          )}
        </div>
      </div>
      {isAddListingModalOpen && (
        <Modal 
          isOpen={isAddListingModalOpen} 
          onClose={() => setIsAddListingModalOpen(false)} 
          title="Create New Listing"
          size="xl"
        >
          <CreateListingPage 
            onListingCreated={() => {
              setIsAddListingModalOpen(false);
              fetchOwnerListings();
            }}
            onCancel={() => setIsAddListingModalOpen(false)} 
          />
        </Modal>
      )}
    </div>
  );
};

export default OwnerDashboardPage;