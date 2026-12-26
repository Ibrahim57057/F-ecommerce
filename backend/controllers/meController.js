import catchAsync from '../utils/catchAsync.js';
import AppError from '../utils/AppError.js';
import User from '../models/userModel.js';

const MAX_ITEMS = 100;

const sanitizeCart = (items) => {
  if (!Array.isArray(items)) {
    throw new AppError('Cart items must be an array', 400);
  }
  return items
    .slice(0, MAX_ITEMS)
    .map((i) => ({
      product: String(i?.product ?? '').trim().slice(0, 100),
      qty: Math.min(99, Math.max(1, parseInt(i?.qty, 10) || 1)),
      color: String(i?.color ?? '').slice(0, 50),
      size: String(i?.size ?? '').slice(0, 50),
    }))
    .filter((i) => i.product.length > 0);
};

const sanitizeIds = (ids) => {
  if (!Array.isArray(ids)) {
    throw new AppError('Wishlist must be an array of product ids', 400);
  }
  return [...new Set(ids.map((id) => String(id).slice(0, 100)))].slice(0, MAX_ITEMS);
};

export const getCart = catchAsync(async (req, res) => {
  const user = await User.findById(req.user._id).select('cart');
  res.status(200).json({ status: 'success', data: { items: user.cart ?? [] } });
});

export const putCart = catchAsync(async (req, res) => {
  const cart = sanitizeCart(req.body?.items);
  await User.findByIdAndUpdate(req.user._id, { $set: { cart } });
  res.status(200).json({ status: 'success', data: { items: cart } });
});

export const getWishlist = catchAsync(async (req, res) => {
  const user = await User.findById(req.user._id).select('wishlist');
  res.status(200).json({ status: 'success', data: { ids: user.wishlist ?? [] } });
});

export const putWishlist = catchAsync(async (req, res) => {
  const wishlist = sanitizeIds(req.body?.ids);
  await User.findByIdAndUpdate(req.user._id, { $set: { wishlist } });
  res.status(200).json({ status: 'success', data: { ids: wishlist } });
});
