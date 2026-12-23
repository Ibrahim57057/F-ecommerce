import { useEffect, useSyncExternalStore } from 'react';
import {
  subscribeCatalog,
  getCatalogSnapshot,
  loadCatalog,
  lookupProduct,
} from '../store/catalog';

/**
 * Subscribes a component to the product catalog.
 * Kick off the fetch once per app lifetime (idempotent — safe in StrictMode).
 */
export function useCatalog() {
  const state = useSyncExternalStore(subscribeCatalog, getCatalogSnapshot);

  useEffect(() => {
    loadCatalog();
  }, []);

  return {
    products: state.products,
    loading: state.status === 'idle' || state.status === 'loading',
    error: state.error,
    getProductById: lookupProduct,
  };
}
