import { useEffect, useMemo, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { formatPrice } from '../data/products';
import { useCatalog } from '../hooks/useCatalog';
import { useAuth } from '../context/AuthContext';
import logo from '../assets/meubel-house-logos05.webp';
import { IconSearch, IconUser, IconHeart, IconCart, IconClose, IconChevronRight } from './ui/icons';

const NAV = [
  { to: '/', label: 'Home', end: true },
  { to: '/shop', label: 'Shop', mega: true },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export default function Header() {
  const { totalItems, openCart } = useCart();
  const { ids } = useWishlist();
  const { user } = useAuth();
  const { products } = useCatalog();
  const [menuOpen, setMenuOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  // compact the bar once the page scrolls
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // live suggestions — memoized filter over the catalog
  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return products
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q),
      )
      .slice(0, 5);
  }, [query, products]);

  // mega-menu: each category with a representative product image
  const categories = useMemo(() => {
    const seen = new Map();
    for (const p of products) {
      if (!seen.has(p.category)) seen.set(p.category, p);
    }
    return [...seen.entries()].map(([name, p]) => ({
      name,
      image: p.images?.[0],
      count: products.filter((x) => x.category === name).length,
    }));
  }, [products]);

  const goToProduct = (id) => {
    navigate(`/product/${id}`);
    setSearchOpen(false);
    setQuery('');
  };

  const submitSearch = (e) => {
    e.preventDefault();
    const q = query.trim();
    navigate(q ? `/shop?q=${encodeURIComponent(q)}` : '/shop');
    setSearchOpen(false);
    setQuery('');
  };

  return (
    <>
      <div className="announce" aria-hidden="true">
        <span>Free shipping on orders over $150</span>
        <span className="announce__dot">✦</span>
        <span>2-year warranty on every piece</span>
        <span className="announce__dot">✦</span>
        <span>24/7 customer support</span>
      </div>

      <header className={`site-header${scrolled ? ' is-scrolled' : ''}`}>
        <div className="container site-header__inner">
          <button
            className="site-header__burger"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
          >
            {menuOpen ? <IconClose size={22} /> : <span className="burger-lines" />}
          </button>

          <Link to="/" className="site-header__logo">
            <img src={logo} alt="Furniro" />
            <span>Furniro</span>
          </Link>

          <nav className={`site-header__nav ${menuOpen ? 'is-open' : ''}`}>
            {NAV.map((item) =>
              item.mega ? (
                <div
                  key={item.label}
                  className={`site-header__item${megaOpen ? ' is-open' : ''}`}
                  onMouseEnter={() => setMegaOpen(true)}
                  onMouseLeave={() => setMegaOpen(false)}
                >
                  <NavLink
                    to={item.to}
                    className={({ isActive }) =>
                      `site-header__link ${isActive ? 'is-active' : ''}`
                    }
                    onClick={() => {
                      setMenuOpen(false);
                      setMegaOpen(false);
                    }}
                  >
                    {item.label}
                  </NavLink>
                  <button
                    className="site-header__caret"
                    onClick={() => setMegaOpen((v) => !v)}
                    aria-label="Toggle categories"
                    aria-expanded={megaOpen}
                  >
                    <IconChevronRight size={16} />
                  </button>

                  <div className="site-header__mega">
                    <div className="site-header__mega-grid">
                      {categories.map((c) => (
                        <Link
                          key={c.name}
                          to={`/shop?cat=${encodeURIComponent(c.name)}`}
                          className="site-header__mega-card"
                          onClick={() => {
                            setMenuOpen(false);
                            setMegaOpen(false);
                          }}
                        >
                          {c.image && <img src={c.image} alt="" loading="lazy" />}
                          <span className="site-header__mega-name">{c.name}</span>
                          <span className="site-header__mega-count">
                            {c.count} {c.count === 1 ? 'piece' : 'pieces'}
                          </span>
                        </Link>
                      ))}
                    </div>
                    <Link
                      to="/shop"
                      className="site-header__mega-all"
                      onClick={() => {
                        setMenuOpen(false);
                        setMegaOpen(false);
                      }}
                    >
                      View all products <IconChevronRight size={16} />
                    </Link>
                  </div>
                </div>
              ) : (
                <NavLink
                  key={item.label}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `site-header__link ${isActive ? 'is-active' : ''}`
                  }
                  onClick={() => setMenuOpen(false)}
                >
                  {item.label}
                </NavLink>
              ),
            )}
          </nav>

          <div className="site-header__actions">
            <button
              className={`site-header__icon ${searchOpen ? 'is-active' : ''}`}
              title="Search"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="Search"
              aria-expanded={searchOpen}
            >
              <IconSearch size={22} />
            </button>
            <Link
              to="/account"
              className={`site-header__icon${user ? ' is-logged-in' : ''}`}
              title={user ? `${user.name} — Account` : 'Account'}
              aria-label="Account"
            >
              <IconUser size={22} />
              {user && <span className="site-header__user-dot" aria-hidden="true" />}
            </Link>
            <Link to="/wishlist" className="site-header__icon" title="Wishlist" aria-label="Wishlist">
              <IconHeart size={22} />
              {ids.size > 0 && <span className="site-header__count">{ids.size}</span>}
            </Link>
            <button className="site-header__icon" title="Cart" aria-label="Open cart" onClick={openCart}>
              <IconCart size={24} />
              {totalItems > 0 && <span className="site-header__count">{totalItems}</span>}
            </button>
          </div>
        </div>

        {searchOpen && (
          <div
            className="site-header__searchwrap"
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget)) {
                setSearchOpen(false);
              }
            }}
          >
            <form className="site-header__searchbar" onSubmit={submitSearch} role="search">
              <IconSearch size={20} />
              <input
                type="search"
                autoFocus
                placeholder="Search products..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') setSearchOpen(false);
                }}
                role="combobox"
                aria-expanded={suggestions.length > 0}
                aria-controls="search-suggestions"
              />
              <button type="submit" className="site-header__searchbar-btn">
                Search
              </button>
            </form>

            {suggestions.length > 0 && (
              <ul className="search-suggestions" id="search-suggestions" role="listbox">
                {suggestions.map((p) => (
                  <li key={p.id}>
                    <button
                      type="button"
                      className="search-suggestions__item"
                      onClick={() => goToProduct(p.id)}
                      role="option"
                      aria-selected="false"
                    >
                      <img src={p.images[0]} alt="" loading="lazy" />
                      <span className="search-suggestions__name">{p.name}</span>
                      <span className="search-suggestions__price">
                        {formatPrice(p.price)}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </header>
    </>
  );
}
