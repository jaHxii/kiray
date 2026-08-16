import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import CategoryTabs from '../components/home/CategoryTabs';
import FilterPanel from '../components/home/FilterPanel';
import ListingsGrid from '../components/home/ListingsGrid';
import { Listing } from '../types';
import apiClient from '../lib/api';

interface ListingsApiParams {
  ownerId?: string;
  searchTerm?: string;
}

interface FilterState {
  priceRange: [number, number];
  location: string;
  ratings: number[];
}

const HomePage: React.FC = () => {
  const { user } = useAuth();
  const [activeCategory, setActiveCategory] = useState('houses');
  const [listings, setListings] = useState<Listing[]>([]);
  const [filters, setFilters] = useState<FilterState>({
    priceRange: [0, 1000],
    location: '',
    ratings: [] as number[],
  });
  const [isLoading, setIsLoading] = useState(true);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchListings = async () => {
      setIsLoading(true);
      try {
        const queryParams = new URLSearchParams(location.search);
        const searchTermFromUrl = queryParams.get('searchTerm');

        const endpoint = '/listings';
        const params: ListingsApiParams = {};

        if (user && user.role === 'owner') {
          params.ownerId = user.id;
        }

        if (searchTermFromUrl && searchTermFromUrl.trim()) {
          params.searchTerm = searchTermFromUrl.trim();
        }

        const response = await apiClient.get<Listing[]>(endpoint, { params });
        setListings(response.data);
        setListings(response.data);
console.log('Fetched listings:', response.data);

        if (searchTermFromUrl && response.data && response.data.length > 0) {
          const firstListingCategory = response.data[0].displayCategory;
          if (firstListingCategory) {
            setActiveCategory(firstListingCategory);
          }
        }
      } catch (error) {
        console.error('Error fetching listings:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchListings();
  }, [user, location.search]);

  const handleCategoryChange = (category: string) => {
    setActiveCategory(category);
    navigate('/'); // Clear search params to re-enable category filtering
  };

  const handleFilterChange = (newFilters: FilterState) => {
    setFilters(newFilters);
  };

  const queryParamsFromUrl = new URLSearchParams(location.search);
  const searchTermActive = queryParamsFromUrl.get('searchTerm')?.trim();

  console.log('[HomePage] All listings before filter:', listings);
  if (listings.length > 0) {
    console.log('[HomePage] First listing object:', JSON.stringify(listings[0], null, 2));
    console.log('[HomePage] First listing displayCategory:', listings[0].displayCategory, 'vs activeCategory:', activeCategory);
  }
  const filteredListings = listings.filter(listing => {
    // Show only ACTIVE listings on homepage
    if (listing.status !== 'ACTIVE') {
      return false;
    }
    // Category filter only applies when no active search term is present
    if (!searchTermActive && listing.displayCategory !== activeCategory) {
      console.log('[HomePage] Applying category filter. Listing displayCategory:', listing.displayCategory, 'vs activeCategory:', activeCategory);
      return false;
    } else if (searchTermActive) {
      console.log('[HomePage] Bypassing category filter due to active search term:', searchTermActive);
    }
    if (
      listing.price < filters.priceRange[0] ||
      listing.price > filters.priceRange[1]
    ) {
      return false;
    }

    if (filters.location && listing.locationId !== filters.location) {
      return false;
    }

    if (
      filters.ratings.length > 0 &&
      !filters.ratings.some(r => listing.averageRating !== undefined && listing.averageRating >= r)
    ) {
      return false;
    }

    return true;
  });
  console.log('[HomePage] Listings AFTER all filters:', filteredListings);

  const uniqueLocations = Array.from(new Set(listings.map(l => l.locationId).filter(Boolean)));

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="relative rounded-xl overflow-hidden mb-8">
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-black/40 z-10"></div>
        <img
          src="https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2"
          alt="KIRAY - Rental Management"
          className="w-full h-[400px] object-cover"
        />
        <div className="absolute inset-0 z-20 flex flex-col justify-center px-6 md:px-12">
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-4">
            Find the Perfect Rental for Your Needs
          </h1>
          <p className="text-xl text-white/90 mb-6 max-w-2xl">
            Whether you're looking for a place to stay, a car to drive, or equipment to use, KIRAY has you covered.
          </p>
          <div className="flex flex-wrap gap-4">
            <button className="px-6 py-3 bg-teal-600 hover:bg-teal-700 text-white font-medium rounded-full transition-colors duration-200">
              Browse Listings
            </button>
            <button className="px-6 py-3 bg-white/20 hover:bg-white/30 text-white font-medium rounded-full backdrop-blur-sm transition-colors duration-200">
              List Your Property
            </button>
          </div>
        </div>
      </div>

      <div className="mb-6">
        <CategoryTabs onCategoryChange={handleCategoryChange} activeCategory={activeCategory} />
      </div>

      <FilterPanel onFilterChange={handleFilterChange} locations={uniqueLocations} />

      {isLoading ? (
        <div className="flex justify-center items-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600"></div>
        </div>
      ) : (
        <>
          <h2 className="text-2xl font-bold mb-6 text-gray-800 dark:text-gray-100">
            {activeCategory === 'houses' && 'Houses & Rooms'}
            {activeCategory === 'vehicles' && 'Cars & Bikes'}
            {activeCategory === 'electronics' && 'Electronics'}
            {activeCategory === 'tools' && 'Machinery & Tools'}
            {activeCategory === 'fashion' && 'Clothes & Fashion'}
            {activeCategory === 'others' && 'Other Items'}
          </h2>
          <ListingsGrid key={activeCategory} listings={filteredListings} category={activeCategory} />
        </>
      )}
    </div>
  );
};

export default HomePage;
