import { useEffect, useState } from 'react';
import { endpoints, API_ORIGIN } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatPrice } from '../data/products';

export default function AdminUsers() {
  const { toast } = useToast();
  const { user: me } = useAuth();
  const [users, setUsers] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const load = () =>
    endpoints
      .adminUsers()
      .then((json) => setUsers(json.data.users))
      .catch((err) => {
        setUsers([]);
        toast(err.message || 'Could not load users');
      });

  useEffect(() => {
    load();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const remove = async (u) => {
    if (!window.confirm(
      `Delete ${u.name} (${u.email})?\n\nThis permanently removes their account, orders, reviews and sessions.`,
    )) return;
    setBusyId(u._id);
    try {
      await endpoints.deleteUser(u._id);
      toast(`${u.email} deleted`);
      await load();
    } catch (err) {
      toast(err.message || 'Could not delete user');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div>
      <p style={{ color: 'var(--gray-3)', fontSize: 14, marginBottom: 16 }}>
        {users ? `${users.length} registered users` : 'Loading…'}
      </p>

      {users === null ? (
        <div className="pcard-skeleton" style={{ height: 200 }} />
      ) : users.length === 0 ? (
        <div className="empty-state"><p>No users found.</p></div>
      ) : (
        <div style={{ display: 'grid', gap: 10 }}>
          {users.map((u) => {
            const isSelf = u._id === me?._id;
            return (
              <div key={u._id} className="contact__card" style={{ padding: 16, display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
                {u.photo ? (
                  <img
                    src={u.photo.startsWith('http') ? u.photo : `${API_ORIGIN}${u.photo}`}
                    alt=""
                    loading="lazy"
                    style={{ width: 44, height: 44, borderRadius: '50%', objectFit: 'cover' }}
                  />
                ) : (
                  <span style={{
                    width: 44, height: 44, borderRadius: '50%', flexShrink: 0,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    background: 'var(--gold, #b88e2f)', color: '#fff', fontWeight: 700,
                  }}>
                    {(u.name || '?').charAt(0).toUpperCase()}
                  </span>
                )}
                <div style={{ flex: 1, minWidth: 200 }}>
                  <strong>{u.name}</strong>
                  {isSelf && <span style={{ color: 'var(--gray-3)', fontSize: 12, marginLeft: 8 }}>(you)</span>}
                  <div style={{ fontSize: 13, color: 'var(--gray-3)' }}>
                    {u.email}
                    {u.phone ? ` · ${u.phone}` : ''}
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--gray-3)', marginTop: 2 }}>
                    {u.orderCount} order{u.orderCount === 1 ? '' : 's'} · {formatPrice(u.totalSpent)} spent
                    {' · '}joined {new Date(u.createdAt).toLocaleDateString()}
                    {!u.emailVerified ? ' · unverified email' : ''}
                  </div>
                </div>
                <span
                  className="badge"
                  style={{ background: u.role === 'admin' ? '#3a6ea5' : 'var(--gray-3)', color: '#fff' }}
                >
                  {u.role}
                </span>
                {!isSelf && (
                  <button
                    className="btn btn--ghost-gold"
                    style={{ padding: '6px 12px', fontSize: 13, color: 'var(--red, #c0392b)' }}
                    onClick={() => remove(u)}
                    disabled={busyId === u._id}
                  >
                    {busyId === u._id ? 'Deleting…' : 'Delete'}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
