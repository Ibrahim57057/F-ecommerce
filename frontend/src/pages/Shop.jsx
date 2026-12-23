import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import PageHero from '../components/PageHero';
import Features from '../components/Features';
import ProductCard from '../components/ProductCard';
import Pagination from '../components/Pagination';
import Reveal from '../components/Reveal';
import { formatPrice } from '../data/products';
import { useCatalog } from '../hooks/useCatalog';
import { IconFilter, IconGrid, IconList, IconSearch } from '../components/ui/icons';

const PER_PAGE_OPTIONS = [12, 16, 24];
const SORT_OPTIONS = [
  { value: 'default', label: 'Default' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'name', label: 'Name: A to Z' },
];

export default function Shop() {
  const { products, loading, error } = useCatalog();
  const [searchParams] = useSearchParams();
  const urlQuery = searchParams.get('q') ?? '';
  const urlCat = searchParams.get('cat') ?? '';

  const [category, setCategory] = useState(urlCat || 'All');
  const [sort, setSort] = useState('default');
  const [perPage, setPerPage] = useState(16);
  const [page, setPage] = useState(1);
  const [view, setView] = useState('grid');
  const [query, setQuery] = useState(urlQuery);

  // sync the toolbar search box when the header search navigates here with ?q=
  // (adjust-state-during-render pattern — no effect needed)
  const [prevUrlQuery, setPrevUrlQuery] = useState(urlQuery);
  const [prevUrlCat, setPrevUrlCat] = useState(urlCat);
  if (prevUrlQuery !== urlQuery || prevUrlCat !== urlCat) {
    setPrevUrlQuery(urlQuery);
    setPrevUrlCat(urlCat);
    setQuery(urlQuery);
    setCategory(urlCat || 'All');
    setPage(1);
  }

  const categories = useMemo(
    () => ['All', ...new Set(products.map((p) => p.category))],
    [products],
  );

  // filtering + sorting memoized off raw catalog
  const filtered = useMemo(() => {
    let list = products;
    if (category !== 'All') list = list.filter((p) => p.category === category);
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.desc.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q),
      );
    }
    switch (sort) {
      case 'price-asc':
        list = [...list].sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        list = [...list].sort((a, b) => b.price - a.price);
        break;
      case 'name':
        list = [...list].sort((a, b) => a.name.localeCompare(b.name));
        break;
      default:
        break;
    }
    return list;
  }, [category, sort, query, products]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  // clamp page into range during render (no effect needed)
  const safePage = Math.min(page, totalPages);

  const pageItems = useMemo(() => {
    const start = (safePage - 1) * perPage;
    return filtered.slice(start, start + perPage);
  }, [filtered, safePage, perPage]);

  const rangeStart = filtered.length === 0 ? 0 : (safePage - 1) * perPage + 1;
  const rangeEnd = Math.min(safePage * perPage, filtered.length);

  return (
    <>
      <PageHero title="Shop" current="Shop" />

      <section className="shop">
        <div className="container">
          {/* ------------------------- Toolbar ------------------------- */}
          <Reveal className="shop__toolbar">
            <div className="shop__toolbar-left">
              <div className="shop__filter">
                <IconFilter size={22} />
                <select
                  className="shop__filter-select"
                  value={category}
                  onChange={(e) => {
                    setCategory(e.target.value);
                    setPage(1);
                  }}
                  aria-label="Filter by category"
                >
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {c === 'All' ? 'Filter' : c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="shop__search">
                <IconSearch size={18} />
                <input
                  type="search"
                  placeholder="Search products"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setPage(1);
                  }}
                />
              </div>
            </div>

            <div className="shop__toolbar-right">
              <span className="shop__view-toggle">
                <button
                  className={view === 'grid' ? 'is-active' : ''}
                  onClick={() => setView('grid')}
                  aria-label="Grid view"
                >
                  <IconGrid size={22} />
                </button>
                <button
                  className={view === 'list' ? 'is-active' : ''}
                  onClick={() => setView('list')}
                  aria-label="List view"
                >
                  <IconList size={22} />
                </button>
              </span>

              <span className="shop__divider" />

              <span className="shop__count">
                Showing {rangeStart}–{rangeEnd} of {filtered.length} results
              </span>

              <label className="shop__per-page">
                Show
                <select
                  value={perPage}
                  onChange={(e) => {
                    setPerPage(Number(e.target.value));
                    setPage(1);
                  }}
                >
                  {PER_PAGE_OPTIONS.map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </label>

              <label className="shop__sort">
                Sort by
                <select value={sort} onChange={(e) => setSort(e.target.value)}>
                  {SORT_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </Reveal>

          {/* -------------------------- Grid --------------------------- */}
          {loading ? (
            <div className="products-grid shop__grid">
              {Array.from({ length: perPage }).map((_, i) => (
                <div key={i} className="pcard-skeleton" aria-hidden="true" />
              ))}
            </div>
          ) : error ? (
            <div className="empty-state">
              <p>Couldn't load products — {error}. Make sure the API is running.</p>
            </div>
          ) : pageItems.length === 0 ? (
            <div className="empty-state">
              <p>No products match your filters.</p>
            </div>
          ) : view === 'grid' ? (
            <div className="products-grid shop__grid">
              {pageItems.map((p, i) => (
                <Reveal key={p.id} delay={(i % 4) * 0.06}>
                  <ProductCard product={p} />
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="shop__list">
              {pageItems.map((p, i) => (
                <Reveal key={p.id} delay={Math.min(i, 6) * 0.05}>
                  <ListRow product={p} />
                </Reveal>
              ))}
            </div>
          )}

          <Reveal>
            <Pagination
              page={safePage}
              totalPages={totalPages}
              onChange={setPage}
            />
          </Reveal>
        </div>
      </section>

      <Features />
    </>
  );
}

function ListRow({ product }) {
  return (
    <article className="list-row">
      <div className="list-row__media">
        <img src={product.images[0]} alt={product.name} loading="lazy" />
      </div>
      <div className="list-row__info">
        <h3>{product.name}</h3>
        <p>{product.desc}</p>
        <p className="list-row__price">{formatPrice(product.price)}</p>
      </div>
      <Link className="btn btn--ghost-gold list-row__cta" to={`/product/${product.id}`}>
        View
      </Link>
    </article>
  );
}
