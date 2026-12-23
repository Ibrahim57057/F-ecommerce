import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Features from '../components/Features';
import ProductCard from '../components/ProductCard';
import Reveal from '../components/Reveal';
import Rating from '../components/ui/Rating';
import QuantitySelector from '../components/QuantitySelector';
import { formatPrice } from '../data/products';
import { useCatalog } from '../hooks/useCatalog';
import { endpoints } from '../api/client';
import { useCart } from '../context/CartContext';
import { useCompare } from '../context/CompareContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useRecentlyViewed } from '../hooks/useRecentlyViewed';
import {
  IconFacebook,
  IconTwitter,
  IconLinkedIn,
  IconCompare,
  IconHeart,
  IconCart,
} from '../components/ui/icons';

const TABS = ['Description', 'Additional Information', 'Reviews'];

export default function ProductDetail() {
  const { id } = useParams();
  const { products, getProductById, loading: catalogLoading } = useCatalog();
  const product = getProductById(id);
  const { addItem, openCart } = useCart();
  const { ids: compareIds, has: compared, toggle: toggleCompare } = useCompare();
  const { has: wished, toggle: toggleWish } = useWishlist();
  const { isLoggedIn, user } = useAuth();
  const { toast } = useToast();
  const { ids: recentIds, add: trackView } = useRecentlyViewed();

  const [activeImage, setActiveImage] = useState(0);
  const [sizeSel, setSizeSel] = useState(null);
  const [colorSel, setColorSel] = useState(null);
  const size = sizeSel ?? product?.sizes?.[0] ?? null;
  const color = colorSel ?? product?.colors?.[0] ?? null;
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState(0);

  // live reviews from the API (null = still loading)
  const [reviews, setReviews] = useState(null);
  const [reviewText, setReviewText] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewBusy, setReviewBusy] = useState(false);

  useEffect(() => {
    let live = true;
    setReviews(null);
    endpoints
      .productReviews(id)
      .then((json) => live && setReviews(json.data.reviews))
      .catch(() => live && setReviews([]));
    return () => {
      live = false;
    };
  }, [id]);

  // reset per-product UI state when navigating between products
  const [prevId, setPrevId] = useState(id);
  if (prevId !== id) {
    setPrevId(id);
    setActiveImage(0);
    setSizeSel(null);
    setColorSel(null);
    setQty(1);
    setTab(0);
  }

  // track this product as recently viewed whenever the route param changes
  useEffect(() => {
    if (id) trackView(id);
  }, [id, trackView]);

  const related = useMemo(
    () => products.filter((p) => p.id !== id).slice(0, 4),
    [products, id],
  );

  const recentlyViewed = useMemo(
    () =>
      recentIds
        .filter((rid) => rid !== id)
        .map(getProductById)
        .filter(Boolean)
        .slice(0, 4),
    [recentIds, id, getProductById],
  );

  if (catalogLoading) {
    return (
      <div className="container" style={{ padding: '80px 0' }}>
        <div className="pcard-skeleton" style={{ maxWidth: 400, margin: '0 auto' }} />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="empty-state container">
        <p>Product not found.</p>
        <Link to="/shop" className="btn btn--ghost-gold">Back to shop</Link>
      </div>
    );
  }

  const gallery = product.images.slice(0, 4);
  const handleAdd = () => {
    addItem(product, { color, size, qty });
    openCart();
    toast(`${product.name} added to cart`);
  };

  const handleCompare = () => {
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

  const handleWish = () => {
    toggleWish(product.id);
    toast(
      wished
        ? `${product.name} removed from wishlist`
        : `${product.name} added to wishlist`,
    );
  };

  const shareProduct = async (e) => {
    e.preventDefault();
    const url = `${window.location.origin}/product/${product.id}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: product.name, url });
      } else {
        await navigator.clipboard.writeText(url);
        toast('Product link copied to clipboard');
      }
    } catch {
      // share sheet cancelled
    }
  };

  return (
    <>
      {/* breadcrumb strip: Home › Shop | Product name */}
      <div className="pd-crumbs">
        <div className="container pd-crumbs__inner">
          <nav className="breadcrumb">
            <Link to="/">Home</Link>
            <span className="breadcrumb__sep"><IconChevron /></span>
            <Link to="/shop">Shop</Link>
          </nav>
          <span className="pd-crumbs__divider" />
          <span className="pd-crumbs__current">{product.name}</span>
        </div>
      </div>

      {/* ------------------------- gallery + info ------------------------- */}
      <section className="pd-main">
        <div className="container pd-main__inner">
          <Reveal className="pd-gallery">
            <div className="pd-thumbs">
              {gallery.map((src, i) => (
                <button
                  key={src}
                  className={`pd-thumb ${i === activeImage ? 'is-active' : ''}`}
                  onClick={() => setActiveImage(i)}
                >
                  <img src={src} alt="" loading="lazy" />
                </button>
              ))}
            </div>
            <div className="pd-stage">
              <img src={gallery[activeImage] ?? product.images[0]} alt={product.name} fetchPriority="high" />
            </div>
          </Reveal>

          <Reveal className="pd-info" delay={0.15}>
            <h1 className="pd-name">{product.name}</h1>
            <p className="pd-price">{formatPrice(product.price)}</p>

            <div className="pd-rating-row">
              <Rating value={product.rating} />
              <span className="pd-reviews">{product.reviews} Customer Review</span>
            </div>

            <p className="pd-short">{product.details}</p>

            {product.sizes?.length > 0 && (
              <div className="pd-option">
                <span className="pd-option__label">Size</span>
                <div className="pd-sizes">
                  {product.sizes.map((s) => (
                    <button
                      key={s}
                      className={`pd-size ${size === s ? 'is-active' : ''}`}
                      onClick={() => setSizeSel(s)}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {product.colors?.length > 0 && (
              <div className="pd-option">
                <span className="pd-option__label">Color</span>
                <div className="pd-colors">
                  {product.colors.map((c) => (
                    <button
                      key={c}
                      className={`pd-color ${color === c ? 'is-active' : ''}`}
                      style={{ background: c }}
                      onClick={() => setColorSel(c)}
                      aria-label={`Color ${c}`}
                    />
                  ))}
                </div>
              </div>
            )}

            <div className="pd-actions">
              <QuantitySelector value={qty} onChange={setQty} />
              <button className="pd-add" onClick={handleAdd}>
                Add To Cart
              </button>
              <button
                className={`pd-compare ${compared ? 'is-active' : ''}`}
                onClick={handleCompare}
              >
                <IconCompare size={18} /> Compare
              </button>
              <button
                className={`pd-compare ${wished ? 'is-active' : ''}`}
                onClick={handleWish}
                aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
              >
                <IconHeart size={18} filled={wished} />
              </button>
            </div>

            <div className="pd-meta">
              <div className="pd-meta__row">
                <span>SKU</span><i>:</i><span>{product.sku}</span>
              </div>
              <div className="pd-meta__row">
                <span>Category</span><i>:</i><span>{product.category}</span>
              </div>
              <div className="pd-meta__row">
                <span>Tags</span><i>:</i><span>{product.tags}</span>
              </div>
              <div className="pd-meta__row">
                <span>Share</span><i>:</i>
                <span className="pd-meta__socials">
                  <a href={`/product/${product.id}`} onClick={shareProduct} aria-label="Share on Facebook"><IconFacebook size={20} /></a>
                  <a href={`/product/${product.id}`} onClick={shareProduct} aria-label="Share on Twitter"><IconTwitter size={22} /></a>
                  <a href={`/product/${product.id}`} onClick={shareProduct} aria-label="Share on LinkedIn"><IconLinkedIn size={20} /></a>
                </span>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------------------------- tabs ---------------------------- */}
      <section className="pd-tabs-section">
        <div className="container">
          <div className="pd-tabs">
            {TABS.map((t, i) => (
              <button
                key={t}
                className={`pd-tab ${tab === i ? 'is-active' : ''}`}
                onClick={() => setTab(i)}
              >
                {t}
                {i === 2 ? ` [${product.reviews}]` : ''}
              </button>
            ))}
          </div>

          <Reveal className="pd-tab-content" key={tab}>
            {tab === 0 && (
              <>
                <div className="pd-desc">
                  <p>{product.details}</p>
                  <p>{product.description}</p>
                </div>
                <div className="pd-desc-images">
                  {gallery.slice(1, 3).map((src) => (
                    <div className="pd-desc-img" key={src}>
                      <img src={src} alt={product.name} loading="lazy" />
                    </div>
                  ))}
                </div>
              </>
            )}

            {tab === 1 && (
              <SpecTable product={product} />
            )}

            {tab === 2 && (
              <div className="pd-reviews">
                <div className="pd-reviews__summary">
                  <Rating value={product.rating} size={24} />
                  <span>Based on {product.reviews} reviews</span>
                </div>

                {reviews === null ? (
                  <p style={{ color: 'var(--gray-3)' }}>Loading reviews…</p>
                ) : reviews.length === 0 ? (
                  <p style={{ color: 'var(--gray-3)' }}>No reviews yet — be the first to share your thoughts.</p>
                ) : (
                  reviews.map((r) => (
                    <div className="pd-review" key={r._id}>
                      <div className="pd-review__head">
                        <strong>{r.user?.name ?? 'Customer'}</strong>
                        <span>{new Date(r.createdAt).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                      </div>
                      <Rating value={r.rating} size={16} />
                      <p>{r.review}</p>
                    </div>
                  ))
                )}

                {isLoggedIn ? (
                  <form
                    className="pd-review-form"
                    onSubmit={async (e) => {
                      e.preventDefault();
                      if (!reviewText.trim() || reviewBusy) return;
                      setReviewBusy(true);
                      try {
                        const json = await endpoints.createReview(id, {
                          rating: reviewRating,
                          review: reviewText.trim(),
                        });
                        setReviews((rs) => [json.data.review, ...(rs ?? [])]);
                        setReviewText('');
                        toast('Thanks for your review!');
                      } catch (err) {
                        toast(err.message || 'Could not submit review');
                      } finally {
                        setReviewBusy(false);
                      }
                    }}
                  >
                    <h3 className="pd-review-form__title">Write a review{user?.name ? ` as ${user.name}` : ''}</h3>
                    <div className="pd-option">
                      <span className="pd-option__label">Your rating</span>
                      <div className="pd-sizes">
                        {[5, 4, 3, 2, 1].map((n) => (
                          <button
                            key={n}
                            type="button"
                            className={`pd-size ${reviewRating === n ? 'is-active' : ''}`}
                            onClick={() => setReviewRating(n)}
                          >
                            {n}★
                          </button>
                        ))}
                      </div>
                    </div>
                    <textarea
                      className="field__input"
                      rows={4}
                      placeholder="Share your experience with this product…"
                      value={reviewText}
                      onChange={(e) => setReviewText(e.target.value)}
                      required
                    />
                    <button
                      type="submit"
                      className="btn btn--gold-fill"
                      disabled={reviewBusy || !reviewText.trim()}
                    >
                      {reviewBusy ? 'Submitting…' : 'Submit Review'}
                    </button>
                  </form>
                ) : (
                  <p style={{ color: 'var(--gray-3)' }}>
                    <Link to="/account">Log in</Link> to write a review.
                  </p>
                )}
              </div>
            )}
          </Reveal>
        </div>
      </section>

      {/* ------------------------- related products ------------------------- */}
      <section className="pd-related">
        <div className="container">
          <Reveal>
            <h2 className="pd-related__title">Related Products</h2>
          </Reveal>
          <div className="products-grid">
            {related.map((p, i) => (
              <Reveal key={p.id} delay={(i % 4) * 0.08}>
                <ProductCard product={p} />
              </Reveal>
            ))}
          </div>
          <div className="our-products__more">
            <Link to="/shop" className="btn btn--ghost-gold">Show More</Link>
          </div>
        </div>
      </section>

      {/* ----------------------- recently viewed ----------------------- */}
      {recentlyViewed.length > 0 && (
        <section className="pd-related pd-related--recent">
          <div className="container">
            <Reveal>
              <h2 className="pd-related__title">Recently Viewed</h2>
            </Reveal>
            <div className="products-grid">
              {recentlyViewed.map((p, i) => (
                <Reveal key={p.id} delay={(i % 4) * 0.08}>
                  <ProductCard product={p} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      <Features />

      {/* sticky mobile add-to-cart bar */}
      <div className="pd-stickybar">
        <span className="pd-stickybar__price">{formatPrice(product.price)}</span>
        <button className="pd-stickybar__btn" onClick={handleAdd}>
          <IconCart size={18} /> Add To Cart
        </button>
      </div>
    </>
  );
}

function IconChevron() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ transform: 'rotate(90deg)' }}>
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function SpecTable({ product }) {
  const groups = product.specs
    ? Object.entries(product.specs).filter(([, rows]) => Object.keys(rows).length)
    : [];

  if (groups.length === 0) {
    return (
      <table className="spec-table">
        <tbody>
          <tr><th>SKU</th><td>{product.sku}</td></tr>
          <tr><th>Category</th><td>{product.category}</td></tr>
          <tr><th>Tags</th><td>{product.tags}</td></tr>
        </tbody>
      </table>
    );
  }

  const labels = {
    general: 'General',
    product: 'Product',
    dimensions: 'Dimensions',
    warranty: 'Warranty',
  };

  return (
    <div className="spec-groups">
      {groups.map(([group, rows]) => (
        <div className="spec-group" key={group}>
          <h3 className="spec-group__title">{labels[group] ?? group}</h3>
          <table className="spec-table">
            <tbody>
              {Object.entries(rows).map(([k, v]) => (
                <tr key={k}>
                  <th>{k}</th>
                  <td>{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  );
}
