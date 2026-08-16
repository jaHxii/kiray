import React from 'react';
import { Link } from 'react-router-dom';
import apiClient from '../../lib/api';
import { ImageOff, Eye, XCircle, Star, CheckCircle } from 'lucide-react';
import { BookingStatus, getStatusColor } from '../../bookingUtils';
import PaymentButton from '../PaymentButton';

interface ListingSnapshot {
  id: string;
  title: string;
  imageUrl?: string;
  images?: string[];
}

export interface ActualBooking {
  id: string;
  listing: ListingSnapshot;
  startDate: string;
  endDate: string;
  totalPrice: number;
  status: BookingStatus;
  reviewed?: boolean;
  paymentStatus?: 'PENDING' | 'SUCCESS' | 'FAILED' | 'CANCELLED';
}

interface BookingCardProps {
  booking: ActualBooking;
  onCancel: (bookingId: string) => void;
  onReview: (booking: ActualBooking) => void;
}

const BookingCard: React.FC<BookingCardProps> = ({ booking, onCancel, onReview }) => {
  return (
    <div className="bg-gray-50 dark:bg-gray-700/50 p-4 rounded-lg shadow hover:shadow-lg transition-shadow duration-200">
      <div className="flex flex-col sm:flex-row gap-4">
        {(() => {
          const displayImageUrl = booking.listing.imageUrl || (booking.listing.images && booking.listing.images[0]);
          if (!displayImageUrl) {
            return (
              <div className="w-full sm:w-48 h-32 bg-gray-200 dark:bg-gray-600 rounded-md flex items-center justify-center">
                <ImageOff className="w-12 h-12 text-gray-400 dark:text-gray-500" />
              </div>
            );
          }
          // Handle both absolute and relative URLs for images
          const fullImageUrl = displayImageUrl.startsWith('http')
            ? displayImageUrl
            : `${apiClient.defaults.baseURL?.replace('/api', '')}${displayImageUrl}`;

          return (
            <img
              src={fullImageUrl}
              alt={booking.listing.title}
              className="w-full sm:w-48 h-32 object-cover rounded-md"
            />
          );
        })()}
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-teal-700 dark:text-teal-400 mb-1">{booking.listing.title}</h3>
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
            Dates: {new Date(booking.startDate).toLocaleDateString()} - {new Date(booking.endDate).toLocaleDateString()}
          </p>
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
            Total Price: ${booking.totalPrice.toFixed(2)}
          </p>
          <div className="flex items-center mb-3">
            <span className={`px-3 py-1 text-xs font-semibold rounded-full ${getStatusColor(booking.status)}`}>
              {booking.status}
            </span>
            {booking.paymentStatus && (
              <span className={`ml-2 px-3 py-1 text-xs font-semibold rounded-full ${
                booking.paymentStatus === 'SUCCESS' ? 'bg-green-100 text-green-800' :
                booking.paymentStatus === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                'bg-red-100 text-red-800'
              }`}>
                Payment: {booking.paymentStatus}
              </span>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              to={`/listings/${booking.listing.id}`}
              className="inline-flex items-center justify-center px-3 py-1.5 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
            >
              <Eye className="w-4 h-4 mr-1.5" />
              View Listing
            </Link>
            
            {booking.status === BookingStatus.CONFIRMED && booking.paymentStatus !== 'SUCCESS' && (
              <PaymentButton
                bookingId={booking.id}
                amount={booking.totalPrice}
                listingTitle={booking.listing.title}
              />
            )}
            
            {(booking.status === BookingStatus.PENDING || booking.status === BookingStatus.CONFIRMED) && (
              <button
                onClick={() => onCancel(booking.id)}
                className="inline-flex items-center justify-center px-3 py-1.5 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors"
              >
                <XCircle className="w-4 h-4 mr-1.5" />
                Cancel Booking
              </button>
            )}
            {booking.status === BookingStatus.COMPLETED && !booking.reviewed && (
              <button
                onClick={() => onReview(booking)}
                className="ml-2 px-3 py-1.5 text-xs sm:text-sm bg-yellow-500 hover:bg-yellow-600 text-white rounded-md transition-colors duration-200 flex items-center"
              >
                <Star size={14} className="mr-1.5" /> Leave a Review
              </button>
            )}
            {booking.status === BookingStatus.COMPLETED && booking.reviewed && (
              <div className="ml-2 px-3 py-1.5 text-xs sm:text-sm text-green-600 dark:text-green-400 flex items-center">
                <CheckCircle size={16} className="mr-1.5" /> Review Submitted
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingCard; 