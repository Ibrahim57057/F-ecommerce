import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import PageHero from '../components/PageHero';
import Features from '../components/Features';
import Reveal from '../components/Reveal';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { endpoints } from '../api/client';
import { formatPrice } from '../data/products';
import AdminProducts from './AdminProducts';
import AdminUsers from './AdminUsers';

const STATUS_COLOR = {
  pending: 'var(--gray-3)',
  processing: '#b88e2f',
  shipped: '#3a6ea5',
  delivered: 'var(--green)',
  cancelled: 'var(--red)',
};

const ORDER_STATUSES = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

export default function AdminOrders() {
  const { user, isLoggedIn, isAdmin, authLoading } = useAuth();
  const { toast } = useToast();
  const [orders, setOrders] = useState(null);
  const [tab, setTab] = useState('orders'); // 'orders' | 'products' | 'users'

  useEffect(() => {
    if (!isAdmin) return;
    endpoints
      .adminOrders()
      .then((json) => setOrders(json.data.orders))
      .catch((err) => {
        setOrders([]);
        toast(err.message || 'Could not load orders');
      });
  }, [isAdmin]); // eslint-disable-line react-hooks/exhaustive-deps

  const changeStatus = async (order, status) => {
    try {
      await endpoints.updateOrderStatus(order._id, { status });
      setOrders((os) => os.map((o) => (o._id === order._id ? { ...o, status } : o)));
      toast(`Order #${order._id.slice(-6).toUpperCase()} → ${status}`);
    } catch (err) {
      toast(err.message || 'Could not update status');
    }
  };

  const togglePaid = async (order) => {
    const paymentStatus = order.paymentStatus === 'paid' ? 'unpaid' : 'paid';
    try {
      await endpoints.updateOrderStatus(order._id, { paymentStatus });
      setOrders((os) =>
        os.map((o) => (o._id === order._id ? { ...o, paymentStatus } : o)),
      );
      toast(`Order #${order._id.slice(-6).toUpperCase()} marked ${paymentStatus}`);
    } catch (err) {
      toast(err.message || 'Could not update payment status');
    }
  };

  if (authLoading) {
    return (
      <>
        <PageHero title="Admin" current="Admin" />
        <section className="shop"><div className="container"><div className="pcard-skeleton" style={{ height: 200 }} /></div></section>
      </>
    );
  }

  if (!isLoggedIn || !isAdmin) {
    return <Navigate to="/account" replace />;
  }

  return (
    <>
      <PageHero title="Admin" current={`Admin · ${user?.email}`} />
      <section className="shop">
        <div className="container" style={{ maxWidth: 980 }}>
          <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
            {[['orders', 'Orders'], ['products', 'Products'], ['users', 'Users']].map(([t, label]) => (
              <button
                key={t}
                type="button"
                className={`pd-tab ${tab === t ? 'is-active' : ''}`}
                style={{ fontSize: 18, paddingBottom: 6 }}
                onClick={() => setTab(t)}
              >
                {label}
              </button>
            ))}
          </div>

          {tab === 'products' ? (
            <AdminProducts />
          ) : tab === 'users' ? (
            <AdminUsers />
          ) : orders === null ? (
            <div className="pcard-skeleton" style={{ height: 240 }} />
          ) : orders.length === 0 ? (
            <div className="empty-state">
              <p>No orders yet.</p>
              <Link to="/shop" className="btn btn--ghost-gold">Browse products</Link>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: 14 }}>
              {orders.map((o) => (
                <Reveal key={o._id} className="contact__card" style={{ padding: 22 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
                    <div>
                      <strong>Order #{o._id.slice(-6).toUpperCase()}</strong>
                      <span style={{ color: 'var(--gray-3)', fontSize: 14, marginLeft: 10 }}>
                        {new Date(o.createdAt).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </span>
                    </div>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                      <span
                        className="badge"
                        style={{
                          background: o.paymentStatus === 'paid' ? 'var(--green)' : '#b88e2f',
                          color: '#fff',
                        }}
                      >
                        {o.paymentStatus === 'paid' ? 'Paid' : 'Unpaid'}
                      </span>
                      {o.paymentMethod !== 'Flutterwave' && (
                        <button
                          type="button"
                          className="btn btn--ghost btn--sm"
                          onClick={() => togglePaid(o)}
                        >
                          {o.paymentStatus === 'paid' ? 'Mark unpaid' : 'Mark paid'}
                        </button>
                      )}
                      <span
                        className="badge"
                        style={{ background: STATUS_COLOR[o.status] ?? 'var(--gray-3)', color: '#fff' }}
                      >
                        {o.status}
                      </span>
                      <select
                        className="field__select"
                        style={{ width: 'auto', padding: '4px 8px', fontSize: 13 }}
                        value={o.status}
                        onChange={(e) => changeStatus(o, e.target.value)}
                      >
                        {ORDER_STATUSES.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <p style={{ color: 'var(--gray-2)', fontSize: 14, marginBottom: 8 }}>
                    <strong>Customer:</strong> {o.user?.name} ({o.user?.email})
                    {o.shipping?.phone ? ` · ${o.shipping.phone}` : ''}
                  </p>
                  <p style={{ color: 'var(--gray-2)', fontSize: 14, marginBottom: 8 }}>
                    <strong>Ship to:</strong> {o.shipping?.fullName}, {o.shipping?.address}, {o.shipping?.city}, {o.shipping?.country}
                  </p>
                  <p style={{ color: 'var(--gray-2)', fontSize: 14, marginBottom: 8 }}>
                    <strong>Items:</strong> {o.items.map((i) => `${i.name} × ${i.qty}`).join(', ')}
                  </p>
                  <p style={{ color: 'var(--gray-2)', fontSize: 14, marginBottom: 12 }}>
                    <strong>Payment:</strong> {o.paymentMethod}
                    {o.currency ? ` (${o.currency})` : ''}
                    {o.txRef ? ` · ref ${o.txRef}` : ''}
                    {o.flwTransactionId ? ` · flw #${o.flwTransactionId}` : ''}
                  </p>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ color: 'var(--gray-3)', fontSize: 14 }}>{o.paymentMethod}</span>
                    <strong>{formatPrice(o.total)}</strong>
                  </div>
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
