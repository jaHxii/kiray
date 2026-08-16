import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Star } from 'lucide-react';
import apiClient from '../../lib/api';

interface ListingCardProps {
  id: string;
  title: string;
  description: string;
  price: number;
  location: string;
  category: string;
  rating?: number; // Old/general rating, make optional
  averageRating?: number; // From user reviews
  reviewCount?: number; // Number of user reviews
  imageUrl: string;
  ownerName: string;
  ownerAvatarUrl?: string | null;
  allImages?: string[];
  cleaningFee?: number;
  serviceFee?: number;

}

const ListingCard: React.FC<ListingCardProps> = ({
  id,
  title,
  description,
  price,
  location,
  category,
  rating,
  averageRating,
  reviewCount,
  imageUrl,
  ownerName,
  ownerAvatarUrl,
  allImages,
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
    
    console.warn('apiClient.defaults.baseURL is undefined or empty. Cannot construct full URL for relative image path:', url);
    return '';
  };

  const finalSrc = getFullImageUrl(imageUrl || (allImages && allImages.length > 0 ? allImages[0] : undefined));
  const finalOwnerAvatarUrl = getFullImageUrl(ownerAvatarUrl);

  return (
    <Link to={`/listings/${id}`}
      className="flex flex-col overflow-hidden rounded-lg shadow-md bg-white dark:bg-gray-800 hover:shadow-lg transition-shadow duration-300">
      <div className="relative h-48 overflow-hidden">
        <img
          src={finalSrc}
          alt={title}
          className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
        />
        <div className="absolute top-3 left-3 px-2 py-1 text-xs font-medium text-white bg-teal-600 rounded-full">
          {category}
        </div>
      </div>
      
      <div className="flex flex-col flex-grow p-4">
        <div className="flex items-start justify-between mb-1">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white line-clamp-1">{title}</h3>
          {typeof averageRating === 'number' && typeof reviewCount === 'number' && reviewCount > 0 ? (
            <div className="flex items-center text-amber-500">
              <Star className="h-4 w-4 fill-current" />
              <span className="ml-1 text-sm font-medium">
                {averageRating.toFixed(1)}
              </span>
              <span className="ml-1 text-xs text-gray-500 dark:text-gray-400">
                ({reviewCount} {reviewCount === 1 ? 'review' : 'reviews'})
              </span>
            </div>
          ) : typeof rating === 'number' ? (
            // Fallback to old rating prop if new ones aren't available
            <div className="flex items-center text-amber-500">
              <Star className="h-4 w-4 fill-current" />
              <span className="ml-1 text-sm font-medium">{rating.toFixed(1)}</span>
            </div>
          ) : null}
        </div>
        
        <div className="flex items-center text-gray-600 dark:text-gray-400 mb-2">
          <MapPin className="h-4 w-4 mr-1" />
          <span className="text-sm">{location}</span>
        </div>
        
        <p className="text-gray-600 dark:text-gray-400 text-sm line-clamp-2 flex-grow mb-3">
          {description}
        </p>
        <div className="mt-auto pt-3 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between">
          <div className="flex items-center truncate">
            {finalOwnerAvatarUrl ? (
              <img
                src={finalOwnerAvatarUrl}
                alt={ownerName || 'Owner'}
                className="h-8 w-8 rounded-full object-cover mr-2 flex-shrink-0"
              />
            ) : (
              <div className="h-8 w-8 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center mr-2 text-gray-500 dark:text-gray-400 text-sm flex-shrink-0">
                {ownerName?.charAt(0).toUpperCase() || 'U'}
              </div>
            )}
            <span className="text-sm text-gray-700 dark:text-gray-300 truncate" title={ownerName}>
              {ownerName}
            </span>
          </div>
          <div className="flex-shrink-0">
            <div className="flex flex-col items-end">
              <p className="text-lg font-bold text-teal-600 dark:text-teal-500 text-right">
                ${price.toFixed(2)}
                <span className="text-sm font-normal text-gray-600 dark:text-gray-400">/day</span>
              </p>
              <span className="text-xs text-gray-500 dark:text-gray-400" title={`Cleaning: $${(cleaningFee || 0).toFixed(2)}, Service: $${(serviceFee || 0).toFixed(2)}`}>
                (fees: ${(cleaningFee || 0) + (serviceFee || 0) > 0 ? `$${((cleaningFee || 0) + (serviceFee || 0)).toFixed(2)}` : '$0.00'})
              </span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default ListingCard;
