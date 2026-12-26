import Order from '../models/orderModel.js';
import catchAsync from '../utils/catchAsync.js';
import AppError from '../utils/AppError.js';
import { settleOrderPayment } from './orderController.js';

/**
 * POST /api/v1/payments/flutterwave — server-to-server callback.
 * Mounted BEFORE the CSRF double-submit middleware (Flutterwave can't send
 * our token) and authenticated by the `verif-hash` header instead.
 *
 * Configure in Flutterwave dashboard → Settings → Webhooks:
 *   URL: https://<your-domain>/api/v1/payments/flutterwave
 *   Secret hash: a long random string → FLUTTERWAVE_SECRET_HASH in .env
 */
export const flutterwaveWebhook = catchAsync(async (req, res, next) => {
  const expectedHash = process.env.FLUTTERWAVE_SECRET_HASH;
  if (expectedHash && req.headers['verif-hash'] !== expectedHash) {
    return next(new AppError('Invalid webhook signature', 401));
  }
  if (!expectedHash) {
    if (process.env.NODE_ENV === 'production') {
      // unsigned webhooks in prod = anyone can forge charge callbacks
      return next(new AppError('Webhook signature not configured', 503));
    }
    console.warn('⚠ FLUTTERWAVE_SECRET_HASH not set — webhook signature not verified');
  }

  const { event, data } = req.body || {};

  // always 200 quickly — Flutterwave retries on non-2xx
  if (event !== 'charge.completed') {
    return res.status(200).json({ status: 'success', message: 'Event ignored' });
  }

  const txRef = data?.tx_ref || data?.txRef;
  if (!txRef) {
    return res.status(200).json({ status: 'success', message: 'No tx_ref' });
  }

  const order = await Order.findOne({ txRef });
  if (!order) {
    console.warn(`Flutterwave webhook: no order for tx_ref ${txRef}`);
    return res.status(200).json({ status: 'success', message: 'Order not found' });
  }

  const result = await settleOrderPayment(order);
  console.log(
    `Flutterwave webhook: order ${order._id} tx_ref ${txRef} → paid=${result.paid}`,
  );

  res.status(200).json({ status: 'success' });
});
