import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import PageHero from '../components/PageHero';
import Features from '../components/Features';
import Reveal from '../components/Reveal';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { endpoints, API_ORIGIN } from '../api/client';
import { formatPrice } from '../data/products';

const STATUS_COLOR = {
  pending: 'var(--gray-3)',
  processing: '#b88e2f',
  shipped: '#3a6ea5',
  delivered: 'var(--green)',
  cancelled: 'var(--red)',
};

export default function Account() {
  const { user, isLoggedIn, authLoading, login, login2fa, signup, logout, refreshUser } = useAuth();
  const { toast } = useToast();
  const [mode, setMode] = useState('login');
  const [busy, setBusy] = useState(false);
  const [orders, setOrders] = useState(null);
  const [twoFactor, setTwoFactor] = useState(null); // { twoFactorToken } when login requires a code
  const [code, setCode] = useState('');

  useEffect(() => {
    if (!isLoggedIn) {
      setOrders(null);
      return;
    }
    endpoints
      .myOrders()
      .then((json) => setOrders(json.data.orders))
      .catch(() => setOrders([]));
  }, [isLoggedIn]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (busy) return;
    const fd = new FormData(e.target);
    const data = Object.fromEntries(fd.entries());
    setBusy(true);
    try {
      if (mode === 'login') {
        const res = await login(data.email, data.password);
        if (res?.requires2FA) {
          setTwoFactor({ twoFactorToken: res.twoFactorToken });
        } else {
          toast('Welcome back!');
        }
      } else {
        if (data.password !== data.passwordConfirm) {
          toast('Passwords do not match');
          setBusy(false);
          return;
        }
        await signup({
          name: data.name,
          email: data.email,
          password: data.password,
          passwordConfirm: data.passwordConfirm,
          phone: data.phone,
        });
        // optional profile photo — uploaded right after the account exists
        if (data.photo instanceof File && data.photo.size > 0) {
          try {
            const fd = new FormData();
            fd.append('photo', data.photo);
            await endpoints.updatePhoto(fd);
            await refreshUser();
          } catch {
            toast('Account created, but the photo could not be uploaded');
          }
        }
        toast('Account created — welcome to Furniro!');
      }
    } catch (err) {
      toast(err.message || 'Something went wrong');
    } finally {
      setBusy(false);
    }
  };

  const handle2faSubmit = async (e) => {
    e.preventDefault();
    if (busy || !twoFactor) return;
    setBusy(true);
    try {
      await login2fa(twoFactor.twoFactorToken, code.trim());
      setTwoFactor(null);
      setCode('');
      toast('Welcome back!');
    } catch (err) {
      toast(err.message || 'Invalid code');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHero title="Account" current="Account" />
      <section className="shop">
        <div className="container">
          {authLoading ? (
            <div className="pcard-skeleton" style={{ maxWidth: 560, margin: '0 auto' }} />
          ) : isLoggedIn ? (
            <LoggedInView
              user={user}
              orders={orders}
              onLogout={() => {
                logout();
                toast('You have been signed out');
              }}
              onUserChange={refreshUser}
            />
          ) : twoFactor ? (
            <Reveal style={{ maxWidth: 480, margin: '0 auto' }}>
              <div className="contact__card">
                <h2 style={{ fontSize: 24, marginBottom: 8 }}>Two-factor authentication</h2>
                <p style={{ color: 'var(--gray-3)', marginBottom: 24, fontSize: 14 }}>
                  Enter the 6-digit code from your authenticator app to finish signing in.
                </p>
                <form className="contact__form" onSubmit={handle2faSubmit}>
                  <label className="field">
                    <span className="field__label">Authentication code</span>
                    <input
                      className="field__input"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      placeholder="123456"
                      maxLength={6}
                      required
                      value={code}
                      onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                      style={{ letterSpacing: 6, textAlign: 'center', fontSize: 20 }}
                    />
                  </label>
                  <button type="submit" className="btn btn--gold-fill contact__submit" disabled={busy}>
                    {busy ? 'Verifying…' : 'Verify & sign in'}
                  </button>
                  <button
                    type="button"
                    className="btn btn--ghost-gold"
                    style={{ width: '100%' }}
                    onClick={() => { setTwoFactor(null); setCode(''); }}
                  >
                    ← Back
                  </button>
                </form>
              </div>
            </Reveal>
          ) : (
            <Reveal style={{ maxWidth: 560, margin: '0 auto' }}>
              <div className="contact__card">
                <div style={{ display: 'flex', gap: 8, marginBottom: 28 }}>
                  {['login', 'register'].map((m) => (
                    <button
                      key={m}
                      type="button"
                      className={`pd-tab ${mode === m ? 'is-active' : ''}`}
                      style={{ fontSize: 18, paddingBottom: 6 }}
                      onClick={() => setMode(m)}
                    >
                      {m === 'login' ? 'Sign In' : 'Register'}
                    </button>
                  ))}
                </div>

                <form className="contact__form" onSubmit={handleSubmit}>
                  {mode === 'register' && (
                    <>
                      <label className="field">
                        <span className="field__label">Full name</span>
                        <input name="name" className="field__input" placeholder="Jane Doe" required autoComplete="name" />
                      </label>
                      <label className="field">
                        <span className="field__label">Phone number</span>
                        <input
                          name="phone"
                          className="field__input"
                          type="tel"
                          placeholder="+94 77 123 4567"
                          required
                          autoComplete="tel"
                        />
                      </label>
                      <label className="field">
                        <span className="field__label">Profile photo (optional)</span>
                        <input
                          name="photo"
                          className="field__input"
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/gif"
                        />
                      </label>
                    </>
                  )}
                  <label className="field">
                    <span className="field__label">Email address</span>
                    <input name="email" className="field__input" type="email" placeholder="you@example.com" required autoComplete="email" />
                  </label>
                  <label className="field">
                    <span className="field__label">Password</span>
                    <input
                      name="password"
                      className="field__input"
                      type="password"
                      placeholder={
                        mode === 'login'
                          ? 'Your password'
                          : 'Capital first, 8+ chars, one special (@ # $ …)'
                      }
                      required
                      minLength={mode === 'register' ? 8 : undefined}
                      pattern={
                        mode === 'register'
                          ? '^(?=.*[^A-Za-z0-9\\s])[A-Z][\\s\\S]{7,}$'
                          : undefined
                      }
                      title={
                        mode === 'register'
                          ? 'Must start with a capital letter, be at least 8 characters, and contain a special character (@ # $ …)'
                          : undefined
                      }
                      autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    />
                  </label>
                  {mode === 'register' && (
                    <label className="field">
                      <span className="field__label">Confirm password</span>
                      <input
                        name="passwordConfirm"
                        className="field__input"
                        type="password"
                        placeholder="Repeat your password"
                        required
                        minLength={8}
                        pattern="^(?=.*[^A-Za-z0-9\s])[A-Z][\s\S]{7,}$"
                        title="Must start with a capital letter, be at least 8 characters, and contain a special character (@ # $ …)"
                        autoComplete="new-password"
                      />
                    </label>
                  )}
                  {mode === 'login' && (
                    <div style={{ textAlign: 'right', marginTop: -8 }}>
                      <Link
                        to="/forgot-password"
                        style={{ fontSize: 14, color: 'var(--primary)' }}
                      >
                        Forgot password?
                      </Link>
                    </div>
                  )}
                  <button
                    type="submit"
                    className="btn btn--gold-fill contact__submit"
                    disabled={busy}
                  >
                    {busy ? 'Please wait…' : mode === 'login' ? 'Sign In' : 'Create Account'}
                  </button>
                </form>
              </div>
            </Reveal>
          )}
        </div>
      </section>
      <Features />
    </>
  );
}

/* ------------------------------------------------------------------ */

function LoggedInView({ user, orders, onLogout, onUserChange }) {
  return (
    <div style={{ maxWidth: 760, margin: '0 auto' }}>
      <Reveal className="contact__card" style={{ marginBottom: 28 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, minWidth: 0 }}>
            <AvatarUpload user={user} onSaved={onUserChange} />
            <div>
            <h2 style={{ fontSize: 26, marginBottom: 6 }}>Hello, {user.name} 👋</h2>
            <p style={{ color: 'var(--gray-3)' }}>{user.email}</p>
            <PhoneEditor user={user} onSaved={onUserChange} />
            <p style={{ color: 'var(--gray-3)', fontSize: 14, marginTop: 4 }}>
              Member since {new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {user.role === 'admin' && (
              <Link to="/admin" className="btn btn--gold-fill">
                Admin orders
              </Link>
            )}
            <button className="btn btn--ghost-gold" onClick={onLogout}>
              Sign out
            </button>
          </div>
        </div>
      </Reveal>

      {!user.emailVerified && (
        <VerifyBanner />
      )}

      <SecurityCard user={user} onUserChange={onUserChange} />

      <Reveal delay={0.1}>
        <h3 className="pd-related__title" style={{ marginBottom: 16 }}>Order History</h3>
        {orders === null ? (
          <div className="pcard-skeleton" style={{ height: 160 }} />
        ) : orders.length === 0 ? (
          <div className="empty-state">
            <p>No orders yet.</p>
            <Link to="/shop" className="btn btn--ghost-gold">Start shopping</Link>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: 14 }}>
            {orders.map((o) => (
              <div key={o._id} className="contact__card" style={{ padding: 22 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
                  <div>
                    <strong>Order #{o._id.slice(-6).toUpperCase()}</strong>
                    <span style={{ color: 'var(--gray-3)', fontSize: 14, marginLeft: 10 }}>
                      {new Date(o.createdAt).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    {o.paymentMethod === 'Flutterwave' && (
                      <span
                        className="badge"
                        style={{
                          background: o.paymentStatus === 'paid' ? 'var(--green)' : '#b88e2f',
                          color: '#fff',
                        }}
                      >
                        {o.paymentStatus === 'paid' ? 'Paid' : 'Unpaid'}
                      </span>
                    )}
                    <span
                      className="badge"
                      style={{ background: STATUS_COLOR[o.status] ?? 'var(--gray-3)', color: '#fff' }}
                    >
                      {o.status}
                    </span>
                  </div>
                </div>
                <p style={{ color: 'var(--gray-2)', fontSize: 14, marginBottom: 10 }}>
                  {o.items.map((i) => `${i.name} × ${i.qty}`).join(', ')}
                </p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: 'var(--gray-3)', fontSize: 14 }}>{o.paymentMethod}</span>
                  <strong>{formatPrice(o.total)}</strong>
                </div>
              </div>
            ))}
          </div>
        )}
      </Reveal>
    </div>
  );
}

function AvatarUpload({ user, onSaved }) {
  const { toast } = useToast();
  const fileRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const src = user.photo ? `${API_ORIGIN}${user.photo}` : null;

  const onFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // allow re-picking the same file
    if (!file) return;
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append('photo', file);
      await endpoints.updatePhoto(fd);
      toast('Profile photo updated');
      await onSaved();
    } catch (err) {
      toast(err.message || 'Could not upload photo');
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      onClick={() => fileRef.current?.click()}
      disabled={busy}
      title="Change profile photo"
      style={{
        position: 'relative',
        border: 'none',
        background: 'none',
        padding: 0,
        cursor: busy ? 'wait' : 'pointer',
        flexShrink: 0,
      }}
    >
      {src ? (
        <img
          src={src}
          alt={user.name}
          loading="lazy"
          style={{
            width: 72,
            height: 72,
            borderRadius: '50%',
            objectFit: 'cover',
            display: 'block',
            border: '2px solid var(--gold, #b88e2f)',
          }}
        />
      ) : (
        <span
          style={{
            width: 72,
            height: 72,
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'var(--gold, #b88e2f)',
            color: '#fff',
            fontSize: 28,
            fontWeight: 700,
          }}
        >
          {(user.name || '?').charAt(0).toUpperCase()}
        </span>
      )}
      <span
        style={{
          position: 'absolute',
          bottom: 0,
          right: 0,
          background: 'var(--primary, #1a1a1a)',
          color: '#fff',
          fontSize: 11,
          padding: '2px 6px',
          borderRadius: 8,
        }}
      >
        {busy ? '…' : 'Edit'}
      </span>
      <input
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        hidden
        onChange={onFile}
      />
    </button>
  );
}

