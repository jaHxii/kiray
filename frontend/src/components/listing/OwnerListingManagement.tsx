import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Listing, Message } from '../../types';
import apiClient from '../../lib/api';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css'; // Default styling for react-calendar
import { AxiosError } from 'axios';

interface OwnerListingManagementProps {
  listing: Listing;
  onListingUpdate?: () => Promise<void>; // Callback to refresh listing data from parent
  onDeleteListing: () => Promise<void>;
}

interface BookingSummary {
  id: string;
  guestName: string;
  checkInDate: string;
  checkOutDate: string;
  totalPrice: number;
  status: string; // e.g., 'CONFIRMED', 'PENDING', 'CANCELLED'
}

const OwnerListingManagement: React.FC<OwnerListingManagementProps> = ({ 
  listing,
  onListingUpdate,
  onDeleteListing 
}) => {
  const [bookings, setBookings] = useState<BookingSummary[]>([]);
  const [isLoadingBookings, setIsLoadingBookings] = useState<boolean>(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  // react-calendar's onChange with selectRange typically gives Date | [Date, Date] | null
  const [selectedDates, setSelectedDates] = useState<Date | [Date, Date] | null>(new Date());
  const [blockedDates, setBlockedDates] = useState<Date[]>([]);
  const [isBlockingDates, setIsBlockingDates] = useState<boolean>(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoadingMessages, setIsLoadingMessages] = useState<boolean>(false);
  const [messagesError, setMessagesError] = useState<string | null>(null);

  const [respondingToReviewId, setRespondingToReviewId] = useState<string | null>(null);
  const [responseText, setResponseText] = useState<string>("");
  const [isSubmittingResponse, setIsSubmittingResponse] = useState<boolean>(false);
  const [responseError, setResponseError] = useState<string | null>(null);

  const handleOpenResponseForm = (reviewId: string) => {
    setRespondingToReviewId(reviewId);
    setResponseText("");
    setResponseError(null);
  };

  const handleCancelResponse = () => {
    setRespondingToReviewId(null);
    setResponseText("");
    setResponseError(null);
  };

  const handleSubmitResponse = async (reviewId: string) => {
    if (!responseText.trim()) {
      setResponseError("Response cannot be empty.");
      return;
    }
    setIsSubmittingResponse(true);
    setResponseError(null);
    try {
      await apiClient.post(`/reviews/${reviewId}/respond`, { responseText });
      
      if (onListingUpdate) {
        await onListingUpdate(); 
      }
      
      setRespondingToReviewId(null);
      setResponseText("");
    } catch (error) {
      console.error('Failed to submit response:', error);
      const axiosError = error as AxiosError<{ message?: string }>;
      setResponseError(axiosError.response?.data?.message || 'Failed to submit response. Please try again.');
    } finally {
      setIsSubmittingResponse(false);
    }
  };

  type CalendarValue = Date | null | [Date | null, Date | null];

  const handleCalendarChange = (value: CalendarValue) => {
    if (Array.isArray(value)) {
      const [start, end] = value;
      if (start instanceof Date && end instanceof Date) {
        setSelectedDates([start, end]);
      } else {
        setSelectedDates(null);
      }
    } else {
      setSelectedDates(value);
    }
  };

  const performanceInsights = useMemo(() => {
    const totalInquiries = bookings.length;
    const confirmedBookings = bookings.filter(b => b.status === 'CONFIRMED');
    const confirmedBookingsCount = confirmedBookings.length;
    const totalRevenue = confirmedBookings.reduce((sum, b) => sum + b.totalPrice, 0);
    return {
      totalInquiries,
      confirmedBookingsCount,
      totalRevenue,
    };
  }, [bookings]);

  useEffect(() => {
    const fetchBookings = async () => {
      if (!listing.id) return;
      setIsLoadingBookings(true);
      setBookingError(null);
      try {
        const response = await apiClient.get<{ data: BookingSummary[] }>(`/listings/${listing.id}/bookings/summary`);
        setBookings(response.data.data);
      } catch (error) {
        console.error('Failed to fetch bookings:', error);
        setBookingError('Failed to load booking information.');
      } finally {
        setIsLoadingBookings(false);
      }
    };

    fetchBookings();
    const fetchBlockedDates = async () => {
      if (!listing.id) return;
      try {
        const response = await apiClient.get<{ data: { date: string }[] }>(`/listings/${listing.id}/blocked-dates`);
        setBlockedDates(response.data.data.map(bd => new Date(bd.date)));
      } catch (error) {
        console.error('Failed to fetch blocked dates:', error);
      }
    };

    fetchBookings();
    fetchBlockedDates();

    const fetchMessagesForListing = async () => {
      if (!listing.id) return;
      setIsLoadingMessages(true);
      setMessagesError(null);
      try {
        const response = await apiClient.get<{ data: Message[] }>(`/listings/${listing.id}/messages`); 
        setMessages(response.data.data);
      } catch (error) {
        console.error('Failed to fetch messages:', error);
        setMessagesError('Failed to load messages.');
      } finally {
        setIsLoadingMessages(false);
      }
    };
    fetchMessagesForListing();
  }, [listing.id]);

  const handleBlockDates = async () => {
    setIsBlockingDates(true);
    if (!selectedDates) {
      alert('Please select a date or date range to block.');
      return;
    }
    let datesToSubmit: string[];
    if (Array.isArray(selectedDates)) {
      const [start, end] = selectedDates;
      datesToSubmit = [start.toISOString().split('T')[0], end.toISOString().split('T')[0]];
    } else if (selectedDates instanceof Date) {
      datesToSubmit = [selectedDates.toISOString().split('T')[0]];
    } else {
      alert('Invalid date selection.');
      return;
    }

    try {
      const response = await apiClient.post(`/listings/${listing.id}/block-dates`, { dates: datesToSubmit });
      alert(response.data.message || 'Dates blocked successfully!');
      const updatedBlockedDates = await apiClient.get<{ data: { date: string }[] }>(`/listings/${listing.id}/blocked-dates`);
      setBlockedDates(updatedBlockedDates.data.data.map(bd => new Date(bd.date)));
    } catch (error) {
      console.error('Failed to block dates:', error);
      const axiosError = error as AxiosError<{ message?: string }>;
      alert(`Failed to block dates: ${axiosError.response?.data?.message || axiosError.message}`);
    } finally {
      setIsBlockingDates(false);
    }
  };

  const tileClassName = ({ date, view }: { date: Date; view: string }) => {
    if (view === 'month') {
      const isBooked = bookings.some(booking => {
        const startDate = new Date(booking.checkInDate);
        const endDate = new Date(booking.checkOutDate);
        const currentDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
        const bookingStartDate = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate());
        const bookingEndDate = new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate());
        return currentDate >= bookingStartDate && currentDate <= bookingEndDate;
      });
      if (isBooked) {
        return 'bg-blue-200 dark:bg-blue-800 rounded';
      }

      const isBlocked = blockedDates.some(blockedDate => 
        date.getFullYear() === blockedDate.getFullYear() &&
        date.getMonth() === blockedDate.getMonth() &&
        date.getDate() === blockedDate.getDate()
      );
      if (isBlocked) {
        return 'bg-red-300 dark:bg-red-700 line-through rounded';
      }
    }
    return null;
  };

  const handleToggleStatus = async () => {
    const newStatus = listing.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    try {
      await apiClient.patch(`/listings/${listing.id}`, { status: newStatus });

      if (onListingUpdate) {
        await onListingUpdate();
      }
    } catch (error) {
      console.error('Failed to update listing status:', error);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this listing? This action cannot be undone.')) {
      try {
        await onDeleteListing();
      } catch (error) {
        console.error('Failed to delete listing:', error);
      }
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 border border-gray-200 dark:border-gray-700 space-y-6">
      <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Manage Your Listing</h2>
      
      <div className="flex justify-between items-center">
        <span className="text-gray-700 dark:text-gray-300">Listing Status: 
          <span className={`font-semibold ${listing.status === 'ACTIVE' ? 'text-green-500' : 'text-red-500'}`}>
            {listing.status}
          </span>
        </span>
        <button
          onClick={handleToggleStatus}
          className={`px-4 py-2 rounded-md font-medium text-white transition-colors duration-200 
            ${listing.status === 'ACTIVE' 
              ? 'bg-yellow-500 hover:bg-yellow-600'
              : 'bg-green-500 hover:bg-green-600'}`}
        >
          {listing.status === 'ACTIVE' ? 'Deactivate Listing' : 'Activate Listing'}
        </button>
      </div>

      <div>
        <button
          onClick={handleDelete}
          className="w-full px-4 py-2 rounded-md font-medium text-white bg-red-600 hover:bg-red-700 transition-colors duration-200"
        >
          Delete Listing
        </button>
      </div>

      <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Booking Overview</h3>
        {isLoadingBookings && <p className="text-sm text-gray-500 dark:text-gray-400">Loading bookings...</p>}
        {bookingError && <p className="text-sm text-red-500 dark:text-red-400">Error: {bookingError}</p>}
        {!isLoadingBookings && !bookingError && bookings.length === 0 && (
          <p className="text-sm text-gray-500 dark:text-gray-400">No upcoming bookings found.</p>
        )}
        {!isLoadingBookings && !bookingError && bookings.length > 0 && (
          <div className="space-y-3">
            {bookings.map(booking => (
              <div key={booking.id} className="p-3 bg-gray-50 dark:bg-gray-700 rounded-md border border-gray-200 dark:border-gray-600">
                <p className="font-medium text-gray-800 dark:text-gray-100">Guest: {booking.guestName}</p>
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  Dates: {new Date(booking.checkInDate).toLocaleDateString()} - {new Date(booking.checkOutDate).toLocaleDateString()}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-300">Status: 
                  <span className={`font-semibold ${booking.status === 'CONFIRMED' ? 'text-green-600 dark:text-green-400' : 'text-yellow-600 dark:text-yellow-400'}`}>
                    {booking.status}
                  </span>
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-300">Total: ${booking.totalPrice.toFixed(2)}</p>
              </div>
            ))}
          </div>
        )}
        <div className="mt-6">
          <h4 className="text-md font-semibold text-gray-800 dark:text-gray-100 mb-2">Calendar & Availability</h4>
          <div className="p-2 border rounded-md bg-gray-50 dark:bg-gray-800 shadow">
            <Calendar
              onChange={handleCalendarChange}
              value={selectedDates}
              selectRange={true}
              tileClassName={tileClassName}
              className="w-full border-none text-sm"
            />
          </div>
          <button 
            onClick={handleBlockDates}
            className="mt-3 w-full bg-red-500 hover:bg-red-600 text-white font-semibold py-2 px-4 rounded-md transition duration-150 ease-in-out disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={isBlockingDates}
          >
            {isBlockingDates ? 'Blocking...' : 'Block Selected Dates'}
          </button>
        </div>
      </div>

      <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Performance Insights</h3>
        {isLoadingBookings ? (
          <p className="text-sm text-gray-500 dark:text-gray-400">Loading insights...</p>
        ) : bookingError ? (
          <p className="text-sm text-red-500 dark:text-red-400">Could not load insights: {bookingError}</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
            <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg shadow">
              <p className="font-medium text-gray-600 dark:text-gray-300">Total Inquiries</p>
              <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{performanceInsights.totalInquiries}</p>
            </div>
            <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg shadow">
              <p className="font-medium text-gray-600 dark:text-gray-300">Confirmed Bookings</p>
              <p className="text-2xl font-bold text-green-600 dark:text-green-400">{performanceInsights.confirmedBookingsCount}</p>
            </div>
            <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg shadow">
              <p className="font-medium text-gray-600 dark:text-gray-300">Total Revenue</p>
              <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">${performanceInsights.totalRevenue.toFixed(2)}</p>
            </div>

          </div>
        )}
      </div>

      <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Messages & Inquiries</h3>
        {isLoadingMessages ? (
          <p className="text-sm text-gray-500 dark:text-gray-400 p-4">Loading messages...</p>
        ) : messagesError ? (
          <p className="text-sm text-red-500 dark:text-red-400 p-4">{messagesError}</p>
        ) : messages.length > 0 ? (
          <div className="space-y-3 p-1">
            {messages.slice(0, 5).map((message) => (
              <div key={message.id} className={`p-3 rounded-lg shadow ${message.read ? 'bg-gray-50 dark:bg-gray-700' : 'bg-blue-50 dark:bg-blue-900/30 border border-blue-300 dark:border-blue-700'}`}>
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center">
                    {message.senderAvatar && <img src={message.senderAvatar} alt={message.senderName} className="w-8 h-8 rounded-full mr-2" />}
                    <p className="font-medium text-gray-800 dark:text-gray-100 text-sm">{message.senderName || 'Unknown Sender'}</p>
                  </div>
                  <p className="text-xs text-gray-400 dark:text-gray-500">{new Date(message.timestamp).toLocaleDateString()}</p>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-300 truncate ...">{message.content}</p>
                {message.conversationId ? (
                  <Link 
                    to={`/dashboard/messages/${message.conversationId}`}
                    className="mt-2 inline-block text-sm text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 font-medium"
                  >
                    View & Reply
                  </Link>
                ) : (
                  <span className="mt-2 inline-block text-sm text-gray-400 dark:text-gray-500">No conversation link</span>
                )}
              </div>
            ))}
            {messages.length > 5 && (
                <Link 
                    to={`/dashboard/messages?listingId=${listing.id}`}
                    className="mt-2 block text-center text-sm text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 font-medium p-2"
                >
                    View All Messages ({messages.length})
                </Link>
            )}
          </div>
        ) : (
          <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg shadow">
            <p className="text-sm text-gray-500 dark:text-gray-400">No messages or inquiries for this listing yet.</p>
          </div>
        )}
      </div>

      <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
        {(listing.reviewsList && listing.reviewsList.length > 0) ? (
          <div className="space-y-4">
            {listing.reviewsList.map((review, index) => (
              <div key={index} className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg shadow">
                <div className="flex items-center mb-2">
                  {review.userAvatar && <img src={review.userAvatar} alt={review.userName} className="w-10 h-10 rounded-full mr-3" />}
                  <div>
                    <p className="font-semibold text-gray-800 dark:text-gray-100">{review.userName}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{new Date(review.date).toLocaleDateString()}</p>
                  </div>
                  <div className="ml-auto flex items-center">
                    {[...Array(5)].map((_, i) => (
                      <svg key={i} className={`w-4 h-4 ${i < review.rating ? 'text-yellow-400' : 'text-gray-300 dark:text-gray-600'}`} fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.97a1 1 0 00.95.69h4.18c.969 0 1.371 1.24.588 1.81l-3.38 2.454a1 1 0 00-.364 1.118l1.287 3.97c.3.921-.755 1.688-1.54 1.118l-3.38-2.454a1 1 0 00-1.175 0l-3.38 2.454c-.784.57-1.838-.197-1.539-1.118l1.287-3.97a1 1 0 00-.364-1.118L2.04 9.397c-.783-.57-.38-1.81.588-1.81h4.18a1 1 0 00.95-.69l1.286-3.97z" />
                      </svg>
                    ))}
                  </div>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">{review.comment}</p>

                {review.ownerResponse && (
                  <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-600">
                    <p className="text-xs font-semibold text-gray-700 dark:text-gray-300">Your Response ({new Date(review.ownerResponseDate!).toLocaleDateString()}):</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 whitespace-pre-line">{review.ownerResponse}</p>
                  </div>
                )}

                {respondingToReviewId === review.id ? (
                  <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-600">
                    <textarea 
                      value={responseText}
                      onChange={(e) => setResponseText(e.target.value)}
                      placeholder={`Responding to ${review.userName}...`}
                      className="w-full p-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:ring-blue-500 focus:border-blue-500 text-sm"
                      rows={3}
                    />
                    {responseError && <p className="text-xs text-red-500 mt-1">{responseError}</p>}
                    <div className="mt-2 flex items-center space-x-2">
                      <button
                        onClick={() => handleSubmitResponse(review.id)}
                        disabled={isSubmittingResponse}
                        className="px-3 py-1 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
                      >
                        {isSubmittingResponse ? 'Submitting...' : 'Submit Response'}
                      </button>
                      <button
                        onClick={handleCancelResponse}
                        className="px-3 py-1 text-sm bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-200 dark:hover:bg-gray-500"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : !review.ownerResponse && (
                  <button 
                    onClick={() => handleOpenResponseForm(review.id)}
                    className="mt-3 text-sm text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 font-medium"
                  >
                    Respond to Review
                  </button>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg shadow">
            <p className="text-sm text-gray-500 dark:text-gray-400">No reviews yet for this listing.</p>
          </div>
        )}
      </div>

    </div>
  );
};

export default OwnerListingManagement;
