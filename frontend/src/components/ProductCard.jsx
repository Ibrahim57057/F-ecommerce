import { Link } from 'react-router-dom';
import { formatPrice } from '../data/products';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useCompare } from '../context/CompareContext';
import { useToast } from '../context/ToastContext';
import { IconCart, IconShare, IconCompare, IconHeart } from './ui/icons';

/**
 * "Featured Products" card — 285×446.
 * Image area on top (~301px), light-gray info panel at the bottom
 * (price + name + short desc). On hover a dark overlay reveals
 * Add to cart / Share / Compare / Like.
 */
export default function ProductCard({ product }) {
  const { addItem, openCart } = useCart();
  const { has: wished, toggle: toggleWish } = useWishlist();
  const { ids: compareIds, has: compared, toggle: toggleCompare } = useCompare();
  const { toast } = useToast();

  const discount = product.oldPrice
    ? Math.round((1 - product.price / product.oldPrice) * 100)
    : null;

  const handleAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    addItem(product);
    openCart();
  };

  const handleShare = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    const url = `${window.location.origin}/product/${product.id}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: product.name, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      toast('Product link copied to clipboard');
    } catch {
      // user cancelled the share sheet — ignore
    }
  };

  const handleCompare = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!compared && compareIds.length >= 3) {
      toast('You can compare up to 3 products');
      return;
    }
    toggleCompare(product.id);
    toast(
      compared
        ? `${product.name} removed from comparison`
        : `${product.name} added to comparison`,
    );
  };

  const handleWish = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWish(product.id);
    toast(
      wished
        ? `${product.name} removed from wishlist`
        : `${product.name} added to wishlist`,
    );
  };

  return (
    <article
      className="pcard"
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
        e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
      }}
    >
      <Link to={`/product/${product.id}`} className="pcard__link">
        <div className="pcard__media">
          <img src={product.images[0]} alt={product.name} loading="lazy" />
          {product.badge && (
            <span className={`badge badge--${product.badge}`}>
              {product.badge === 'discount' ? `-${discount}%` : 'New'}
            </span>
          )}
        </div>

        <div className="pcard__info">
          <div className="pcard__price-row">
            <span className="pcard__price">{formatPrice(product.price)}</span>
            {product.oldPrice && (
              <span className="pcard__old-price">
                {formatPrice(product.oldPrice)}
              </span>
            )}
          </div>
          <h3 className="pcard__name">{product.name}</h3>
          <p className="pcard__desc">{product.desc}</p>
        </div>

        {/* hover overlay */}
        <div className="pcard__overlay">
          <button className="pcard__add" onClick={handleAdd}>
            <IconCart size={20} /> Add to cart
          </button>
          <div className="pcard__socials">
            <button
              className="pcard__social"
              onClick={handleShare}
            >
              <IconShare size={16} /> Share
            </button>
            <button
              className={`pcard__social ${compared ? 'is-active' : ''}`}
              onClick={handleCompare}
            >
              <IconCompare size={16} /> Compare
            </button>
            <button
              className={`pcard__social ${wished ? 'is-active' : ''}`}
              onClick={handleWish}
            >
              <IconHeart size={16} filled={wished} /> Like
            </button>
          </div>
        </div>
      </Link>
    </article>
  );
}
