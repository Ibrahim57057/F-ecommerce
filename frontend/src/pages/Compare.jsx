import { Link } from 'react-router-dom';
import PageHero from '../components/PageHero';
import Features from '../components/Features';
import Rating from '../components/ui/Rating';
import { useCompare } from '../context/CompareContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import Reveal from '../components/Reveal';
import { formatPrice } from '../data/products';
import { useCatalog } from '../hooks/useCatalog';

const GROUP_LABELS = {
  general: 'General',
  product: 'Product',
  dimensions: 'Dimensions',
  warranty: 'Warranty',
};

const DEFAULT_IDS = ['asgaard-sofa', 'outdoor-sofa-set'];

export default function Compare() {
  const { products, getProductById, loading } = useCatalog();
  const { ids, add } = useCompare();
  const { addItem } = useCart();
  const { toast } = useToast();

  const productIds = ids.length > 0 ? ids.slice(0, 3) : DEFAULT_IDS;
  const compared = productIds.map(getProductById).filter(Boolean);
  const comparedIdSet = new Set(compared.map((p) => p.id));
  const pickable = products.filter((p) => !comparedIdSet.has(p.id));

  const handlePick = (e) => {
    const id = e.target.value;
    e.target.value = '';
    if (!id) return;
    add(id);
    toast(`${getProductById(id)?.name ?? 'Product'} added to comparison`);
  };

  // merge spec groups/keys across selected products
  const groups = {};
  compared.forEach((p) => {
    Object.entries(p.specs ?? {}).forEach(([group, rows]) => {
      groups[group] = groups[group] ?? { title: GROUP_LABELS[group] ?? group, keys: [] };
      Object.keys(rows).forEach((k) => {
        if (!groups[group].keys.includes(k)) groups[group].keys.push(k);
      });
    });
  });
  const activeGroups = Object.entries(groups).filter(([, g]) => g.keys.length > 0);

  if (loading) {
    return (
      <div className="container" style={{ padding: '80px 0' }}>
        <div className="pcard-skeleton" style={{ maxWidth: 400, margin: '0 auto' }} />
      </div>
    );
  }

  return (
    <>
      <PageHero title="Product Comparison" current="Comparison" />

      <section className="compare">
        <div className="container">
          <Reveal className="compare__note">
            <p>Go to Product page for more Products</p>
            <Link to="/shop" className="compare__view-more">View More</Link>
          </Reveal>

          <Reveal delay={0.1}>
          <div className="compare__table">
            {/* ------------------------- header ------------------------- */}
            <div className="compare__row compare__row--head">
              <div className="compare__label-col">
                <span className="compare__add-product">
                  Add A Product
                  <em>Choose a Product</em>
                </span>
              </div>
              {compared.map((p) => (
                <div className="compare__col" key={p.id}>
                  <div className="compare__product-img">
                    <img src={p.images[0]} alt={p.name} loading="lazy" />
                  </div>
                  <Link to={`/product/${p.id}`} className="compare__product-name">
                    {p.name}
                  </Link>
                  <span className="compare__product-price">{formatPrice(p.price)}</span>
                  <span className="compare__product-rating">
                    <strong>{p.rating}</strong>
                    <Rating value={p.rating} />
                    <em>{p.reviews} Review</em>
                  </span>
                </div>
              ))}
              {Array.from({ length: Math.max(0, 3 - compared.length) }).map((_, i) => (
                <div className="compare__col compare__col--empty" key={`empty-${i}`}>
                  <ProductPicker options={pickable} onPick={handlePick} />
                </div>
              ))}
            </div>

            {/* -------------------------- groups -------------------------- */}
            {activeGroups.map(([group, g]) => (
              <div className="compare__group" key={group}>
                <div className="compare__row compare__row--section">
                  <div className="compare__label-col">
                    <span className="compare__section-title">{g.title}</span>
                  </div>
                  {compared.map(() => <div key={group} className="compare__col" />)}
                </div>

                {g.keys.map((key) => (
                  <div className="compare__row" key={key}>
                    <div className="compare__label-col">
                      <span className="compare__cell-label">{key}</span>
                    </div>
                    {compared.map((p) => (
                      <div className="compare__col" key={p.id}>
                        <span className="compare__cell-value">
                          {p.specs?.[group]?.[key] ?? '—'}
                        </span>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            ))}

            {/* ----------------------- add to cart ----------------------- */}
            <div className="compare__row compare__row--cta">
              <div className="compare__label-col" />
              {compared.map((p) => (
                <div className="compare__col" key={p.id}>
                  <button
                    className="btn btn--outline compare__add-btn"
                    onClick={() => {
                      addItem(p);
                      toast(`${p.name} added to cart`);
                    }}
                  >
                    Add To Cart
                  </button>
                </div>
              ))}
            </div>
          </div>
          </Reveal>
        </div>
      </section>

      <Features />
    </>
  );
}

function ProductPicker({ options, onPick }) {
  return (
    <div className="compare__picker-wrap">
      <span className="compare__add-product">
        Add A Product
        <em>Choose a Product</em>
      </span>
      <select
        className="compare__picker"
        value=""
        onChange={onPick}
        aria-label="Choose a product to compare"
      >
        <option value="" disabled>
          Select product…
        </option>
        {options.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name}
          </option>
        ))}
      </select>
    </div>
  );
}
