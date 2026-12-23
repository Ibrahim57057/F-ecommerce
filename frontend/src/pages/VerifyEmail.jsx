import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import PageHero from '../components/PageHero';
import Features from '../components/Features';
import Reveal from '../components/Reveal';
import { endpoints } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function VerifyEmail() {
  const [params] = useSearchParams();
  const token = params.get('token');
  const { refreshUser } = useAuth();
  const [state, setState] = useState(token ? 'loading' : 'missing');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!token) return;
    endpoints
      .verifyEmail(token)
      .then(async (json) => {
        setMessage(json.message);
        setState('success');
        try {
          await refreshUser();
        } catch {
          /* not logged in — fine */
        }
      })
      .catch((err) => {
        setMessage(err.message);
        setState('error');
      });
  }, [token, refreshUser]);

  return (
    <>
      <PageHero title="Verify Email" current="Verify Email" />
      <section className="shop">
        <div className="container">
          <Reveal style={{ maxWidth: 520, margin: '0 auto' }}>
            <div className="contact__card" style={{ textAlign: 'center' }}>
              {state === 'loading' && <p>Verifying your email…</p>}
              {state === 'missing' && (
                <>
                  <h2 style={{ fontSize: 24, marginBottom: 10 }}>Missing token</h2>
                  <p style={{ color: 'var(--gray-3)', marginBottom: 20 }}>
                    This verification link is incomplete. Check your email for the
                    full link, or request a new one from your account page.
                  </p>
                </>
              )}
              {state === 'success' && (
                <>
                  <h2 style={{ fontSize: 24, marginBottom: 10 }}>Email verified</h2>
                  <p style={{ color: 'var(--gray-3)', marginBottom: 20 }}>{message}</p>
                </>
              )}
              {state === 'error' && (
                <>
                  <h2 style={{ fontSize: 24, marginBottom: 10 }}>Verification failed</h2>
                  <p style={{ color: 'var(--gray-3)', marginBottom: 20 }}>{message}</p>
                </>
              )}
              <Link to="/account" className="btn btn--gold-fill">
                Go to account
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
      <Features />
    </>
  );
}
