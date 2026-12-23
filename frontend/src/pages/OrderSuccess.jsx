import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { endpoints } from '../api/client';

export default function OrderSuccess() {
  const [searchParams] = useSearchParams();
  const txRef = searchParams.get('tx_ref');
  const [result, setResult] = useState(null); // null = still verifying
  const [error, setError] = useState(null);

  // Flutterwave redirects back here with ?tx_ref=... — verify server-side
  useEffect(() => {
    if (!txRef) return;
    endpoints
      .verifyPayment(txRef)
      .then((json) => setResult(json.data))
      .catch((err) => setError(err.message || 'Could not verify payment'));
  }, [txRef]);

  // bank transfer / COD — no online verification needed
  if (!txRef) {
    return (
      <div className="misc-page">
        <h1>Thank you for your order!</h1>
        <p>Your order has been placed successfully. We'll send you a confirmation email shortly.</p>
        <Link to="/shop" className="btn btn--ghost-gold">Continue shopping</Link>
      </div>
    );
  }

  if (error) {
    return (
      <div className="misc-page">
        <h1>Payment verification failed</h1>
        <p>{error}</p>
        <Link to="/account" className="btn btn--ghost-gold">View my orders</Link>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="misc-page">
        <h1>Confirming your payment…</h1>
        <p>Please wait while we verify your transaction with Flutterwave.</p>
      </div>
    );
  }

  if (result.paid) {
    return (
      <div className="misc-page">
        <h1>Payment successful — thank you!</h1>
        <p>
          Your order #{result.order?._id?.slice(-6).toUpperCase()} has been paid
          and is being prepared. We'll email you a confirmation shortly.
        </p>
        <Link to="/account" className="btn btn--gold-fill">View my orders</Link>
      </div>
    );
  }

  return (
    <div className="misc-page">
      <h1>Payment not completed</h1>
      <p>
        {result.reason ||
          `The payment was not completed (status: ${result.flwStatus || 'unknown'}).`}
        {' '}If you were charged, please contact support with reference {txRef}.
      </p>
      <Link to="/shop" className="btn btn--ghost-gold">Continue shopping</Link>
    </div>
  );
}
