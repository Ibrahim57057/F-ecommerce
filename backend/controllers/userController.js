import mongoose from 'mongoose';
import User from '../models/userModel.js';
import Order from '../models/orderModel.js';
import Review from '../models/reviewModel.js';
import RefreshToken from '../models/refreshTokenModel.js';
import TokenBlacklist from '../models/tokenBlacklistModel.js';
import catchAsync from '../utils/catchAsync.js';
import AppError from '../utils/AppError.js';

/* ---------------- admin-only ---------------- */

export const getAllUsers = catchAsync(async (req, res, next) => {
  const users = await User.find()
    .select('-password -totpSecret -passwordResetToken -emailConfirmToken -passwordChangedAt -lockUntil -failedLoginAttempts')
    .sort('-createdAt');

  // attach order counts in one pass
  const counts = await Order.aggregate([
    { $group: { _id: '$user', orders: { $sum: 1 }, spent: { $sum: '$total' } } },
  ]);
  const byUser = new Map(counts.map((c) => [c._id.toString(), c]));

  const data = users.map((u) => ({
    ...u.toObject(),
    orderCount: byUser.get(u._id.toString())?.orders || 0,
    totalSpent: byUser.get(u._id.toString())?.spent || 0,
  }));

  res.status(200).json({ status: 'success', results: data.length, data: { users: data } });
});

export const deleteUser = catchAsync(async (req, res, next) => {
  if (req.params.id === req.user._id.toString()) {
    return next(new AppError('You cannot delete your own account', 400));
  }

  if (!mongoose.isValidObjectId(req.params.id)) {
    return next(new AppError('No user found with that id', 404));
  }
  const target = await User.findById(req.params.id);
  if (!target) return next(new AppError('No user found with that id', 404));

  // never let the store end up with zero admins
  if (target.role === 'admin') {
    const admins = await User.countDocuments({ role: 'admin' });
    if (admins <= 1) {
      return next(new AppError('Cannot delete the last admin account', 400));
    }
  }

  // cascade: sessions, tokens, reviews, orders — then the user
  await Promise.all([
    RefreshToken.deleteMany({ user: target._id }),
    TokenBlacklist.deleteMany({ user: target._id }),
    Review.deleteMany({ user: target._id }),
    Order.deleteMany({ user: target._id }),
    User.findByIdAndDelete(target._id),
  ]);

  console.log(`Admin ${req.user.email} deleted user ${target.email} (${target._id})`);

  res.status(200).json({ status: 'success', message: 'User deleted' });
});
