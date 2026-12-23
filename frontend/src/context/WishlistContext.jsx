import { createContext, useCallback, useContext, useMemo, useState } from 'react';

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const [ids, setIds] = useState(() => {
    try {
      return new Set(JSON.parse(localStorage.getItem('furniro-wishlist') || '[]'));
    } catch {
      return new Set();
    }
  });

  const toggle = useCallback((id) => {
    setIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      localStorage.setItem('furniro-wishlist', JSON.stringify([...next]));
      return next;
    });
  }, []);

  const has = useCallback((id) => ids.has(id), [ids]);

  const value = useMemo(() => ({ ids, toggle, has }), [ids, toggle, has]);
  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used within WishlistProvider');
  return ctx;
}
