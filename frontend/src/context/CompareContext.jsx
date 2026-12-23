import { createContext, useCallback, useContext, useMemo, useState } from 'react';

const CompareContext = createContext(null);

const MAX_COMPARE = 3;

export function CompareProvider({ children }) {
  const [ids, setIds] = useState([]);

  const toggle = useCallback((id) => {
    setIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= MAX_COMPARE) return prev;
      return [...prev, id];
    });
  }, []);

  const has = useCallback((id) => ids.includes(id), [ids]);
  const add = useCallback(
    (id) =>
      setIds((prev) =>
        prev.includes(id) || prev.length >= MAX_COMPARE
          ? prev
          : [...prev, id],
      ),
    [],
  );
  const remove = useCallback((id) => setIds((prev) => prev.filter((x) => x !== id)), []);
  const clear = useCallback(() => setIds([]), []);

  const value = useMemo(
    () => ({ ids, toggle, has, add, remove, clear }),
    [ids, toggle, has, add, remove, clear],
  );
  return <CompareContext.Provider value={value}>{children}</CompareContext.Provider>;
}

export function useCompare() {
  const ctx = useContext(CompareContext);
  if (!ctx) throw new Error('useCompare must be used within CompareProvider');
  return ctx;
}
