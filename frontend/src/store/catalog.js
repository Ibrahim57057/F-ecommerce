import { endpoints, API_ORIGIN } from '../api/client';

/**
 * Framework-agnostic catalog store (external store pattern).
 * Fetches the full catalog once, normalizes API documents into the exact
 * shape the UI already consumes, and lets any component subscribe via
 * useCatalog() — or read synchronously via lookupProduct() (used inside
 * reducers where hooks aren't allowed, e.g. CartContext).
 */

let state = {
  status: 'idle', // idle | loading | ready | error
  products: [],
  error: null,
};

const listeners = new Set();

const emit = () => listeners.forEach((fn) => fn());

const setState = (patch) => {
  state = { ...state, ...patch };
  emit();
};

/** API doc → frontend product shape */
const normalize = (p) => ({
  ...p,
  rating: p.ratingAvg ?? p.rating ?? 0,
  reviews: p.ratingCount ?? p.reviews ?? 0,
  images: (p.images || []).map((src) =>
    src.startsWith('http') ? src : `${API_ORIGIN}${src}`,
  ),
});

let inflight = null;

export function loadCatalog() {
  if (state.status === 'ready' || state.status === 'loading') return inflight;

  setState({ status: 'loading', error: null });
  inflight = endpoints
    .products('?limit=50')
    .then((json) => {
      setState({ status: 'ready', products: json.data.map(normalize) });
    })
    .catch((err) => {
      setState({ status: 'error', error: err.message });
    });

  return inflight;
}

/* ---- vanilla store API ---- */

export const subscribeCatalog = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

export const getCatalogSnapshot = () => state;

/** Synchronous lookup for non-React code (cart reducer, etc.) */
export const lookupProduct = (id) =>
  state.products.find((p) => p.id === id);

export const getCatalogStatus = () => state.status;
