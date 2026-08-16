import React from 'react';
import ListingCard from './ListingCard';
import { Listing } from '../../types';

interface ListingsGridProps {
  listings: Listing[];
  category: string;
}

const ListingsGrid: React.FC<ListingsGridProps> = ({ listings }) => {
  console.log('ListingsGrid received listings:', listings);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {listings.length > 0 ? (
        listings.map((listing) => (
          <ListingCard
            key={listing.id}
            id={listing.id}
            title={listing.title}
            description={listing.description}
            price={listing.price}
            location={listing.locationId}
            category={listing.displayCategory}
            averageRating={listing.averageRating} 
            reviewCount={listing.reviewCount}
            imageUrl={listing.imageUrl}
            ownerName={listing.owner?.name || 'N/A'}
            ownerAvatarUrl={listing.owner?.avatarUrl}
            allImages={listing.images}
            cleaningFee={listing.cleaningFee}
            serviceFee={listing.serviceFee}
          />
        ))
      ) : (
        <div className="col-span-full text-center py-10">
          <p className="text-gray-600 dark:text-gray-400">No listings found in this category.</p>
        </div>
      )}
    </div>
  );
};

export default ListingsGrid;