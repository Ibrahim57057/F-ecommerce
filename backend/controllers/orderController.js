import crypto from 'node:crypto';
import mongoose from 'mongoose';
import Order from '../models/orderModel.js';
import Product from '../models/productModel.js';
import catchAsync from '../utils/catchAsync.js';
import AppError from '../utils/AppError.js';
import { phonesMatch } from '../utils/phone.js';
import {
  createPaymentLink,
  isFlutterwaveConfigured,
  verifyTransaction,
} from '../utils/flutterwave.js';
import { sendOrderConfirmationEmail } from '../utils/email.js';

/**
 * POST /api/v1/orders — checkout.
 * Prices are ALWAYS recomputed server-side; the client only sends ids + qty.
 */
export const createOrder = catchAsync(async (req, res, next) => {
  const { items, shipping, paymentMethod } = req.body;

  if (!Array.isArray(items) || items.length === 0) {
    return next(new AppError('Your order is empty', 400));
  }

  // fetch real products and build trusted line items
  const ids = items.map((i) => i.product ?? i.productId ?? i.id);
  const products = await Product.find({ id: { $in: ids }, active: { $ne: false } });

  if (products.length !== ids.length) {
    return next(new AppError('One or more products are no longer available', 400));
  }

  const orderItems = items.map((item) => {
    const product = products.find(
      (p) => p.id === (item.product ?? item.productId ?? item.id),
    );
    const qty = Math.min(99, Math.max(1, parseInt(item.qty, 10) || 1));

    return {
      product: product._id,
      name: product.name,
      image: product.images?.[0] || '',
      price: product.price, // server-side price — never trust the client
      qty,
    };
  });

  // the checkout phone must be the number registered on the account —
  // matched regardless of country formatting (+94…, 00…, trunk 0…)
  if (!req.user.phone || !phonesMatch(req.user.phone, shipping?.phone)) {
    return next(
      new AppError(
        'This phone number is not registered to your account',
        400,
      ),
    );
  }

  const total = orderItems.reduce((sum, i) => sum + i.price * i.qty, 0);
  const currency = process.env.FLUTTERWAVE_CURRENCY || 'USD';
  const isOnlinePayment = paymentMethod === 'Flutterwave';

  if (isOnlinePayment && !isFlutterwaveConfigured()) {
    return next(
      new AppError('Online payment is not configured yet — choose another method', 503),
    );
  }

  // unique reference sent to Flutterwave and stored on the order
  const txRef = isOnlinePayment
    ? `FUR-${Date.now().toString(36)}-${crypto.randomBytes(4).toString('hex')}`
    : undefined;

  const order = await Order.create({
    user: req.user._id,
    items: orderItems,
    shipping,
    paymentMethod,
    currency,
    txRef,
    total,
  });

  // Flutterwave → hand the customer a hosted-checkout link
  if (isOnlinePayment) {
    try {
      const paymentLink = await createPaymentLink({
        txRef,
        amount: total,
        currency,
        email: shipping.email || req.user.email,
        name: shipping.fullName || req.user.name,
        phone: shipping.phone || req.user.phone,
        redirectUrl: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/order-success`,
      });

      const populated = await order.populate('items.product', 'name images');
      console.log(`Order ${order._id} created — ${paymentMethod} ${total} ${currency} (awaiting payment, tx_ref ${txRef})`);
      return res.status(201).json({
        status: 'success',
        data: { order: populated, paymentLink },
      });
    } catch (err) {
      // no dangling unpaid orders when the gateway refuses the link
      await Order.findByIdAndDelete(order._id);
      return next(err);
    }
  }

  // manual payment methods — order is confirmed as soon as it's placed
  sendOrderConfirmationEmail(req.user.email, req.user.name, order).catch((err) =>
    console.error('Order confirmation email failed:', err.message),
  );
  console.log(`Order ${order._id} created — ${paymentMethod} ${total} ${currency}`);

  const populated = await order.populate('items.product', 'name images');

  res.status(201).json({ status: 'success', data: { order: populated } });
});

/**
 * Re-verifies an order's Flutterwave transaction and marks it paid when the
 * charge succeeded and the amounts match. Shared by the redirect-verification
 * endpoint and the webhook handler.
 */
export const settleOrderPayment = async (order) => {
  const tx = await verifyTransaction(order.txRef);
  const amountOk = Math.abs(Number(tx.amount) - order.total) < 0.01;
  const currencyOk = !tx.currency || tx.currency === order.currency;

  if (tx.status === 'successful' && amountOk && currencyOk) {
    if (order.paymentStatus !== 'paid') {
      order.paymentStatus = 'paid';
      order.flwTransactionId = tx.id;
      await order.save();

      console.log(`Payment settled — order ${order._id} paid ${order.total} ${order.currency} (flw #${tx.id})`);
      sendOrderConfirmationEmail(
        order.shipping?.email,
        order.shipping?.fullName,
        order,
      ).catch((err) => console.error('Order confirmation email failed:', err.message));
    }
    return { paid: true, flwStatus: tx.status, order };
  }

  return {
    paid: false,
    flwStatus: tx.status || 'unknown',
    reason: !amountOk
      ? 'Paid amount does not match the order total'
      : !currencyOk
        ? 'Currency mismatch'
        : undefined,
    order,
  };
};

/**
 * GET /api/v1/orders/verify?tx_ref=... — called when Flutterwave redirects
 * the customer back. Verifies the charge server-side and marks the order paid.
 */
export const verifyPayment = catchAsync(async (req, res, next) => {
  const txRef = req.query.tx_ref || req.query.txRef || req.body?.tx_ref;
  if (!txRef) return next(new AppError('Missing transaction reference', 400));

  const order = await Order.findOne({ txRef, user: req.user._id });
  if (!order) return next(new AppError('No order found for this payment', 404));

  if (order.paymentStatus === 'paid') {
    return res.status(200).json({
      status: 'success',
      data: { order, paid: true, alreadyPaid: true },
    });
  }

  const result = await settleOrderPayment(order);
  res.status(200).json({ status: 'success', data: result });
});

export const getMyOrders = catchAsync(async (req, res, next) => {
  const orders = await Order.find({ user: req.user._id })
    .populate('items.product', 'name images')
    .sort('-createdAt');

  res.status(200).json({ status: 'success', results: orders.length, data: { orders } });
});

export const getOrder = catchAsync(async (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return next(new AppError('No order found with that id', 404));
  }
  const order = await Order.findById(req.params.id).populate(
    'items.product',
    'name images price',
  );

  if (!order) return next(new AppError('No order found with that id', 404));

  // owner or admin only
  if (order.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return next(new AppError('You do not have permission to view this order', 403));
  }

  res.status(200).json({ status: 'success', data: { order } });
});

/* ---------------- admin-only ---------------- */

export const getAllOrders = catchAsync(async (req, res, next) => {
  const orders = await Order.find()
    .populate('user', 'name email')
    .populate('items.product', 'name images')
    .sort('-createdAt');

  res.status(200).json({ status: 'success', results: orders.length, data: { orders } });
});

export const updateOrderStatus = catchAsync(async (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return next(new AppError('No order found with that id', 404));
  }
  const updates = {};
  if (req.body.status !== undefined) updates.status = req.body.status;
  if (req.body.paymentStatus !== undefined) updates.paymentStatus = req.body.paymentStatus;
  if (Object.keys(updates).length === 0) {
    return next(new AppError('Nothing to update — provide status or paymentStatus', 400));
  }

  const order = await Order.findByIdAndUpdate(
    req.params.id,
    updates,
    { new: true, runValidators: true },
  );

  if (!order) return next(new AppError('No order found with that id', 404));

  res.status(200).json({ status: 'success', data: { order } });
});
