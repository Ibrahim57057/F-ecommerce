import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
} from 'react';
import { lookupProduct, loadCatalog } from '../store/catalog';
import { endpoints } from '../api/client';
import { useAuth } from './AuthContext.jsx';

/* ------------------------------------------------------------------ */
/*  Cart reducer — actions: ADD / REMOVE / SET_QTY / CLEAR / REPLACE    */
/* ------------------------------------------------------------------ */
const STORAGE_KEY = 'furniro-cart';
const OWNER_KEY = 'furniro-cart-owner';

const initialState = { items: [], isOpen: false };

function loadCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? { ...initialState, items: JSON.parse(raw) } : initialState;
  } catch {
    return initialState;
  }
}

const cartOwner = () => {
  try {
    return localStorage.getItem(OWNER_KEY) || '';
  } catch {
    return '';
  }
};

function cartReducer(state, action) {
  switch (action.type) {
    case 'cart/add': {
      const { id, product: productObj, color, size, qty = 1 } = action.payload;
      const key = `${id}|${color ?? ''}|${size ?? ''}`;
      const existing = state.items.find((i) => i.key === key);
      if (existing) {
        return {
          ...state,
          items: state.items.map((i) =>
            i.key === key ? { ...i, qty: i.qty + qty } : i,
          ),
        };
      }
      const product = productObj ?? lookupProduct(id);
      if (!product) return state;
      return {
        ...state,
        items: [
          ...state.items,
          { key, id, qty, color, size, product },
        ],
      };
    }
    case 'cart/remove':
      return {
        ...state,
        items: state.items.filter((i) => i.key !== action.payload),
      };
    case 'cart/setQty': {
      const { key, qty } = action.payload;
      if (qty <= 0) {
        return {
          ...state,
          items: state.items.filter((i) => i.key !== key),
        };
      }
      return {
        ...state,
        items: state.items.map((i) => (i.key === key ? { ...i, qty } : i)),
      };
    }
    case 'cart/replace':
      return { ...state, items: action.payload };
    case 'cart/clear':
      return { ...state, items: [] };
    case 'cart/open':
      return { ...state, isOpen: true };
    case 'cart/close':
      return { ...state, isOpen: false };
    default:
      return state;
  }
}

/** frontend item → API payload (drops the embedded product object) */
const toApiItem = (i) => ({
  product: i.id,
  qty: i.qty,
  color: i.color ?? '',
  size: i.size ?? '',
});

/** API item → frontend item; null when the product isn't in the catalog */
const toLocalItem = (i) => {
  const product = lookupProduct(i.product);
  if (!product) return null;
  const color = i.color ?? '';
  const size = i.size ?? '';
  return {
    key: `${i.product}|${color}|${size}`,
    id: i.product,
    qty: i.qty,
    color,
    size,
    product,
  };
};

const CartContext = createContext(null);

export function CartProvider({ children }) {
  // lazy init from localStorage (useState-style init via useReducer)
  const [state, dispatch] = useReducer(cartReducer, undefined, loadCart);
  const { user, isLoggedIn } = useAuth();

  const syncedUserRef = useRef(null); // user id we've already synced for
  const pushTimerRef = useRef(null);
  const lastPushedRef = useRef(null); // serialized payload we last PUT

  /* ---- localStorage persistence (guests + offline cache) ---- */
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.items));
      // remember which account this local cart belongs to so a different
      // user logging in on the same browser doesn't inherit it
      if (isLoggedIn && user?._id) {
        localStorage.setItem(OWNER_KEY, user._id);
      }
    } catch {
      /* storage unavailable — cart still works in memory */
    }
  }, [state.items, isLoggedIn, user?._id]);

  /* ---- server sync on login ---- */
  useEffect(() => {
    if (!isLoggedIn || !user?._id || syncedUserRef.current === user._id) return;
    syncedUserRef.current = user._id;

    (async () => {
      try {
        await loadCatalog();
        const { data } = await endpoints.getCart();
        const serverItems = data.items ?? [];
        const owner = cartOwner();
        const localItems = state.items;

        if (serverItems.length > 0) {
          // server is source of truth — adopt it
          const resolved = serverItems.map(toLocalItem).filter(Boolean);
          const payload = serverItems.map(toApiItem);
          lastPushedRef.current = JSON.stringify(payload);
          dispatch({ type: 'cart/replace', payload: resolved });
        } else if (localItems.length > 0 && owner !== user._id && owner !== '') {
          // local cart belongs to a different account — don't leak it upward
          lastPushedRef.current = '[]';
          dispatch({ type: 'cart/replace', payload: [] });
          localStorage.setItem(STORAGE_KEY, '[]');
        } else if (localItems.length > 0) {
          // guest cart (or same user's) — merge it up so nothing is lost
          const payload = localItems.map(toApiItem);
          lastPushedRef.current = JSON.stringify(payload);
          endpoints.putCart(payload).catch(() => {});
        } else {
          lastPushedRef.current = '[]';
        }
      } catch {
        /* offline / API down — localStorage cart keeps working */
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoggedIn, user?._id]);

  /* ---- push changes to the server (debounced) ---- */
  useEffect(() => {
    if (!isLoggedIn || !user?._id) return;
    if (syncedUserRef.current !== user._id) return; // sync not done yet

    const payload = state.items.map(toApiItem);
    const serialized = JSON.stringify(payload);
    if (serialized === lastPushedRef.current) return;

    clearTimeout(pushTimerRef.current);
    pushTimerRef.current = setTimeout(() => {
      lastPushedRef.current = serialized;
      endpoints.putCart(payload).catch(() => {
        lastPushedRef.current = null; // retry on next change
      });
    }, 700);

    return () => clearTimeout(pushTimerRef.current);
  }, [state.items, isLoggedIn, user?._id]);

  // accepts either a product id (looked up in the catalog store) or a
  // full product object (preferred — always available at call sites)
  const addItem = useCallback((productOrId, options = {}) => {
    const isObject = typeof productOrId === 'object' && productOrId !== null;
    dispatch({
      type: 'cart/add',
      payload: {
        id: isObject ? productOrId.id : productOrId,
        product: isObject ? productOrId : undefined,
        qty: 1,
        ...options,
      },
    });
  }, []);

  const removeItem = useCallback((key) => {
    dispatch({ type: 'cart/remove', payload: key });
  }, []);

  const setQty = useCallback((key, qty) => {
    dispatch({ type: 'cart/setQty', payload: { key, qty } });
  }, []);

  const clearCart = useCallback(() => {
    dispatch({ type: 'cart/clear' });
  }, []);

  const openCart = useCallback(() => dispatch({ type: 'cart/open' }), []);
  const closeCart = useCallback(() => dispatch({ type: 'cart/close' }), []);

  const totals = useMemo(() => {
    const totalItems = state.items.reduce((sum, i) => sum + i.qty, 0);
    const subtotal = state.items.reduce(
      (sum, i) => sum + i.qty * i.product.price,
      0,
    );
    const total = subtotal + 15000; // shipping
    return { totalItems, subtotal, shipping: 15000, total };
  }, [state.items]);

  const value = useMemo(
    () => ({
      items: state.items,
      isOpen: state.isOpen,
      ...totals,
      addItem,
      removeItem,
      setQty,
      clearCart,
      openCart,
      closeCart,
    }),
    [state.items, state.isOpen, totals, addItem, removeItem, setQty, clearCart, openCart, closeCart],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