function PhoneEditor({ user, onSaved }) {
  const { toast } = useToast();
  const [editing, setEditing] = useState(false);
  const [phone, setPhone] = useState('');
  const [busy, setBusy] = useState(false);

  const startEdit = () => {
    setPhone(user.phone ?? '');
    setEditing(true);
  };

  const save = async (e) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    try {
      await endpoints.updateMe({ phone });
      toast('Phone number updated');
      setEditing(false);
      await onSaved();
    } catch (err) {
      toast(err.message || 'Could not update phone number');
    } finally {
      setBusy(false);
    }
  };

  if (!editing) {
    return (
      <p style={{ color: 'var(--gray-3)', fontSize: 14, marginTop: 4, display: 'flex', alignItems: 'center', gap: 10 }}>
        <span>{user.phone ? `Phone: ${user.phone}` : 'No phone number on file'}</span>
        <button
          type="button"
          onClick={startEdit}
          style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', fontSize: 14, padding: 0 }}
        >
          {user.phone ? 'Edit' : 'Add'}
        </button>
      </p>
    );
  }

  return (
    <form onSubmit={save} style={{ display: 'flex', gap: 8, marginTop: 8, alignItems: 'center', flexWrap: 'wrap' }}>
      <input
        className="field__input"
        type="tel"
        placeholder="+94 77 123 4567"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        required
        style={{ maxWidth: 220 }}
      />
      <button type="submit" className="btn btn--gold-fill" style={{ padding: '8px 16px', fontSize: 14 }} disabled={busy}>
        {busy ? 'Saving…' : 'Save'}
      </button>
      <button
        type="button"
        className="btn btn--ghost-gold"
        style={{ padding: '8px 16px', fontSize: 14 }}
        onClick={() => setEditing(false)}
      >
        Cancel
      </button>
    </form>
  );
}

