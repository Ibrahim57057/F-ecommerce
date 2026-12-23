import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import PageHero from '../components/PageHero';
import Features from '../components/Features';
import Reveal from '../components/Reveal';
import { endpoints } from '../api/client';
import { useToast } from '../context/ToastContext';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token') ?? '';

  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const { toast } = useToast();

  // after a successful reset, send the user back to sign in automatically
  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => navigate('/account', { replace: true }), 2000);
    return () => clearTimeout(t);
  }, [done, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (busy) return;

    const fd = new FormData(e.target);
    const password = fd.get('password');
    const passwordConfirm = fd.get('passwordConfirm');

    if (password !== passwordConfirm) {
      toast('Passwords do not match');
      return;
    }

    setBusy(true);
    try {
      const json = await endpoints.resetPassword({ token, password, passwordConfirm });
      setDone(true);
      toast(json.message || 'Password updated');
    } catch (err) {
      toast(err.message || 'Reset link is invalid or expired');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHero title="Reset Password" current="Reset Password" />
      <section className="shop">
        <div className="container">
          <Reveal style={{ maxWidth: 480, margin: '0 auto' }}>
            <div className="contact__card">
              {!token ? (
                <div className="contact__success">
                  <h3>Invalid reset link</h3>
                  <p>This link is missing its token. Request a new one.</p>
                  <Link to="/forgot-password" className="btn btn--ghost-gold">
                    Request new link
                  </Link>
                </div>
              ) : done ? (
                <div className="contact__success">
                  <h3>Password updated</h3>
                  <p>Your password has been changed. Redirecting you to sign in…</p>
                </div>
              ) : (
                <>
                  <h2 style={{ fontSize: 24, marginBottom: 8 }}>Choose a new password</h2>
                  <p style={{ color: 'var(--gray-3)', marginBottom: 24, fontSize: 14 }}>
                    Must start with a capital letter, be at least 8 characters,
                    and contain a special character (@ # $ …).
                  </p>
                  <form className="contact__form" onSubmit={handleSubmit}>
                    <label className="field">
                      <span className="field__label">New password</span>
                      <input
                        name="password"
                        className="field__input"
                        type="password"
                        placeholder="Capital first, 8+ chars, one special (@ # $ …)"
                        required
                        minLength={8}
                        pattern="^(?=.*[^A-Za-z0-9\s])[A-Z][\s\S]{7,}$"
                        title="Must start with a capital letter, be at least 8 characters, and contain a special character (@ # $ …)"
                        autoComplete="new-password"
                      />
                    </label>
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
                    <button
                      type="submit"
                      className="btn btn--gold-fill contact__submit"
                      disabled={busy}
                    >
                      {busy ? 'Updating…' : 'Update password'}
                    </button>
                  </form>
                </>
              )}
            </div>
          </Reveal>
        </div>
      </section>
      <Features />
    </>
  );
}
