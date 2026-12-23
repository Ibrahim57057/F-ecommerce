import { useCallback, useState } from 'react';

const STORAGE_KEY = 'furniro-recently-viewed';
const MAX_ITEMS = 8;

/**
 * Tracks recently viewed product ids in localStorage (most recent first).
 */
export function useRecentlyViewed() {
  const [ids, setIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    } catch {
      return [];
    }
  });

  const add = useCallback((id) => {
    setIds((prev) => {
      const next = [id, ...prev.filter((x) => x !== id)].slice(0, MAX_ITEMS);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const clear = useCallback(() => {
    setIds([]);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  return { ids, add, clear };
}
