import React, { useState, useEffect, useMemo } from 'react';
import debounce from 'lodash.debounce';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { MapPin, Star, Calendar, DollarSign, MessageCircle, Share2 } from 'lucide-react';
import Gallery from '../components/listing/Gallery';
import OwnerListingManagement from '../components/listing/OwnerListingManagement';
import { Listing as FrontendListingType } from '../types';
import { useAuth } from '../contexts/AuthContext';
import apiClient from '../lib/api';
import { User } from '../types';
import Modal from '../components/Modal';
import CreateListingPage from './CreateListingPage';

// Define types that match the backend API response for a single listing
interface ApiReview {
  id: string;
  rating: number;
  comment?: string;
  createdAt: string;
  user: {
    id: string;
    name: string | null;
    avatarUrl?: string;
  };
}

interface ApiOwner {
  id: string;
  name: string | null;
  email: string;
  role: User['role'];
  createdAt: string;
  avatarUrl?: string;
}

interface ApiListingDetail {
  id: string;
  title: string;
  description: string;
  price: number;
  locationId: string;
  type: string; // Backend sends 'type' (e.g., PRODUCT, SPACE)
  ownerId: string;
  owner: ApiOwner;
  reviews: ApiReview[];
  averageRating?: number; // Pre-calculated by backend
  reviewCount?: number;   // Pre-calculated by backend
  imageUrl?: string; // Single image URL from backend (primary/cover)
  images?: string[]; // Array of image URLs from backend
  features?: string[]; // Array of feature strings from backend
  buildingId?: string;
  roomId?: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  cleaningFee?: number;
  serviceFee?: number;
}

const ListingDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [listing, setListing] = useState<FrontendListingType | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedDates, setSelectedDates] = useState({
    startDate: '',
    endDate: '',
  });
  const [totalPrice, setTotalPrice] = useState<number | null>(null);
  const [numberOfDays, setNumberOfDays] = useState<number | null>(null);
  const [isBooking, setIsBooking] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [bookingSuccessMessage, setBookingSuccessMessage] = useState<string | null>(null);
  const [debouncedDates, setDebouncedDates] = useState({ startDate: '', endDate: '' });
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const getFullImageUrl = (relativeUrl?: string | null) => {
    if (!relativeUrl) return '/default-avatar.png';
    if (relativeUrl.startsWith('http')) {
      return relativeUrl;
    }
    const origin = apiClient.defaults.baseURL ? new URL(apiClient.defaults.baseURL).origin : '';
    return `${origin}${relativeUrl}`;
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A';
    try {
      return new Date(dateString).toLocaleDateString(undefined, {
        year: 'numeric', month: 'long'
      });
    } catch {
      return 'Invalid Date';
    }
  };

  const fetchListingDetails = React.useCallback(async () => {
    if (!id) return;
    setIsLoading(true);
    try {
      const response = await apiClient.get<ApiListingDetail>(`/listings/${id}`);
      const fetchedData = response.data;
      console.log('Fetched owner avatarUrl from API:', fetchedData.owner?.avatarUrl);

      if (fetchedData) {
        const mappedListing: FrontendListingType = {
          id: fetchedData.id,
          title: fetchedData.title,
          description: fetchedData.description,
          price: fetchedData.price,
          cleaningFee: fetchedData.cleaningFee,
          serviceFee: fetchedData.serviceFee,
          location: fetchedData.locationId, 
          locationId: fetchedData.locationId,
          category: fetchedData.type, 
          averageRating: fetchedData.averageRating,
          reviewCount: fetchedData.reviewCount,
          images: fetchedData.images && fetchedData.images.length > 0 
                    ? fetchedData.images.map(img => `${new URL(apiClient.defaults.baseURL!).origin}${img.startsWith('/') ? img : '/' + img}`) 
                    : (fetchedData.imageUrl ? [`${new URL(apiClient.defaults.baseURL!).origin}${fetchedData.imageUrl.startsWith('/') ? fetchedData.imageUrl : '/' + fetchedData.imageUrl}`] : ['/placeholder-image.jpg']),
          imageUrl: (fetchedData.images && fetchedData.images.length > 0) 
                      ? `${new URL(apiClient.defaults.baseURL!).origin}${fetchedData.images[0].startsWith('/') ? fetchedData.images[0] : '/' + fetchedData.images[0]}` 
                      : (fetchedData.imageUrl ? `${new URL(apiClient.defaults.baseURL!).origin}${fetchedData.imageUrl.startsWith('/') ? fetchedData.imageUrl : '/' + fetchedData.imageUrl}` : '/placeholder-image.jpg'),
          features: fetchedData.features || [],
          ownerId: fetchedData.ownerId,
          owner: {
            id: fetchedData.owner.id,
            name: fetchedData.owner.name || 'Unknown Owner',
            avatarUrl: fetchedData.owner.avatarUrl,
            createdAt: fetchedData.owner.createdAt, // Store the raw date string
          },
          status: fetchedData.status || 'UNKNOWN',
          displayCategory: fetchedData.type,
          reviewsList: fetchedData.reviews?.map(review => ({
            id: review.id,
            userName: review.user.name || 'Anonymous',
            userAvatar: review.user.avatarUrl || '/default-avatar.png',
            date: review.createdAt ? new Date(review.createdAt).toLocaleDateString() : 'N/A',
            rating: review.rating,
            comment: review.comment || '',
          })) || [],
          buildingId: fetchedData.buildingId,
          roomId: fetchedData.roomId,
        };
        console.log('Mapped ownerAvatar for listing object:', mappedListing.owner.avatarUrl);
        console.log('Mapped owner.avatarUrl for listing object:', mappedListing.owner?.avatarUrl);
        setListing(mappedListing);
      } else {
        setListing(null);
      }
    } catch (error) {
      console.error('Error fetching listing:', error);
      setListing(null);
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  const handleDeleteListing = async () => {
    if (!listing) return;
    console.log('Attempting to delete listing:', listing.id);
    // Confirmation is handled in OwnerListingManagement.tsx before this is called
    try {
      await apiClient.delete(`/listings/${listing.id}`);
      alert('Listing deleted successfully!');
      navigate('/dashboard/owner');
    } catch (error) {
      console.error('Failed to delete listing:', error);
      alert('Failed to delete listing. Please try again.');
    }
  };

  const today = new Date().toISOString().split('T')[0];
  const isOwner = isAuthenticated && user && listing && user.id === listing.ownerId;

  const CLEANING_FEE = listing?.cleaningFee || 0;
  const SERVICE_FEE = listing?.serviceFee || 0;

  useEffect(() => {
    if (id) {
      fetchListingDetails();
    }
  }, [id, fetchListingDetails]);  

  const debouncedSetDatesForCalculation = useMemo(
    () =>
      debounce((dates: { startDate: string; endDate: string }) => {
        setDebouncedDates(dates);
      }, 300),
    []
  );

  useEffect(() => {
    if (selectedDates.startDate && selectedDates.endDate) {
      debouncedSetDatesForCalculation(selectedDates);
    }
    return () => {
      debouncedSetDatesForCalculation.cancel();
    };
  }, [selectedDates, debouncedSetDatesForCalculation]);

  useEffect(() => {
    if (listing && debouncedDates.startDate && debouncedDates.endDate) {
      const start = new Date(debouncedDates.startDate);
      const end = new Date(debouncedDates.endDate);
      if (end > start) {
        const diffTime = Math.abs(end.getTime() - start.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        setNumberOfDays(diffDays);
        setTotalPrice(listing.price * diffDays); 
        setBookingError(null); 
      } else {
        setNumberOfDays(null);
        setTotalPrice(null);
      }
    } else {
      setNumberOfDays(null);
      setTotalPrice(null);
    }
  }, [debouncedDates, listing]);

  const handleBookNow = async () => {
    if (!isAuthenticated || !user) {
      alert('Please log in to book a listing.');
      navigate('/login');
      return;
    }
    if (!listing || !selectedDates.startDate || !selectedDates.endDate || totalPrice === null || totalPrice <= 0) {
      setBookingError('Please select valid check-in and check-out dates.');
      return;
    }
    if (isOwner) {
      setBookingError('Owners cannot book their own listings.');
      return;
    }

    setIsBooking(true);
    setBookingError(null);

    const payload = {
      listingId: listing.id,
      startDate: new Date(selectedDates.startDate).toISOString(),
      endDate: new Date(selectedDates.endDate).toISOString(),
      totalPrice: totalPrice + CLEANING_FEE + SERVICE_FEE, // Include cleaning and service fees in total
    };

    try {
      await apiClient.post('/bookings', payload);
      setBookingSuccessMessage('Booking successful! The owner has been notified and your request is pending approval.');
      setBookingError(null);
    } catch (error: unknown) {
      console.error('Booking failed:', error);
      let errorMessage = 'Failed to send booking request. Please try again.';
      if (typeof error === 'object' && error !== null && 'response' in error) {
        const axiosError = error as { response?: { data?: { message?: string } } };
        if (axiosError.response?.data?.message) {
          errorMessage = axiosError.response.data.message;
        }
      }
      setBookingError(errorMessage);
      setBookingSuccessMessage(null);
    } finally {
      setIsBooking(false);
    }
  };

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setSelectedDates({
      ...selectedDates,
      [name]: value,
    });
  };

  // After successful edit, close modal and refresh details
  const handleEditSuccess = () => {
    setIsEditModalOpen(false);
    fetchListingDetails();
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-12 flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600"></div>
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="container mx-auto px-4 py-12 text-center">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-200 mb-4">Listing Not Found</h1>
        <p className="text-gray-600 dark:text-gray-400 mb-6">
          The listing you're looking for doesn't exist or has been removed.
        </p>
        <Link
          to="/"
          className="px-6 py-2 bg-teal-600 hover:bg-teal-700 text-white font-medium rounded-md transition-colors duration-200"
        >
          Back to Home
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-4">
        <button
          onClick={() => navigate(-1)}
          className="text-teal-600 hover:text-teal-700 dark:text-teal-500 dark:hover:text-teal-400"
        >
          &larr; Back to listings
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">{listing.title}</h1>
          
          <div className="mb-4">
            <span className="text-lg font-semibold text-gray-900 dark:text-white">
              Price of listing:
              <span className="text-teal-600 dark:text-teal-400 font-bold ml-2">
                ${(
                  listing.price + (listing.cleaningFee || 0) + (listing.serviceFee || 0)
                ).toFixed(2)}
              </span>
              <span className="text-base text-gray-600 dark:text-gray-400 ml-2">
                (Cleaning fee: ${listing.cleaningFee?.toFixed(2) || '0.00'}, Service fee: ${listing.serviceFee?.toFixed(2) || '0.00'})
              </span>
            </span>
          </div>
          
          <div className="flex flex-wrap items-center gap-4 mb-6">
            <div className="flex items-center text-gray-600 dark:text-gray-400">
              <MapPin className="h-5 w-5 mr-1" />
              <span>{listing.location}</span>
            </div>
            {listing.buildingId && (
              <div className="flex items-center text-gray-600 dark:text-gray-400">
                <span className="font-semibold mr-1">Building ID:</span> {listing.buildingId}
              </div>
            )}
            {listing.roomId && (
              <div className="flex items-center text-gray-600 dark:text-gray-400">
                <span className="font-semibold mr-1">Room ID:</span> {listing.roomId}
              </div>
            )}
            {listing.reviewCount && listing.reviewCount > 0 ? (
              <div className="flex items-center text-amber-500">
                <Star className="h-5 w-5 fill-current mr-1" />
                <span className="font-medium">
                  {listing.averageRating !== undefined ? listing.averageRating.toFixed(1) : 'N/A'}
                </span>
                <span className="text-gray-600 dark:text-gray-400 ml-1">
                  ({listing.reviewCount} {listing.reviewCount === 1 ? 'review' : 'reviews'})
                </span>
              </div>
            ) : (
              <div className="flex items-center text-gray-600 dark:text-gray-400">
                <Star className="h-5 w-5 mr-1" /> 
                <span>No reviews yet</span>
              </div>
            )}
            <div className="px-2 py-1 text-xs font-medium text-white bg-teal-600 rounded-full">
              {listing.category}
            </div>
          </div>
          
          <Gallery images={listing.images} title={listing.title} />
          
          <div className="mt-8">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">About this rental</h2>
            <p className="text-gray-700 dark:text-gray-300 whitespace-pre-line">
              {listing.description}
            </p>
          </div>
          
          <div className="mt-8">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Features</h2>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {listing.features.map((feature, index) => (
                <li key={index} className="flex items-center">
                  <div className="h-2 w-2 rounded-full bg-teal-600 mr-2"></div>
                  <span className="text-gray-700 dark:text-gray-300">{feature}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-8 pt-8 border-t border-gray-200 dark:border-gray-700">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Hosted by {listing.owner?.name || 'Owner'}</h2>
            <div className="flex items-center">
              <img 
                src={getFullImageUrl(listing.owner?.avatarUrl)} 
                alt={listing.owner?.name || 'Owner'} 
                className="w-16 h-16 rounded-full object-cover mr-4 border-2 border-gray-300 dark:border-gray-600"
              />
              <div>
                <p className="text-lg font-medium text-gray-800 dark:text-gray-200">{listing.owner?.name || 'Owner Name N/A'}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Owner since {formatDate(listing.owner.createdAt)}</p>
              </div>
            </div>
          </div>
          
          <div className="mt-8">
            <div className="space-y-4">
              {listing.reviewsList.map((review, index) => (
                <div key={index} className="border-b border-gray-200 dark:border-gray-700 pb-4 last:border-0">
                  <div className="flex items-center mb-2">
                    <div className="w-10 h-10 rounded-full bg-gray-300 dark:bg-gray-600 overflow-hidden mr-3">
                      <img src={getFullImageUrl(review.userAvatar)} alt={review.userName} className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">{review.userName}</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">{review.date}</p>
                    </div>
                    <div className="ml-auto flex items-center text-amber-500">
                      <Star className="h-4 w-4 fill-current" />
                      <span className="ml-1 text-sm font-medium">{review.rating.toFixed(1)}</span>
                    </div>
                  </div>
                  <p className="text-gray-700 dark:text-gray-300">{review.comment}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
        
        <div className="lg:col-span-1">
          {isOwner && listing ? (
            <OwnerListingManagement 
              listing={listing} 
              onListingUpdate={fetchListingDetails}
              onDeleteListing={handleDeleteListing}
            />
          ) : listing ? (
            <div className="sticky top-24 bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 border border-gray-200 dark:border-gray-700">
              <div className="flex items-baseline justify-between mb-4">
                <div className="text-2xl font-bold text-teal-600 dark:text-teal-500">
                  {listing && totalPrice !== null && numberOfDays !== null && numberOfDays > 0
                    ? `$${totalPrice.toFixed(2)}`
                    : listing
                    ? `$${listing.price}`
                    : ''}
                  {listing && (totalPrice === null || numberOfDays === null || numberOfDays === 0) && (
                    <span className="text-sm font-normal text-gray-600 dark:text-gray-400">/day</span>
                  )}
                </div>
                {listing && listing.reviewCount && listing.reviewCount > 0 && (
                  <div className="flex items-center text-amber-500 text-sm">
                    <Star className="h-4 w-4 fill-current mr-1" />
                    <span className="font-medium">
                      {listing.averageRating !== undefined ? listing.averageRating.toFixed(1) : 'N/A'}
                    </span>
                    <span className="text-gray-500 dark:text-gray-400 ml-1">
                      ({listing.reviewCount})
                    </span>
                  </div>
                )}
              </div>

              {listing && totalPrice !== null && numberOfDays !== null && numberOfDays > 0 && (
                <div className="text-sm text-gray-700 dark:text-gray-400 mb-4 -mt-3">
                  For {numberOfDays} day{numberOfDays !== 1 ? 's' : ''}
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <label htmlFor="startDate" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Check In
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Calendar className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      id="startDate"
                      name="startDate"
                      type="date"
                      value={selectedDates.startDate}
                      onChange={handleDateChange}
                      min={today}
                      disabled={!!isOwner}
                      className="pl-10 w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 dark:bg-gray-700 dark:text-white disabled:opacity-50 disabled:cursor-not-allowed"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="endDate" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Check Out
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Calendar className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      id="endDate"
                      name="endDate"
                      type="date"
                      value={selectedDates.endDate}
                      onChange={handleDateChange}
                      min={selectedDates.startDate || today}
                      disabled={!!isOwner}
                      className="pl-10 w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 dark:bg-gray-700 dark:text-white disabled:opacity-50 disabled:cursor-not-allowed"
                    />
                  </div>
                </div>

                {bookingError && (
                  <div className="mt-2 text-sm text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900 border border-red-400 dark:border-red-700 p-3 rounded-md">
                    {bookingError}
                  </div>
                )}
                {bookingSuccessMessage && (
                  <div className="mt-2 text-sm text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900 border border-green-400 dark:border-green-700 p-3 rounded-md">
                    {bookingSuccessMessage}
                  </div>
                )}

                <button
                  onClick={handleBookNow}
                  disabled={isBooking || !isAuthenticated || isOwner || !selectedDates.startDate || !selectedDates.endDate || totalPrice === null || totalPrice <= 0}
                  title={
                    !isAuthenticated ? "Please log in to book" :
                    isOwner ? "Owners cannot book their own listings" :
                    (!selectedDates.startDate || !selectedDates.endDate || totalPrice === null || totalPrice <= 0) ? "Please select valid dates" :
                    isBooking ? "Processing..." :
                    "Proceed to booking"
                  }
                  className="w-full py-3 mt-4 bg-teal-600 hover:bg-teal-700 text-white font-medium rounded-md transition-colors duration-200 flex items-center justify-center disabled:opacity-60 disabled:cursor-not-allowed disabled:bg-gray-400 dark:disabled:bg-gray-500"
                >
                  {isBooking ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                      Booking...
                    </>
                  ) : (
                    <>
                      <DollarSign className="h-5 w-5 mr-2" />
                      Book Now
                    </>
                  )}
                </button>
              </div>

              <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Price Details</h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-700 dark:text-gray-300">
                      {listing && numberOfDays && numberOfDays > 0
                        ? `$${listing.price.toFixed(2)} x ${numberOfDays} day${numberOfDays !== 1 ? 's' : ''}`
                        : listing
                        ? `$${listing.price.toFixed(2)} / day`
                        : 'Rental cost'}
                    </span>
                    <span className="text-gray-900 dark:text-white">
                      ${listing && (totalPrice !== null ? totalPrice.toFixed(2) : listing.price.toFixed(2))}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-700 dark:text-gray-300">Cleaning fee</span>
                    <span className="text-gray-900 dark:text-white">${CLEANING_FEE.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-700 dark:text-gray-300">Service fee</span>
                    <span className="text-gray-900 dark:text-white">${SERVICE_FEE.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between font-bold pt-2 border-t border-gray-200 dark:border-gray-700">
                    <span className="text-gray-900 dark:text-white">Total</span>
                    <span className="text-gray-900 dark:text-white">
                      ${
                        listing &&
                        ((totalPrice !== null ? totalPrice : listing.price) + CLEANING_FEE + SERVICE_FEE).toFixed(2)
                      }
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                <div className="flex items-center mb-4">
                  <div className="w-12 h-12 rounded-full bg-gray-300 dark:bg-gray-600 overflow-hidden mr-4">
                    <img src={getFullImageUrl(listing.owner?.avatarUrl)} alt={listing.owner?.name || 'Owner'} className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                      {listing.owner?.name || 'Owner Name N/A'}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Owner since {formatDate(listing.owner.createdAt)}</p>
                  </div>
                </div>
                <div className="space-y-2 mt-4">
                  {isAuthenticated && !isOwner && (
                    <Link
                      to={`/messages/${listing.owner.id}?listingId=${listing.id}`}
                      className="inline-flex items-center justify-center w-full px-6 py-3 mt-4 text-base font-medium text-white bg-gray-700 border border-transparent rounded-md shadow-sm hover:bg-gray-800"
                    >
                      <MessageCircle className="w-5 h-5 mr-2" />
                      Message Owner
                    </Link>
                  )}
                  <button 
                    onClick={() => alert('Share: To be implemented')}
                    className="w-full py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 dark:bg-gray-600 dark:hover:bg-gray-500 dark:text-gray-200 font-medium rounded-md transition-colors duration-200 flex items-center justify-center"
                  >
                    <Share2 className="h-5 w-5 mr-2" />
                    Share
                  </button>
                </div>
              </div>
            </div>
          ) : null}
          {isOwner && (
            <div className="flex justify-end mb-4">
              <button
                className="bg-teal-600 hover:bg-teal-700 text-white font-semibold px-4 py-2 rounded-md transition-colors duration-200"
                onClick={() => setIsEditModalOpen(true)}
              >
                Edit Listing
              </button>
            </div>
          )}
        </div>
      </div>
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Edit Listing"
        size="xl"
      >
        <CreateListingPage
          onListingCreated={handleEditSuccess}
          onCancel={() => setIsEditModalOpen(false)}
        />
      </Modal>
    </div>
  );
};

export default ListingDetailsPage;