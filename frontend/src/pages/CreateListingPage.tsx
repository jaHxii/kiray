import React, { useState, useEffect } from 'react';
import { AxiosError } from 'axios';
import { useNavigate, useParams } from 'react-router-dom';
import apiClient from '../lib/api';
import toast from 'react-hot-toast';
import { appCategories, AppCategory } from '../data/appCategories.tsx';

interface CreateListingPageProps {
  onListingCreated?: () => void;
  onCancel?: () => void;
}

interface CreateListingFormData {
  title: string;
  description: string;
  price: string; // Store as string for input, convert to number on submit
  cleaningFee: string;
  serviceFee: string;
  locationId: string;
  type: string; // Stores category ID like 'houses', 'vehicles', etc.
  status: string; // 'ACTIVE' or 'INACTIVE'
  buildingId?: string;
  roomId?: string;
  features: string; // Comma-separated string for input
}

const CreateListingPage: React.FC<CreateListingPageProps> = ({ onListingCreated, onCancel }) => {
  const { id: listingId } = useParams<{ id: string }>();
  const isEditMode = !!listingId;
  const navigate = useNavigate();
  const [formData, setFormData] = useState<CreateListingFormData>({
    title: '',
    description: '',
    price: '',
    cleaningFee: '',
    serviceFee: '',
    locationId: '',
    type: '',
    status: 'ACTIVE',
    buildingId: '',
    roomId: '',
    features: '',
  });
  const [error, setError] = useState<string | null>(null);
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [existingImageUrl, setExistingImageUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'price' ? value : value,
    }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setImageFiles(Array.from(e.target.files));
    }
  };

  useEffect(() => {
    if (isEditMode && listingId) {
      const fetchListingData = async () => {
        setIsLoading(true);
        setError(null);
        try {
          const response = await apiClient.get(`/listings/${listingId}`);
          const listing = response.data;
          setFormData({
            title: listing.title || '',
            description: listing.description || '',
            price: listing.price?.toString() || '',
            cleaningFee: listing.cleaningFee?.toString() || '',
            serviceFee: listing.serviceFee?.toString() || '',
            locationId: listing.locationId || '',
            type: listing.displayCategory || listing.type || '', // Prefer displayCategory if available, fallback to type
            status: listing.status || 'ACTIVE',
            buildingId: listing.buildingId || '',
            roomId: listing.roomId || '',
            features: Array.isArray(listing.features) ? listing.features.join(', ') : '',
          });
          if (listing.type && !listing.displayCategory) {
            const categoryFromOldType = appCategories.find(c => c.id === listing.type.toLowerCase());
            setFormData(prev => ({...prev, type: categoryFromOldType ? categoryFromOldType.id : prev.type || appCategories[0].id }));
          }
          if (listing.displayCategory) {
            setFormData(prev => ({ ...prev, type: listing.displayCategory }));
          }
          if (listing.imageUrl) {
            setExistingImageUrl(`${new URL(apiClient.defaults.baseURL!).origin}${listing.imageUrl.startsWith('/') ? listing.imageUrl : '/' + listing.imageUrl}`);
          }
        } catch (err) {
          console.error('Failed to fetch listing data:', err);
          const axiosError = err as AxiosError<{ message?: string }>;
          setError(axiosError.response?.data?.message || axiosError.message || 'Failed to load listing data for editing.');
        }
        setIsLoading(false);
      };
      fetchListingData();
    }
  }, [listingId, isEditMode]);

  const mapFrontendCategoryToBackendType = (frontendCategory: string, buildingId?: string, roomId?: string): string => {
    switch (frontendCategory) {
      case 'houses':
        if (roomId && buildingId) return 'ROOM';
        if (buildingId) return 'BUILDING';
        return 'SPACE'; // Default for 'houses' if no specific building/room ID
      case 'vehicles':
      case 'electronics':
      case 'tools':
      case 'fashion':
      case 'others':
        return 'PRODUCT';
      default:
        console.warn(`Unmapped frontend category: ${frontendCategory}, defaulting to PRODUCT`);
        return 'PRODUCT';
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    if (!formData.type || formData.type === '') {
        setError('Please select a listing type.');
        setIsLoading(false);
        return;
    }

    if (formData.type === 'houses' && !formData.buildingId && formData.description.toLowerCase().includes('room')) {
      setError('Building ID is required when listing a room within this category and building ID is missing.');
      setIsLoading(false);
      return;
    }

    const formDataPayload = new FormData();
    formDataPayload.append('title', formData.title);
    formDataPayload.append('description', formData.description);
    formDataPayload.append('price', formData.price); // Backend should parse to float
    if (formData.cleaningFee) {
      formDataPayload.append('cleaningFee', formData.cleaningFee);
    }
    if (formData.serviceFee) {
      formDataPayload.append('serviceFee', formData.serviceFee);
    }
    formDataPayload.append('displayCategory', formData.type); // Send the original frontend category ID
    formDataPayload.append('locationId', formData.locationId);
    const mappedBackendType = mapFrontendCategoryToBackendType(formData.type, formData.buildingId, formData.roomId);
    formDataPayload.append('type', mappedBackendType);

    if (formData.type === 'houses' && formData.buildingId) {
      formDataPayload.append('buildingId', formData.buildingId);
    }
    if (formData.type === 'houses' && formData.roomId) {
      formDataPayload.append('roomId', formData.roomId);
    }

    if (formData.features) {
      formDataPayload.append('features', formData.features); // Send as a single comma-separated string
    }

    if (imageFiles.length > 0) {
      imageFiles.forEach(file => {
        formDataPayload.append('imageFiles', file);
      });
    }

    try {
      if (isEditMode && listingId) {
        await apiClient.patch(`/listings/${listingId}`, formDataPayload, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });
        toast.success('Listing updated successfully!');
        if (onListingCreated) {
          onListingCreated();
        } else {
          navigate(`/dashboard/owner?tab=listings&updated=${new Date().getTime()}`);
        }
      } else {
        await apiClient.post('/listings', formDataPayload, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      toast.success('Listing created successfully!');
      if (onListingCreated) {
        onListingCreated();
      } else {
        navigate('/dashboard/owner?tab=listings');
      }
      }
    } catch (err) {
      console.error('Failed to create listing:', err);
      const action = isEditMode ? 'update' : 'create';
      const axiosError = err as AxiosError<{ message?: string }>;
      const errorMessage = axiosError.response?.data?.message || axiosError.message || `Failed to ${action} listing. Please try again.`;
      setError(errorMessage);
    }
    setIsLoading(false);
  };

  const inputClass = "mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm";
  const labelClass = "block text-sm font-medium text-gray-700 dark:text-gray-300";

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <h1 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">
        {isEditMode ? 'Edit Listing' : 'Create New Listing'}
      </h1>
      
      <form onSubmit={handleSubmit} className="space-y-6 bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
        <div>
          <label htmlFor="title" className={labelClass}>Title</label>
          <input type="text" name="title" id="title" value={formData.title} onChange={handleChange} required className={inputClass} />
        </div>

        <div>
          <label htmlFor="description" className={labelClass}>Description</label>
          <textarea name="description" id="description" value={formData.description} onChange={handleChange} required rows={4} className={inputClass}></textarea>
        </div>

        <div>
          <label htmlFor="price" className={labelClass}>Price (per day)</label>
          <input type="number" name="price" id="price" value={formData.price} onChange={handleChange} required className={inputClass} placeholder="e.g., 50" min="0" step="any" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="cleaningFee" className={labelClass}>Cleaning Fee (optional)</label>
            <input type="number" name="cleaningFee" id="cleaningFee" value={formData.cleaningFee} onChange={handleChange} className={inputClass} placeholder="e.g., 15" min="0" step="any" />
          </div>
          <div>
            <label htmlFor="serviceFee" className={labelClass}>Service Fee (optional)</label>
            <input type="number" name="serviceFee" id="serviceFee" value={formData.serviceFee} onChange={handleChange} className={inputClass} placeholder="e.g., 10" min="0" step="any" />
          </div>
        </div>

        <div>
          <label htmlFor="locationId" className={labelClass}>Location (City, Area, or Address)</label>
          <input
            type="text"
            name="locationId"
            id="locationId"
            value={formData.locationId}
            onChange={handleChange}
            required
            className={inputClass}
            placeholder="e.g., Addis Ababa, Bole, or New York"
          />
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            This will be used for filtering and searching. Please use a recognizable city or area name.
          </p>
        </div>

        <div>
          <label htmlFor="type" className={labelClass}>Listing Type</label>
          <select name="type" id="type" value={formData.type} onChange={handleChange} required className={inputClass}>
            <option value="" disabled>Select type</option>
            {appCategories.map((category: AppCategory) => (
              <option key={category.id} value={category.id}>{category.label}</option>
            ))}
          </select>
        </div>

        {(formData.type === 'houses') && (
          <>
            <div>
              <label htmlFor="buildingId" className={labelClass}>Building ID (Optional for Building, Required for Room if applicable)</label>
              <input type="text" name="buildingId" id="buildingId" value={formData.buildingId || ''} onChange={handleChange} className={inputClass} placeholder="Enter Building UUID" />
              <p className='text-xs text-gray-500 dark:text-gray-400 mt-1'>Required if type is ROOM and this room belongs to a specific building. Optional if type is BUILDING and this is a sub-building.</p>
            </div>
            <div>
              <label htmlFor="roomId" className={labelClass}>Room ID (Optional, if part of a specific building)</label>
              <input type="text" name="roomId" id="roomId" value={formData.roomId || ''} onChange={handleChange} className={inputClass} placeholder="Enter Room UUID if applicable" />
              <p className='text-xs text-gray-500 dark:text-gray-400 mt-1'>If this listing represents a specific, pre-defined room entity within the building.</p>
            </div>
          </>
        )}

        <div>
          <label htmlFor="features" className={labelClass}>Features (comma-separated)</label>
          <input type="text" name="features" id="features" value={formData.features} onChange={handleChange} className={inputClass} placeholder="e.g., Wi-Fi, Air Conditioning, Pool" />
        </div>

        <div>
          <label htmlFor="status" className={labelClass}>Status</label>
          <select
            name="status"
            id="status"
            value={formData.status}
            onChange={handleChange}
            className={inputClass}
          >
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>
        </div>

        <div>
          <label htmlFor="imageFiles" className={labelClass}>Listing Images (select multiple)</label>
          <input type="file" name="imageFiles" id="imageFiles" onChange={handleFileChange} multiple className={inputClass} />
          {isEditMode && existingImageUrl && (
            <div className="mt-2">
              <p className="text-sm text-gray-500 dark:text-gray-400">Current primary image:</p>
              <img src={existingImageUrl} alt="Existing listing" className="mt-1 h-32 w-auto object-cover rounded" />
            </div>
          )}
          {imageFiles.length > 0 && (
            <div className="mt-2">
              <p className="text-sm text-gray-500 dark:text-gray-400">New images selected: {imageFiles.length}</p>
              <div className="flex flex-wrap gap-2 mt-1">
                {imageFiles.map((file, index) => (
                  <img key={index} src={URL.createObjectURL(file)} alt={`New preview ${index + 1}`} className="h-20 w-20 object-cover rounded" />
                ))}
              </div>
            </div>
          )}
        </div>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mt-4" role="alert">
            <strong className="font-bold">Error: </strong>
            <span className="block sm:inline">{error}</span>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-4 mt-6">
          <button 
            type="submit" 
            className="w-full sm:flex-1 bg-teal-600 hover:bg-teal-700 text-white font-semibold py-3 px-4 rounded-md transition-colors duration-200 disabled:opacity-50 flex items-center justify-center"
            disabled={isLoading}
          >
            {isLoading && <span className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white mr-2"></span>}
            {isEditMode ? 'Update Listing' : 'Create Listing'}
          </button>
          {(onCancel || !isEditMode) && (
            <button 
              type="button" 
              onClick={() => onCancel ? onCancel() : navigate(-1)}

              className="w-full sm:flex-1 bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200 font-semibold py-3 px-4 rounded-md transition-colors duration-200 disabled:opacity-50 flex items-center justify-center"
              disabled={isLoading}
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

export default CreateListingPage;
