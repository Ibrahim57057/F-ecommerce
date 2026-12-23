import { useEffect, useState } from 'react';
import { endpoints, API_ORIGIN } from '../api/client';
import { useToast } from '../context/ToastContext';
import { formatPrice } from '../data/products';

const CATEGORIES = ['Chairs', 'Sofas', 'Tables', 'Lighting', 'Decor', 'Bedroom'];
const BADGES = ['new', 'discount'];

const emptyForm = {
  id: '',
  name: '',
  category: 'Chairs',
  price: '',
  oldPrice: '',
  badge: '',
  desc: '',
  images: '',
  colors: '',
  tags: '',
};

const toForm = (p) => ({
  id: p.id,
  name: p.name,
  category: p.category,
  price: p.price,
  oldPrice: p.oldPrice ?? '',
  badge: p.badge ?? '',
  desc: p.desc || '',
  images: (p.images || []).join(', '),
  colors: (p.colors || []).join(', '),
  tags: p.tags || '',
});

const toPayload = (f) => ({
  id: f.id.trim(),
  name: f.name.trim(),
  category: f.category,
  price: Number(f.price),
  oldPrice: f.oldPrice === '' ? null : Number(f.oldPrice),
  badge: f.badge || null,
  desc: f.desc,
  images: f.images.split(',').map((s) => s.trim()).filter(Boolean),
  colors: f.colors.split(',').map((s) => s.trim()).filter(Boolean),
  tags: f.tags,
});

