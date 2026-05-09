import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import { getWishlist, toggleWishlist } from '../services/storage';
import { useAuth } from './AuthContext';

interface WishlistContextType {
  wishlistIds: string[];
  isInWishlist: (listingId: string) => boolean;
  toggle: (listingId: string) => boolean;
}

const WishlistContext = createContext<WishlistContextType>({
  wishlistIds: [],
  isInWishlist: () => false,
  toggle: () => false,
});

export const WishlistProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth();
  const [wishlistIds, setWishlistIds] = useState<string[]>(() =>
    user ? getWishlist(user.id) : []
  );

  useEffect(() => {
    setWishlistIds(user ? getWishlist(user.id) : []);
  }, [user?.id]);

  const isInWishlist = useCallback(
    (listingId: string) => wishlistIds.includes(listingId),
    [wishlistIds]
  );

  const toggle = useCallback(
    (listingId: string): boolean => {
      if (!user) return false;
      const nowSaved = toggleWishlist(user.id, listingId);
      setWishlistIds(getWishlist(user.id));
      return nowSaved;
    },
    [user]
  );

  return (
    <WishlistContext.Provider value={{ wishlistIds, isInWishlist, toggle }}>
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => useContext(WishlistContext);
