import { Link } from 'react-router-dom';
import PageHero from '../components/PageHero';
import Features from '../components/Features';
import QuantitySelector from '../components/QuantitySelector';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import Reveal from '../components/Reveal';
import { formatPrice } from '../data/products';
import { IconTrash } from '../components/ui/icons';

export default function Cart() {
  const { items, subtotal, shipping, total, setQty, removeItem } = useCart();
  const { toast } = useToast();

  return (
    <>
      <PageHero title="Cart" current="Cart" />

      <section className="cart-page">
        <div className="container">
          {items.length === 0 ? (
            <div className="empty-state">
              <p>Your cart is empty.</p>
              <Link to="/shop" className="btn btn--ghost-gold">
                Continue shopping
              </Link>
            </div>
          ) : (
            <Reveal className="cart-layout">
              {/* ------------------------- items table ------------------------- */}
              <div className="cart-table">
                <div className="cart-table__head">
                  <span>Product</span>
                  <span>Price</span>
                  <span>Quantity</span>
                  <span>Subtotal</span>
                  <span />
                </div>

                {items.map((item) => (
                  <div className="cart-table__row" key={item.key}>
                    <div className="cart-table__product">
                      <div className="cart-table__thumb">
                        <img src={item.product.images[0]} alt={item.product.name} loading="lazy" />
                      </div>
                      <div>
                        <p className="cart-table__name">{item.product.name}</p>
                        {item.size && <p className="cart-table__variant">Size: {item.size}</p>}
                      </div>
                    </div>
                    <span className="cart-table__cell">
                      {formatPrice(item.product.price)}
                    </span>
                    <span className="cart-table__cell">
                      <QuantitySelector
                        value={item.qty}
                        onChange={(q) => setQty(item.key, q)}
                        min={0}
                      />
                    </span>
                    <span className="cart-table__cell cart-table__cell--strong">
                      {formatPrice(item.qty * item.product.price)}
                    </span>
                    <button
                      className="cart-table__remove"
                      onClick={() => {
                        removeItem(item.key);
                        toast(`${item.product.name} removed from cart`);
                      }}
                      aria-label="Remove"
                    >
                      <IconTrash size={22} />
                    </button>
                  </div>
                ))}
              </div>

              {/* ------------------------- totals card ------------------------- */}
              <aside className="cart-totals">
                <h2>Cart Totals</h2>
                <div className="cart-totals__row">
                  <span>Subtotal</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
                <div className="cart-totals__row">
                  <span>Shipping</span>
                  <span>{formatPrice(shipping)}</span>
                </div>
                <div className="cart-totals__row cart-totals__row--total">
                  <span>Total</span>
                  <span>{formatPrice(total)}</span>
                </div>
                <Link to="/checkout" className="btn btn--gold-fill cart-totals__btn">
                  Check Out
                </Link>
              </aside>
            </Reveal>
          )}
        </div>
      </section>

      <Features />
    </>
  );
}
