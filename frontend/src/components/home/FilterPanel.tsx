import React, { useState } from 'react';
import { SlidersHorizontal, ChevronDown, ChevronUp } from 'lucide-react';

export interface FilterState {
  priceRange: [number, number];
  location: string;
  ratings: number[];
}

interface FilterPanelProps {
  onFilterChange: (filters: FilterState) => void;
  locations: string[];
}

const FilterPanel: React.FC<FilterPanelProps> = ({ onFilterChange, locations }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 1000]);
  const [location, setLocation] = useState('');
  const [ratings, setRatings] = useState<number[]>([]);

  const togglePanel = () => {
    setIsOpen(!isOpen);
  };

  const handlePriceChange = (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    const value = parseInt(e.target.value);
    const newPriceRange = [...priceRange] as [number, number];
    newPriceRange[index] = value;
    setPriceRange(newPriceRange);
  };

  const handleLocationChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setLocation(e.target.value);
  };

  const handleRatingChange = (rating: number) => {
    if (ratings.includes(rating)) {
      setRatings(ratings.filter(r => r !== rating));
    } else {
      setRatings([...ratings, rating]);
    }
  };

  const applyFilters = () => {
    onFilterChange({
      priceRange,
      location,
      ratings,
    });
  };

  const resetFilters = () => {
    setPriceRange([0, 1000]);
    setLocation('');
    setRatings([]);
    onFilterChange({
      priceRange: [0, 1000],
      location: '',
      ratings: [],
    });
  };

  return (
    <div className="mb-6 bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
      <button 
        onClick={togglePanel}
        className="w-full flex items-center justify-between p-4 text-gray-800 dark:text-gray-200 font-medium"
      >
        <div className="flex items-center">
          <SlidersHorizontal className="h-5 w-5 mr-2" />
          <span>Filters</span>
        </div>
        {isOpen ? (
          <ChevronUp className="h-5 w-5" />
        ) : (
          <ChevronDown className="h-5 w-5" />
        )}
      </button>
      
      {isOpen && (
        <div className="p-4 border-t border-gray-200 dark:border-gray-700">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Price Range</h3>
              <div className="flex items-center space-x-2">
                <div className="flex-1">
                  <label className="text-xs text-gray-600 dark:text-gray-400 mb-1 block">Min ($)</label>
                  <input
                    type="number"
                    min="0"
                    max={priceRange[1]}
                    value={priceRange[0]}
                    onChange={(e) => handlePriceChange(e, 0)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-gray-800 dark:text-gray-200 dark:bg-gray-700"
                  />
                </div>
                <div className="flex-1">
                  <label className="text-xs text-gray-600 dark:text-gray-400 mb-1 block">Max ($)</label>
                  <input
                    type="number"
                    min={priceRange[0]}
                    value={priceRange[1]}
                    onChange={(e) => handlePriceChange(e, 1)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-gray-800 dark:text-gray-200 dark:bg-gray-700"
                  />
                </div>
              </div>
            </div>
            
            <div>
              <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Location</h3>
              <select
                value={location}
                onChange={handleLocationChange}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-gray-800 dark:text-gray-200 dark:bg-gray-700"
              >
                <option value="">All Locations</option>
                {locations.map(loc => (
                  <option key={loc} value={loc}>{loc}</option>
                ))}
              </select>
            </div>
            
            <div>
              <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Rating</h3>
              <div className="space-y-2">
                {[5, 4, 3, 2, 1].map((rating) => (
                  <label key={rating} className="flex items-center">
                    <input
                      type="checkbox"
                      checked={ratings.includes(rating)}
                      onChange={() => handleRatingChange(rating)}
                      className="h-4 w-4 text-teal-600 border-gray-300 rounded focus:ring-teal-500"
                    />
                    <span className="ml-2 text-sm text-gray-700 dark:text-gray-300">
                      {rating} {rating === 1 ? 'Star' : 'Stars'} & Above
                    </span>
                  </label>
                ))}
              </div>
            </div>
          </div>
          
          <div className="flex justify-end space-x-4 mt-6">
            <button
              onClick={resetFilters}
              className="px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:text-teal-600 dark:hover:text-teal-500"
            >
              Reset
            </button>
            <button
              onClick={applyFilters}
              className="px-4 py-2 text-sm bg-teal-600 hover:bg-teal-700 text-white rounded-md"
            >
              Apply Filters
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default FilterPanel;