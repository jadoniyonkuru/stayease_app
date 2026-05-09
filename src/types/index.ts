export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: 'guest' | 'host' | 'admin';
  isVerified: boolean;
  isSuperhost?: boolean;
  memberSince: string;
  responseRate?: number;
  responseTime?: string;
  bio?: string;
}

export interface Listing {
  id: string;
  title: string;
  description: string;
  type: 'apartment' | 'house' | 'villa' | 'cabin' | 'beachfront' | 'eco';
  host: User;
  location: Location;
  images: string[];
  price: number;
  rating: number;
  reviewCount: number;
  amenities: string[];
  maxGuests: number;
  bedrooms: number;
  bathrooms: number;
  isInstantBook: boolean;
  isSuperhost: boolean;
  isNew: boolean;
  isVerified?: boolean;
  tags: string[];
}

export interface Location {
  address: string;
  city: string;
  country: string;
  lat: number;
  lng: number;
  distanceFromCenter?: string;
}

export interface Booking {
  id: string;
  listing: Listing;
  guest: User;
  checkIn: string;
  checkOut: string;
  guests: number;
  nights: number;
  pricePerNight: number;
  cleaningFee: number;
  serviceFee: number;
  taxes: number;
  total: number;
  status: 'confirmed' | 'pending' | 'cancelled' | 'completed';
  bookingRef: string;
  createdAt: string;
}

export interface Review {
  id: string;
  author: User;
  listing: Listing;
  rating: number;
  cleanliness: number;
  accuracy: number;
  checkIn: number;
  communication: number;
  location: number;
  value: number;
  comment: string;
  createdAt: string;
}

export interface Message {
  id: string;
  sender: User;
  content: string;
  createdAt: string;
  isRead: boolean;
}

export interface Thread {
  id: string;
  participants: User[];
  booking?: Booking;
  messages: Message[];
  lastMessage: string;
  lastMessageAt: string;
  unreadCount: number;
}

export interface WishlistFolder {
  id: string;
  name: string;
  listings: Listing[];
  coverImages: string[];
}

export interface SearchFilters {
  destination: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  priceMin: number;
  priceMax: number;
  propertyType: string[];
  amenities: string[];
  instantBook: boolean;
  minRating: number;
}
