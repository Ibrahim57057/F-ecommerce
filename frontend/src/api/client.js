/**
 * Thin fetch wrapper for the Furniro API.
 * - Base URL from VITE_API_URL (defaults to local dev server)
 * - Auth via httpOnly cookies (credentials: 'include')
 * - CSRF double-submit: fetches /auth/csrf-token once, sends it as a
 *   header on every mutating request
 * - On 401, silently rotates the refresh token once and retries
 * - Normalizes API errors into thrown Errors with .status
 */
export const API_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

// origin used to resolve relative asset paths like /products/image1.webp
export const API_ORIGIN = API_URL.replace(/\/api\/v1\/?$/, '');

/* ---------------- CSRF token ---------------- */

let csrfToken = null;
let csrfPromise = null;

async function ensureCsrfToken() {
  if (csrfToken) return csrfToken;
  csrfPromise ??= fetch(`${API_URL}/auth/csrf-token`, { credentials: 'include' })
    .then((r) => r.json())
    .then((json) => {
      csrfToken = json.csrfToken;
      return csrfToken;
    })
    .finally(() => {
      csrfPromise = null;
    });
  return csrfPromise;
}

/** True when the backend hinted that a session cookie may exist. */
export const hasSessionHint = () =>
  typeof document !== 'undefined' &&
  document.cookie.split('; ').includes('has_session=1');

/* ---------------- refresh-token rotation ---------------- */

let refreshPromise = null;

async function tryRefresh() {
  if (!hasSessionHint()) return false;
  refreshPromise ??= (async () => {
    const csrf = await ensureCsrfToken();
    const res = await fetch(`${API_URL}/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'x-csrf-token': csrf },
    });
    return res.ok;
  })().finally(() => {
    refreshPromise = null;
  });
  return refreshPromise;
}

/* ---------------- core request ---------------- */

const MUTATING = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

async function rawRequest(path, { method = 'GET', body } = {}) {
  const isFormData = body instanceof FormData;
  const headers = isFormData ? {} : { 'Content-Type': 'application/json' };
  if (MUTATING.has(method)) headers['x-csrf-token'] = await ensureCsrfToken();

  return fetch(`${API_URL}${path}`, {
    method,
    headers,
    credentials: 'include',
    // FormData sets its own multipart boundary — pass through untouched
    body: body
      ? isFormData
        ? body
        : JSON.stringify(body)
      : undefined,
  });
}

export async function api(path, { method = 'GET', body, retry = true } = {}) {
  let res = await rawRequest(path, { method, body });

  // access token expired? rotate refresh token once and retry
  if (res.status === 401 && retry && path !== '/auth/refresh' && path !== '/auth/login' && path !== '/auth/login/2fa') {
    if (await tryRefresh()) {
      res = await rawRequest(path, { method, body });
    }
  }

  const json = await res.json().catch(() => ({}));

  if (!res.ok) {
    const err = new Error(json.message || `Request failed (${res.status})`);
    err.status = res.status;
    err.data = json;
    throw err;
  }

  return json;
}

/* ---------------- typed helpers ---------------- */

export const endpoints = {
  // auth — cookies carry the session; no token handling here
  signup: (data) => api('/auth/signup', { method: 'POST', body: data }),
  login: (data) => api('/auth/login', { method: 'POST', body: data }),
  login2fa: (data) => api('/auth/login/2fa', { method: 'POST', body: data }),
  logout: () => api('/auth/logout', { method: 'POST' }),
  me: () => api('/auth/me'),
  updateMe: (data) => api('/auth/me', { method: 'PATCH', body: data }),
  updatePhoto: (formData) => api('/auth/me/photo', { method: 'PATCH', body: formData }),
  updatePassword: (data) => api('/auth/password', { method: 'PATCH', body: data }),
  verifyEmail: (token) => api('/auth/verify-email', { method: 'POST', body: { token } }),
  resendVerification: () => api('/auth/resend-verification', { method: 'POST' }),
  forgotPassword: (email) =>
    api('/auth/forgot-password', { method: 'POST', body: { email } }),
  resetPassword: (data) =>
    api('/auth/reset-password', { method: 'POST', body: data }),
  twoFactorSetup: () => api('/auth/2fa/setup', { method: 'POST' }),
  twoFactorEnable: (code) => api('/auth/2fa/enable', { method: 'POST', body: { code } }),
  twoFactorDisable: (password) => api('/auth/2fa/disable', { method: 'POST', body: { password } }),

  // catalog
  products: (params = '') => api(`/products${params}`),
  product: (id) => api(`/products/${id}`),
  productReviews: (id) => api(`/products/${id}/reviews`),
  createReview: (id, data) => api(`/products/${id}/reviews`, { method: 'POST', body: data }),
  // admin product management
  adminProducts: () => api('/products?all=true&limit=100'),
  createProduct: (data) => api('/products', { method: 'POST', body: data }),
  updateProduct: (id, data) => api(`/products/${id}`, { method: 'PATCH', body: data }),
  deleteProduct: (id) => api(`/products/${id}`, { method: 'DELETE' }),

  // orders
  createOrder: (data) => api('/orders', { method: 'POST', body: data }),
  verifyPayment: (txRef) =>
    api(`/orders/verify?tx_ref=${encodeURIComponent(txRef)}`),
  myOrders: () => api('/orders/my'),
  adminOrders: () => api('/orders/admin/all'),
  updateOrderStatus: (id, status) =>
    api(`/orders/admin/${id}/status`, { method: 'PATCH', body: { status } }),
  adminUsers: () => api('/users'),
  deleteUser: (id) => api(`/users/${id}`, { method: 'DELETE' }),
  order: (id) => api(`/orders/${id}`),

  // persisted cart & wishlist (per logged-in user)
  getCart: () => api('/me/cart'),
  putCart: (items) => api('/me/cart', { method: 'PUT', body: { items } }),
  getWishlist: () => api('/me/wishlist'),
  putWishlist: (ids) => api('/me/wishlist', { method: 'PUT', body: { ids } }),

  // contact
  contact: (data) => api('/contact', { method: 'POST', body: data }),
  newsletter: (email) => api('/newsletter', { method: 'POST', body: { email } }),
};
