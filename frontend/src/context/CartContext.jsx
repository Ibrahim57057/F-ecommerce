import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
} from 'react';
import { lookupProduct } from '../store/catalog';

/* ------------------------------------------------------------------ */
/*  Cart reducer — actions: ADD / REMOVE / SET_QTY / CLEAR             */
/* ------------------------------------------------------------------ */
const STORAGE_KEY = 'furniro-cart';

const initialState = { items: [], isOpen: false };

function loadCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? { ...initialState, items: JSON.parse(raw) } : initialState;
  } catch {
    return initialState;
  }
}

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

const CartContext = createContext(null);

export function CartProvider({ children }) {
  // lazy init from localStorage (useState-style init via useReducer)
  const [state, dispatch] = useReducer(cartReducer, undefined, loadCart);

  // persist cart to localStorage on every change
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.items));
  }, [state.items]);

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