export default function AdminProducts() {
  const { toast } = useToast();
  const [products, setProducts] = useState(null);
  const [editing, setEditing] = useState(null); // product id being edited, 'new' for create
  const [form, setForm] = useState(emptyForm);
  const [busy, setBusy] = useState(false);

  const load = () =>
    endpoints
      .adminProducts()
      .then((json) => setProducts(json.data))
      .catch((err) => {
        setProducts([]);
        toast(err.message || 'Could not load products');
      });

  useEffect(() => {
    load();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const startCreate = () => {
    setForm(emptyForm);
    setEditing('new');
  };

  const startEdit = (p) => {
    setForm(toForm(p));
    setEditing(p.id);
  };

  const save = async (e) => {
    e.preventDefault();
    if (busy) return;
    if (!form.id.trim() || !form.name.trim() || form.price === '') {
      toast('ID, name and price are required');
      return;
    }
    setBusy(true);
    try {
      const payload = toPayload(form);
      if (editing === 'new') {
        await endpoints.createProduct(payload);
        toast('Product created');
      } else {
        await endpoints.updateProduct(editing, payload);
        toast('Product updated');
      }
      setEditing(null);
      await load();
    } catch (err) {
      toast(err.message || 'Could not save product');
    } finally {
      setBusy(false);
    }
  };

  const toggleActive = async (p) => {
    try {
      await endpoints.updateProduct(p.id, { active: !p.active });
      toast(`${p.name} ${p.active ? 'deactivated' : 'activated'}`);
      await load();
    } catch (err) {
      toast(err.message || 'Could not update product');
    }
  };

  const remove = async (p) => {
    if (!window.confirm(`Remove "${p.name}"? It will be hidden from the shop (orders keep their snapshot).`)) return;
    try {
      await endpoints.deleteProduct(p.id);
      toast('Product removed');
      await load();
    } catch (err) {
      toast(err.message || 'Could not remove product');
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
        <p style={{ color: 'var(--gray-3)', fontSize: 14 }}>
          {products ? `${products.length} products` : 'Loading…'}
        </p>
        <button className="btn btn--gold-fill" onClick={startCreate} disabled={editing === 'new'}>
          + Add product
        </button>
      </div>

      {editing === 'new' && (
        <ProductForm form={form} set={set} onSubmit={save} onCancel={() => setEditing(null)} busy={busy} isNew />
      )}

      {products === null ? (
        <div className="pcard-skeleton" style={{ height: 200 }} />
      ) : products.length === 0 ? (
        <div className="empty-state"><p>No products found.</p></div>
      ) : (
        <div style={{ display: 'grid', gap: 10 }}>
          {products.map((p) => (
            <div key={p._id} className="contact__card" style={{ padding: 16, display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
              {p.images?.[0] && (
                <img
                  src={p.images[0].startsWith('http') ? p.images[0] : `${API_ORIGIN}${p.images[0]}`}
                  alt=""
                  loading="lazy"
                  style={{ width: 52, height: 52, objectFit: 'cover', borderRadius: 8 }}
                />
              )}
              <div style={{ flex: 1, minWidth: 180 }}>
                <strong>{p.name}</strong>
                <span style={{ color: 'var(--gray-3)', fontSize: 13, marginLeft: 8 }}>{p.category}</span>
                <div style={{ fontSize: 13, color: 'var(--gray-3)', marginTop: 2 }}>
                  {formatPrice(p.price)}
                  {p.oldPrice ? ` ~~${formatPrice(p.oldPrice)}~~` : ''}
                  {p.badge ? ` · ${p.badge}` : ''}
                </div>
              </div>
              <span
                className="badge"
                style={{ background: p.active ? 'var(--green)' : 'var(--gray-3)', color: '#fff' }}
              >
                {p.active ? 'active' : 'hidden'}
              </span>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button className="btn btn--ghost-gold" style={{ padding: '6px 12px', fontSize: 13 }} onClick={() => startEdit(p)}>
                  Edit
                </button>
                <button className="btn btn--ghost-gold" style={{ padding: '6px 12px', fontSize: 13 }} onClick={() => toggleActive(p)}>
                  {p.active ? 'Hide' : 'Show'}
                </button>
                <button className="btn btn--ghost-gold" style={{ padding: '6px 12px', fontSize: 13, color: 'var(--red, #c0392b)' }} onClick={() => remove(p)}>
                  Delete
                </button>
              </div>
              {editing === p.id && (
                <div style={{ width: '100%' }}>
                  <ProductForm form={form} set={set} onSubmit={save} onCancel={() => setEditing(null)} busy={busy} />
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ProductForm({ form, set, onSubmit, onCancel, busy, isNew }) {
  return (
    <form className="contact__card" style={{ padding: 20, marginBottom: 14 }} onSubmit={onSubmit}>
      <h3 style={{ marginBottom: 14 }}>{isNew ? 'New product' : `Edit: ${form.name}`}</h3>
      <div className="checkout__row">
        <label className="field">
          <span className="field__label">ID (slug, unique)</span>
          <input className="field__input" value={form.id} onChange={set('id')} required disabled={!isNew} placeholder="e.g. nordic-chair" />
        </label>
        <label className="field">
          <span className="field__label">Name</span>
          <input className="field__input" value={form.name} onChange={set('name')} required />
        </label>
      </div>
      <div className="checkout__row">
        <label className="field">
          <span className="field__label">Category</span>
          <select className="field__select" value={form.category} onChange={set('category')}>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
        <label className="field">
          <span className="field__label">Badge</span>
          <select className="field__select" value={form.badge} onChange={set('badge')}>
            <option value="">None</option>
            {BADGES.map((b) => <option key={b}>{b}</option>)}
          </select>
        </label>
      </div>
      <div className="checkout__row">
        <label className="field">
          <span className="field__label">Price</span>
          <input className="field__input" type="number" min="0" step="0.01" value={form.price} onChange={set('price')} required />
        </label>
        <label className="field">
          <span className="field__label">Old price (optional)</span>
          <input className="field__input" type="number" min="0" step="0.01" value={form.oldPrice} onChange={set('oldPrice')} />
        </label>
      </div>
      <label className="field">
        <span className="field__label">Description</span>
        <textarea className="field__textarea" value={form.desc} onChange={set('desc')} />
      </label>
      <label className="field">
        <span className="field__label">Images (comma-separated paths/URLs)</span>
        <input className="field__input" value={form.images} onChange={set('images')} placeholder="/products/image1.webp, /products/image2.webp" />
      </label>
      <div className="checkout__row">
        <label className="field">
          <span className="field__label">Colors (comma-separated)</span>
          <input className="field__input" value={form.colors} onChange={set('colors')} placeholder="Brown, Beige" />
        </label>
        <label className="field">
          <span className="field__label">Tags</span>
          <input className="field__input" value={form.tags} onChange={set('tags')} />
        </label>
      </div>
      <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
        <button type="submit" className="btn btn--gold-fill" disabled={busy}>
          {busy ? 'Saving…' : isNew ? 'Create product' : 'Save changes'}
        </button>
        <button type="button" className="btn btn--ghost-gold" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
