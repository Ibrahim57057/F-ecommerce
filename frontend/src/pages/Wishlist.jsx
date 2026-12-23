import { Link } from 'react-router-dom';
import PageHero from '../components/PageHero';
import Features from '../components/Features';
import ProductCard from '../components/ProductCard';
import Reveal from '../components/Reveal';
import { useCatalog } from '../hooks/useCatalog';
import { useWishlist } from '../context/WishlistContext';

export default function Wishlist() {
  const { getProductById } = useCatalog();
  const { ids } = useWishlist();
  const items = [...ids].map(getProductById).filter(Boolean);

  return (
    <>
      <PageHero title="Wishlist" current="Wishlist" />
      <section className="shop">
        <div className="container">
          {items.length === 0 ? (
            <div className="empty-state">
              <p>Your wishlist is empty.</p>
              <Link to="/shop" className="btn btn--ghost-gold">Browse products</Link>
            </div>
          ) : (
            <div className="products-grid">
              {items.map((p, i) => (
                <Reveal key={p.id} delay={(i % 4) * 0.08}>
                  <ProductCard product={p} />
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>
      <Features />
    </>
  );
}
