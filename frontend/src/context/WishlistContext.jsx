import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { endpoints } from '../api/client';
import { useAuth } from './AuthContext.jsx';

const STORAGE_KEY = 'furniro-wishlist';
const OWNER_KEY = 'furniro-wishlist-owner';

const WishlistContext = createContext(null);

const readLocal = () => {
  try {
    return new Set(JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'));
  } catch {
    return new Set();
  }
};

const readOwner = () => {
  try {
    return localStorage.getItem(OWNER_KEY) || '';
  } catch {
    return '';
  }
};

export function WishlistProvider({ children }) {
  const [ids, setIds] = useState(readLocal);
  const { user, isLoggedIn } = useAuth();

  const syncedUserRef = useRef(null);
  const pushTimerRef = useRef(null);
  const lastPushedRef = useRef(null);

  /* ---- localStorage persistence ---- */
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...ids]));
      if (isLoggedIn && user?._id) {
        localStorage.setItem(OWNER_KEY, user._id);
      }
    } catch {
      /* storage unavailable */
    }
  }, [ids, isLoggedIn, user?._id]);

  /* ---- server sync on login ---- */
  useEffect(() => {
    if (!isLoggedIn || !user?._id || syncedUserRef.current === user._id) return;
    syncedUserRef.current = user._id;

    (async () => {
      try {
        const { data } = await endpoints.getWishlist();
        const serverIds = data.ids ?? [];
        const owner = readOwner();
        const localIds = [...ids];

        if (serverIds.length > 0) {
          // union server + local so nothing the user saved is lost
          const merged = [...new Set([...serverIds, ...localIds])];
          lastPushedRef.current = JSON.stringify(merged);
          setIds(new Set(merged));
          if (merged.length !== serverIds.length) {
            endpoints.putWishlist(merged).catch(() => {});
          }
        } else if (localIds.length > 0 && owner !== user._id && owner !== '') {
          // belongs to a different account — don't leak it upward
          lastPushedRef.current = '[]';
          setIds(new Set());
          localStorage.setItem(STORAGE_KEY, '[]');
        } else if (localIds.length > 0) {
          // guest wishlist — merge it up
          const merged = [...new Set(localIds)];
          lastPushedRef.current = JSON.stringify(merged);
          endpoints.putWishlist(merged).catch(() => {});
        } else {
          lastPushedRef.current = '[]';
        }
      } catch {
        /* offline — localStorage keeps working */
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoggedIn, user?._id]);

  /* ---- push changes to the server (debounced) ---- */
  useEffect(() => {
    if (!isLoggedIn || !user?._id) return;
    if (syncedUserRef.current !== user._id) return;

    const payload = [...ids];
    const serialized = JSON.stringify(payload);
    if (serialized === lastPushedRef.current) return;

    clearTimeout(pushTimerRef.current);
    pushTimerRef.current = setTimeout(() => {
      lastPushedRef.current = serialized;
      endpoints.putWishlist(payload).catch(() => {
        lastPushedRef.current = null;
      });
    }, 700);

    return () => clearTimeout(pushTimerRef.current);
  }, [ids, isLoggedIn, user?._id]);

  const toggle = useCallback((id) => {
    setIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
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
