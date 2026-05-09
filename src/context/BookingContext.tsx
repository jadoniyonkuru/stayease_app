import { createContext, useContext, useState, type ReactNode } from 'react';

export interface BookingData {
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
  bookingRef?: string;
}

interface BookingContextType {
  booking: BookingData | null;
  setBooking: (data: BookingData) => void;
  clearBooking: () => void;
  confirmedBooking: BookingData | null;
  confirmBooking: () => string;
}

const PENDING_KEY = 'stayease_pending_booking';
const CONFIRMED_KEY = 'stayease_confirmed_booking';

const BookingContext = createContext<BookingContextType>({
  booking: null,
  setBooking: () => {},
  clearBooking: () => {},
  confirmedBooking: null,
  confirmBooking: () => '',
});

const readStorage = <T,>(key: string): T | null => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
};

export const BookingProvider = ({ children }: { children: ReactNode }) => {
  const [booking, setBookingState] = useState<BookingData | null>(() =>
    readStorage<BookingData>(PENDING_KEY)
  );
  const [confirmedBooking, setConfirmedBooking] = useState<BookingData | null>(() =>
    readStorage<BookingData>(CONFIRMED_KEY)
  );

  const setBooking = (data: BookingData) => {
    setBookingState(data);
    localStorage.setItem(PENDING_KEY, JSON.stringify(data));
  };

  const clearBooking = () => {
    setBookingState(null);
    localStorage.removeItem(PENDING_KEY);
  };

  const confirmBooking = (): string => {
    if (!booking) return '';
    const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
    const ref = `STAY-${Date.now().toString().slice(-8)}-${suffix}`;
    const confirmed: BookingData = { ...booking, bookingRef: ref };
    setConfirmedBooking(confirmed);
    localStorage.setItem(CONFIRMED_KEY, JSON.stringify(confirmed));
    clearBooking();
    return ref;
  };

  return (
    <BookingContext.Provider value={{ booking, setBooking, clearBooking, confirmedBooking, confirmBooking }}>
      {children}
    </BookingContext.Provider>
  );
};

export const useBooking = () => useContext(BookingContext);