function VerifyBanner() {
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);

  const resend = async () => {
    setBusy(true);
    try {
      await endpoints.resendVerification();
      toast('Verification email sent — check your inbox');
    } catch (err) {
      toast(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="contact__card"
      style={{ marginBottom: 28, borderLeft: '4px solid #b88e2f', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}
    >
      <p style={{ fontSize: 14 }}>
        <strong>Verify your email.</strong>{' '}
        <span style={{ color: 'var(--gray-3)' }}>
          We sent a confirmation link to your inbox — it keeps your account secure.
        </span>
      </p>
      <button className="btn btn--ghost-gold" onClick={resend} disabled={busy}>
        {busy ? 'Sending…' : 'Resend email'}
      </button>
    </div>
  );
}

function SecurityCard({ user, onUserChange }) {
  const [tab, setTab] = useState('password'); // 'password' | '2fa'

  return (
    <Reveal delay={0.05} style={{ marginBottom: 28 }}>
      <div className="contact__card">
        <div style={{ display: 'flex', gap: 8, marginBottom: 22 }}>
          {['password', '2fa'].map((t) => (
            <button
              key={t}
              type="button"
              className={`pd-tab ${tab === t ? 'is-active' : ''}`}
              style={{ fontSize: 16, paddingBottom: 6 }}
              onClick={() => setTab(t)}
            >
              {t === 'password' ? 'Change Password' : 'Two-Factor Auth'}
            </button>
          ))}
        </div>
        {tab === 'password' ? (
          <ChangePasswordForm onDone={onUserChange} />
        ) : (
          <TwoFactorPanel user={user} onUserChange={onUserChange} />
        )}
      </div>
    </Reveal>
  );
}

function ChangePasswordForm() {
  const { toast } = useToast();
  const { logout } = useAuth();
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (busy) return;
    const fd = new FormData(e.target);
    const { currentPassword, newPassword } = Object.fromEntries(fd.entries());
    if (newPassword.length < 8) {
      toast('New password must be at least 8 characters');
      return;
    }
    setBusy(true);
    try {
      const json = await endpoints.updatePassword({ currentPassword, newPassword });
      toast(json.message || 'Password updated');
      logout(); // server revoked all sessions — sign out locally too
    } catch (err) {
      toast(err.message || 'Could not update password');
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="contact__form" onSubmit={handleSubmit}>
      <p style={{ color: 'var(--gray-3)', fontSize: 14, marginBottom: 8 }}>
        Changing your password signs you out on every device. New password must
        start with a capital letter, be at least 8 characters, and contain a
        special character (@ # $ …).
      </p>
      <label className="field">
        <span className="field__label">Current password</span>
        <input name="currentPassword" className="field__input" type="password" required autoComplete="current-password" />
      </label>
      <label className="field">
        <span className="field__label">New password</span>
        <input
          name="newPassword"
          className="field__input"
          type="password"
          required
          minLength={8}
          pattern="^(?=.*[^A-Za-z0-9\s])[A-Z][\s\S]{7,}$"
          title="Must start with a capital letter, be at least 8 characters, and contain a special character (@ # $ …)"
          autoComplete="new-password"
        />
      </label>
      <button type="submit" className="btn btn--gold-fill contact__submit" disabled={busy}>
        {busy ? 'Updating…' : 'Update password'}
      </button>
    </form>
  );
}

function TwoFactorPanel({ user, onUserChange }) {
  const { toast } = useToast();
  const [setup, setSetup] = useState(null); // { secret, qrDataUrl }
  const [code, setCode] = useState('');
  const [disablePw, setDisablePw] = useState('');
  const [busy, setBusy] = useState(false);

  const startSetup = async () => {
    setBusy(true);
    try {
      const json = await endpoints.twoFactorSetup();
      setSetup(json.data);
    } catch (err) {
      toast(err.message);
    } finally {
      setBusy(false);
    }
  };

  const enable = async (e) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    try {
      await endpoints.twoFactorEnable(code.trim());
      toast('Two-factor authentication enabled');
      setSetup(null);
      setCode('');
      await onUserChange();
    } catch (err) {
      toast(err.message || 'Invalid code');
    } finally {
      setBusy(false);
    }
  };

  const disable = async (e) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    try {
      await endpoints.twoFactorDisable(disablePw);
      toast('Two-factor authentication disabled');
      setDisablePw('');
      await onUserChange();
    } catch (err) {
      toast(err.message || 'Could not disable 2FA');
    } finally {
      setBusy(false);
    }
  };

  if (!user.totpEnabled && !setup) {
    return (
      <div>
        <p style={{ color: 'var(--gray-3)', fontSize: 14, marginBottom: 16 }}>
          Add an extra layer of security — you'll need a code from an
          authenticator app (Google Authenticator, Authy, 1Password…) at sign-in.
        </p>
        <button className="btn btn--gold-fill" onClick={startSetup} disabled={busy}>
          {busy ? 'Preparing…' : 'Enable 2FA'}
        </button>
      </div>
    );
  }

  if (setup && !user.totpEnabled) {
    return (
      <div>
        <p style={{ color: 'var(--gray-3)', fontSize: 14, marginBottom: 16 }}>
          Scan this QR code with your authenticator app, then enter the 6-digit code.
        </p>
        <div style={{ display: 'flex', gap: 20, alignItems: 'flex-start', flexWrap: 'wrap', marginBottom: 18 }}>
          <img src={setup.qrDataUrl} alt="2FA QR code" width={140} height={140} style={{ borderRadius: 8, background: '#fff', padding: 8 }} />
          <div style={{ flex: 1, minWidth: 220 }}>
            <p style={{ fontSize: 13, color: 'var(--gray-3)', marginBottom: 6 }}>Can't scan? Enter this key manually:</p>
            <code style={{ wordBreak: 'break-all', fontSize: 13, background: 'var(--gray-5, #f4f1ea)', padding: '6px 10px', borderRadius: 6, display: 'inline-block' }}>
              {setup.secret}
            </code>
          </div>
        </div>
        <form className="contact__form" onSubmit={enable}>
          <label className="field">
            <span className="field__label">6-digit code</span>
            <input
              className="field__input"
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder="123456"
              maxLength={6}
              required
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
              style={{ letterSpacing: 6, maxWidth: 200 }}
            />
          </label>
          <div style={{ display: 'flex', gap: 10 }}>
            <button type="submit" className="btn btn--gold-fill" disabled={busy}>
              {busy ? 'Verifying…' : 'Confirm & enable'}
            </button>
            <button type="button" className="btn btn--ghost-gold" onClick={() => { setSetup(null); setCode(''); }}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    );
  }

  // enabled → disable form
  return (
    <form className="contact__form" onSubmit={disable} style={{ maxWidth: 420 }}>
      <p style={{ color: 'var(--green, #2e7d32)', fontSize: 14, fontWeight: 600, marginBottom: 4 }}>
        ✓ Two-factor authentication is ON
      </p>
      <p style={{ color: 'var(--gray-3)', fontSize: 14, marginBottom: 14 }}>
        Enter your password to disable it.
      </p>
      <label className="field">
        <span className="field__label">Password</span>
        <input
          className="field__input"
          type="password"
          required
          autoComplete="current-password"
          value={disablePw}
          onChange={(e) => setDisablePw(e.target.value)}
        />
      </label>
      <button type="submit" className="btn btn--ghost-gold" disabled={busy}>
        {busy ? 'Disabling…' : 'Disable 2FA'}
      </button>
    </form>
  );
}
