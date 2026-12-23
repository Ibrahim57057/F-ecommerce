import { useState } from 'react';
import { Link } from 'react-router-dom';
import PageHero from '../components/PageHero';
import Features from '../components/Features';
import Reveal from '../components/Reveal';
import { endpoints } from '../api/client';
import { useToast } from '../context/ToastContext';

export default function ForgotPassword() {
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (busy) return;
    const email = e.target.email.value;
    setBusy(true);
    try {
      const json = await endpoints.forgotPassword(email);
      setSent(true);
      toast(json.message || 'If that email exists, a reset link is on its way.');
    } catch (err) {
      toast(err.message || 'Something went wrong — try again');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHero title="Forgot Password" current="Forgot Password" />
      <section className="shop">
        <div className="container">
          <Reveal style={{ maxWidth: 480, margin: '0 auto' }}>
            <div className="contact__card">
              {sent ? (
                <div className="contact__success">
                  <h3>Check your email</h3>
                  <p>
                    If an account exists for that address, we've sent a password
                    reset link. It expires in 10 minutes.
                  </p>
                  <Link to="/account" className="btn btn--ghost-gold">
                    Back to sign in
                  </Link>
                </div>
              ) : (
                <>
                  <h2 style={{ fontSize: 24, marginBottom: 8 }}>Reset your password</h2>
                  <p style={{ color: 'var(--gray-3)', marginBottom: 24, fontSize: 14 }}>
                    Enter the email address on your account and we'll send you a
                    link to reset your password.
                  </p>
                  <form className="contact__form" onSubmit={handleSubmit}>
                    <label className="field">
                      <span className="field__label">Email address</span>
                      <input
                        name="email"
                        className="field__input"
                        type="email"
                        placeholder="you@example.com"
                        required
                        autoComplete="email"
                      />
                    </label>
                    <button
                      type="submit"
                      className="btn btn--gold-fill contact__submit"
                      disabled={busy}
                    >
                      {busy ? 'Sending…' : 'Send reset link'}
                    </button>
                  </form>
                  <p style={{ marginTop: 18, textAlign: 'center', fontSize: 14 }}>
                    <Link to="/account" style={{ color: 'var(--primary)' }}>
                      ← Back to sign in
                    </Link>
                  </p>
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
