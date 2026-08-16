import React from 'react';
import { appCategories, AppCategory } from '../../data/appCategories.tsx';

interface CategoryTabsProps {
  onCategoryChange: (category: string) => void;
  activeCategory: string; 
}

const CategoryTabs: React.FC<CategoryTabsProps> = ({ onCategoryChange, activeCategory }) => {
  const handleCategoryClick = (categoryId: string) => {
    onCategoryChange(categoryId);
  };

  return (
    <div className="w-full overflow-x-auto pb-2">
      <div className="flex space-x-2 md:space-x-4 min-w-max">
        {appCategories.map((category: AppCategory) => (
          <button
            key={category.id}
            onClick={() => handleCategoryClick(category.id)}
            className={`flex items-center space-x-2 px-4 py-2 rounded-full transition-colors duration-200 ${
              activeCategory === category.id
                ? 'bg-teal-600 text-white font-medium'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
            }`}
          >
            {category.icon}
            <span>{category.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default CategoryTabs;