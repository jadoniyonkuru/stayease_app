import type { Listing } from '../types';
import { mockThreads } from '../data/mockData';

const K = {
  BOOKINGS: 'se_bookings',
  WISHLIST: 'se_wishlist',
  HOST_LISTINGS: 'se_host_listings',
  REVIEWS: 'se_reviews',
  THREADS: 'se_threads',
} as const;

const read = <T>(key: string, fallback: T): T => {
  try {
    const r = localStorage.getItem(key);
    return r ? (JSON.parse(r) as T) : fallback;
  } catch {
    return fallback;
  }
};

const write = <T>(key: string, value: T): void => {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
};

// ─── TYPES ────────────────────────────────────────────────────────────────────

export interface StoredBooking {
  id: string;
  userId: string;
  listingId: string;
  checkIn: string;
  checkOut: string;
  guestCount: number;
  nights: number;
  pricePerNight: number;
  cleaningFee: number;
  serviceFee: number;
  taxes: number;
  total: number;
  bookingRef: string;
  status: 'confirmed' | 'cancelled' | 'completed';
  createdAt: string;
  cancelledAt?: string;
}

export interface StoredReview {
  id: string;
  authorId: string;
  listingId: string;
  bookingId: string;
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

export interface StoredMessage {
  id: string;
  senderId: string;
  content: string;
  createdAt: string;
}

export interface StoredThread {
  id: string;
  participantIds: string[];
  listingId: string;
  bookingId?: string;
  messages: StoredMessage[];
  updatedAt: string;
}

export interface StoredListing extends Listing {
  status: 'active' | 'draft';
  createdAt: string;
}

// ─── BOOKINGS ─────────────────────────────────────────────────────────────────

export const getBookings = (userId?: string): StoredBooking[] => {
  const all = read<StoredBooking[]>(K.BOOKINGS, []);
  return userId ? all.filter(b => b.userId === userId) : all;
};

export const addBooking = (b: StoredBooking): void => {
  write(K.BOOKINGS, [...read<StoredBooking[]>(K.BOOKINGS, []), b]);
};

export const cancelBooking = (id: string): void => {
  const all = read<StoredBooking[]>(K.BOOKINGS, []);
  write(K.BOOKINGS, all.map(b =>
    b.id === id
      ? { ...b, status: 'cancelled' as const, cancelledAt: new Date().toISOString() }
      : b
  ));
};

// ─── WISHLIST ─────────────────────────────────────────────────────────────────

export const getWishlist = (userId: string): string[] => {
  const all = read<Record<string, string[]>>(K.WISHLIST, {});
  return all[userId] ?? [];
};

export const toggleWishlist = (userId: string, listingId: string): boolean => {
  const all = read<Record<string, string[]>>(K.WISHLIST, {});
  const cur = all[userId] ?? [];
  const isIn = cur.includes(listingId);
  all[userId] = isIn ? cur.filter(id => id !== listingId) : [...cur, listingId];
  write(K.WISHLIST, all);
  return !isIn;
};

// ─── HOST LISTINGS ────────────────────────────────────────────────────────────

export const getHostListings = (hostId?: string): StoredListing[] => {
  const all = read<StoredListing[]>(K.HOST_LISTINGS, []);
  return hostId ? all.filter(l => l.host.id === hostId) : all;
};

export const addHostListing = (l: StoredListing): void => {
  write(K.HOST_LISTINGS, [...read<StoredListing[]>(K.HOST_LISTINGS, []), l]);
};

export const getActiveListings = (): StoredListing[] =>
  read<StoredListing[]>(K.HOST_LISTINGS, []).filter(l => l.status === 'active');

// ─── REVIEWS ──────────────────────────────────────────────────────────────────

export const getReviews = (listingId?: string): StoredReview[] => {
  const all = read<StoredReview[]>(K.REVIEWS, []);
  return listingId ? all.filter(r => r.listingId === listingId) : all;
};

export const addReview = (r: StoredReview): void => {
  write(K.REVIEWS, [...read<StoredReview[]>(K.REVIEWS, []), r]);
};

export const hasReviewedBooking = (userId: string, bookingId: string): boolean =>
  read<StoredReview[]>(K.REVIEWS, []).some(r => r.authorId === userId && r.bookingId === bookingId);

// ─── THREADS / MESSAGES ───────────────────────────────────────────────────────

export const getThreads = (): StoredThread[] =>
  read<StoredThread[]>(K.THREADS, []);

export const sendMessage = (threadId: string, senderId: string, content: string): StoredThread[] => {
  const threads = getThreads();
  const msg: StoredMessage = {
    id: `m_${Date.now()}`,
    senderId,
    content,
    createdAt: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
  };
  const updated = threads.map(t =>
    t.id === threadId
      ? { ...t, messages: [...t.messages, msg], updatedAt: new Date().toISOString() }
      : t
  );
  write(K.THREADS, updated);
  return updated;
};

export const getOrCreateThread = (
  userId: string, otherUserId: string, listingId: string, bookingId?: string
): { threads: StoredThread[]; threadId: string } => {
  const threads = getThreads();
  const existing = threads.find(t =>
    t.participantIds.includes(userId) &&
    t.participantIds.includes(otherUserId) &&
    t.listingId === listingId
  );
  if (existing) return { threads, threadId: existing.id };
  const newThread: StoredThread = {
    id: `t_${Date.now()}`,
    participantIds: [userId, otherUserId],
    listingId,
    bookingId,
    messages: [],
    updatedAt: new Date().toISOString(),
  };
  const newThreads = [...threads, newThread];
  write(K.THREADS, newThreads);
  return { threads: newThreads, threadId: newThread.id };
};

// ─── INIT ─────────────────────────────────────────────────────────────────────

export const initStorage = (): void => {
  if (localStorage.getItem(K.THREADS)) return;
  const seeded: StoredThread[] = mockThreads.map(t => ({
    id: t.id,
    participantIds: t.participants.map(p => p.id),
    listingId: t.booking?.listing.id ?? 'l1',
    bookingId: t.booking?.id,
    messages: t.messages.map(m => ({
      id: m.id,
      senderId: m.sender.id,
      content: m.content,
      createdAt: m.createdAt,
    })),
    updatedAt: new Date().toISOString(),
  }));
  write(K.THREADS, seeded);
};
