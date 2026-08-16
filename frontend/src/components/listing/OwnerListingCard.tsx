import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Star, Calendar, MessageSquare } from 'lucide-react';
import apiClient from '../../lib/api';

interface OwnerListingCardProps {
  id: string;
  title: string;
  description: string;
  price: number;
  locationId: string;
  status: string;
  imageUrl?: string;
  images?: string[];
  averageRating?: number;
  reviewCount?: number;
  bookingCount?: number;
  messageCount?: number;
  cleaningFee?: number;
  serviceFee?: number;
}

const OwnerListingCard: React.FC<OwnerListingCardProps> = ({
  id,
  title,
  description,
  price,
  locationId,
  status,
  imageUrl,
  images,
  averageRating,
  reviewCount,
  bookingCount,
  messageCount,
  cleaningFee,
  serviceFee,
}) => {
  const getFullImageUrl = (url: string | null | undefined): string => {
    if (!url) return '';
    if (url.startsWith('http')) return url;

    const baseUrlString = apiClient.defaults.baseURL;
    if (typeof baseUrlString === 'string' && baseUrlString.trim() !== '') {
      if (url.startsWith('/')) {
        try {
          const origin = new URL(baseUrlString).origin;
          return `${origin}${url}`;
        } catch (e) {
          console.error(`Invalid apiClient.defaults.baseURL ('${baseUrlString}') for URL construction:`, e);
          return '';
        }
      }
      return baseUrlString.endsWith('/') ? `${baseUrlString}${url}` : `${baseUrlString}/${url}`;
    }
    return '';
  };

  const finalSrc = getFullImageUrl(imageUrl || (images && images.length > 0 ? images[0] : undefined));

  return (
    <Link to={`/listings/${id}`} className="block">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-200">
        <div className="relative h-48 w-full">
          {finalSrc ? (
            <img
              src={finalSrc}
              alt={title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
              <span className="text-gray-400 dark:text-gray-500">No image</span>
            </div>
          )}
          <div className={`absolute top-2 right-2 px-2 py-1 rounded-full text-xs font-semibold ${
            status === 'ACTIVE' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
          }`}>
            {status}
          </div>
        </div>

        <div className="p-4">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2 line-clamp-1">
            {title}
          </h3>

          <div className="flex items-center text-sm text-gray-600 dark:text-gray-400 mb-2">
            <MapPin className="w-4 h-4 mr-1" />
            <span className="line-clamp-1">{locationId}</span>
          </div>

          <p className="text-gray-600 dark:text-gray-400 text-sm line-clamp-2 mb-3">
            {description}
          </p>

          <div className="grid grid-cols-3 gap-2 text-sm mb-3">
            <div className="flex items-center text-gray-600 dark:text-gray-400">
              <Star className="w-4 h-4 mr-1 text-yellow-400" />
              <span>{averageRating?.toFixed(1) || '0.0'}</span>
              <span className="ml-1">({reviewCount || 0})</span>
            </div>
            <div className="flex items-center text-gray-600 dark:text-gray-400">
              <Calendar className="w-4 h-4 mr-1" />
              <span>{bookingCount || 0}</span>
            </div>
            <div className="flex items-center text-gray-600 dark:text-gray-400">
              <MessageSquare className="w-4 h-4 mr-1" />
              <span>{messageCount || 0}</span>
            </div>
          </div>

          <div className="flex justify-between items-center pt-2 border-t border-gray-200 dark:border-gray-700">
            <span className="text-lg font-bold text-teal-600 dark:text-teal-500">
              ${price.toFixed(2)}
              <span className="text-sm font-normal text-gray-600 dark:text-gray-400">/day</span>
            </span>
            <span className="text-xs text-gray-500 dark:text-gray-400" title={`Cleaning: $${(cleaningFee || 0).toFixed(2)}, Service: $${(serviceFee || 0).toFixed(2)}`}>
              (fees: ${(cleaningFee || 0) + (serviceFee || 0) > 0 ? `$${((cleaningFee || 0) + (serviceFee || 0)).toFixed(2)}` : '$0.00'})
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default OwnerListingCard; 