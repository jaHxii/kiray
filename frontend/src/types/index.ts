export interface Listing {
  id: string;
  title: string;
  description: string;
  price: number;
  location: string;
  locationId: string;
  category: string;
  averageRating?: number; // From user reviews, matches Prisma schema
  reviewCount?: number;   // Number of user reviews, matches Prisma schema
  imageUrl: string;
  images: string[];
  features: string[];
  ownerId: string;
  owner: {
    id: string;
    name: string | null; // Match User type which can have null name parts
    avatarUrl?: string | null; // Match User type
    createdAt?: string; // To store owner's join date (for 'ownerSince')
  };
  // Removed ownerName, ownerAvatar, ownerSince as they are now in the owner object
  status: string; // Corresponds to ListingStatus enum (e.g., 'ACTIVE', 'INACTIVE')
  displayCategory: string; // Stores the original frontend category ID like 'electronics', 'fashion', 'houses'
  viewCount?: number;
  bookingCount?: number;
  messageCount?: number;
  cleaningFee?: number;
  serviceFee?: number;
  reviewsList: {
    id: string;
    userName: string;
    userAvatar: string;
    date: string;
    rating: number;
    comment: string;
    ownerResponse?: string;
    ownerResponseDate?: string;
  }[];
  buildingId?: string;
  roomId?: string;
}

export interface User {
  id: string;
  name?: string;
  firstName?: string;
  lastName?: string;
  email: string;
  role: 'renter' | 'owner';
  avatarUrl?: string;
  phone?: string;
}

export interface Message {
  id: string;
  senderId: string;
  sender?: {
    id: string;
    name: string | null;
    avatarUrl?: string | null;
  };
  receiverId: string;
  receiver?: {
    id: string;
    name: string | null;
    avatarUrl?: string | null;
  };
  content: string;
  createdAt: string; // Changed from timestamp to match backend
  bookingId?: string;
  listingId?: string;
  isRead: boolean;
}
