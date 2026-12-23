/**
 * Product catalog now lives in the API (MongoDB via /api/v1/products).
 * This module keeps the pure helpers the UI shares. Components get the
 * live catalog through useCatalog() (src/hooks/useCatalog.js), which
 * normalizes API documents into the shape these helpers expect.
 */
export const categories = ['Living', 'Dining', 'Bedroom'];

export const formatPrice = (price) =>
  `Rp ${price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;
