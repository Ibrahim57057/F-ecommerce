import AppError from './AppError.js';

const BASE = 'https://api.flutterwave.com/v3';

export const isFlutterwaveConfigured = () => !!process.env.FLUTTERWAVE_SECRET_KEY;

const authHeader = () => ({
  Authorization: `Bearer ${process.env.FLUTTERWAVE_SECRET_KEY}`,
  'Content-Type': 'application/json',
});

/**
 * Creates a Flutterwave payment link for an order.
 * Returns the hosted-checkout URL the customer is redirected to.
 */
export const createPaymentLink = async ({
  txRef,
  amount,
  currency,
  email,
  name,
  phone,
  redirectUrl,
}) => {
  const res = await fetch(`${BASE}/payments`, {
    method: 'POST',
    headers: authHeader(),
    body: JSON.stringify({
      tx_ref: txRef,
      amount,
      currency,
      redirect_url: redirectUrl,
      customer: { email, name, phonenumber: phone },
      customizations: { title: 'Furniro' },
      payment_options: 'card',
    }),
  });

  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.status !== 'success' || !json.data?.link) {
    throw new AppError(
      json.message || 'Could not initialize the payment — try again',
      502,
    );
  }
  return json.data.link;
};

/**
 * Verifies a transaction by our tx_ref. Returns Flutterwave's transaction
 * object ({ status, amount, currency, id, ... }) — caller decides what
 * "paid" means.
 */
export const verifyTransaction = async (txRef) => {
  const res = await fetch(
    `${BASE}/transactions/verify_by_reference?tx_ref=${encodeURIComponent(txRef)}`,
    { headers: authHeader() },
  );

  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.status !== 'success' || !json.data) {
    throw new AppError(
      json.message || 'Could not verify the payment — try again',
      502,
    );
  }
  return json.data;
};
