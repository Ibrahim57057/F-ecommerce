import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { formatPrice } from '../data/products';
import { IconClose, IconTrash } from './ui/icons';

/**
 * Right-side shopping cart drawer (417px) from the "Cart Sidebar" screen.
 */
export default function CartDrawer() {
  const { items, isOpen, closeCart, subtotal, removeItem, setQty } = useCart();
  const { toast } = useToast();

  // Escape closes the drawer; lock body scroll while open
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') closeCart();
    };
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, closeCart]);

  // NOTE: mounted only while open (AnimatePresence in App), so no early return —
  // that would kill the exit animation.

  return (
    <>
      <motion.div
        className="overlay"
        onClick={closeCart}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25 }}
      />
      <motion.aside
        className="cart-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', stiffness: 320, damping: 32 }}
      >
        <div className="cart-drawer__head">
          <h2>Shopping Cart</h2>
          <button className="cart-drawer__close" onClick={closeCart} aria-label="Close cart">
            <IconClose size={24} />
          </button>
        </div>
        <div className="cart-drawer__divider" />

        <div className="cart-drawer__items">
          {items.length === 0 && (
            <p className="cart-drawer__empty">Your cart is empty.</p>
          )}
          {items.map((item) => (
            <div className="cart-item" key={item.key}>
              <div className="cart-item__thumb">
                <img src={item.product.images[0]} alt={item.product.name} loading="lazy" />
              </div>
              <div className="cart-item__info">
                <p className="cart-item__name">{item.product.name}</p>
                <div className="cart-item__meta">
                  <button
                    className="cart-item__qty"
                    onClick={() => setQty(item.key, item.qty - 1)}
                    aria-label="Decrease"
                  >
                    {item.qty}
                  </button>
                  <span className="cart-item__x">X</span>
                  <span className="cart-item__price">
                    {formatPrice(item.product.price)}
                  </span>
                </div>
              </div>
              <button
                className="cart-item__remove"
                onClick={() => {
                  removeItem(item.key);
                  toast(`${item.product.name} removed from cart`);
                }}
                aria-label={`Remove ${item.product.name}`}
              >
                <IconTrash size={18} />
              </button>
            </div>
          ))}
        </div>

        <div className="cart-drawer__divider" />

        <div className="cart-drawer__subtotal">
          <span>Subtotal</span>
          <span className="cart-drawer__subtotal-value">
            {formatPrice(subtotal)}
          </span>
        </div>

        <div className="cart-drawer__nav">
          <Link to="/cart" className="cart-drawer__pill" onClick={closeCart}>
            Cart
          </Link>
          <Link to="/checkout" className="cart-drawer__pill" onClick={closeCart}>
            Checkout
          </Link>
          <Link to="/compare" className="cart-drawer__pill" onClick={closeCart}>
            Comparison
          </Link>
        </div>
      </motion.aside>
    </>
  );
}
