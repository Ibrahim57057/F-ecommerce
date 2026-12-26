import mongoose from 'mongoose';
import Review from '../models/reviewModel.js';
import Product from '../models/productModel.js';
import catchAsync from '../utils/catchAsync.js';
import AppError from '../utils/AppError.js';

export const getProductReviews = catchAsync(async (req, res, next) => {
  const product = await Product.findOne({ id: req.params.id });
  if (!product) return next(new AppError('No product found with that id', 404));

  const reviews = await Review.find({ product: product._id })
    .populate('user', 'name photo')
    .sort('-createdAt');

  res.status(200).json({ status: 'success', results: reviews.length, data: { reviews } });
});

export const createReview = catchAsync(async (req, res, next) => {
  const product = await Product.findOne({ id: req.params.id });
  if (!product) return next(new AppError('No product found with that id', 404));

  const existing = await Review.findOne({ product: product._id, user: req.user._id });
  if (existing) {
    return next(new AppError('You already reviewed this product', 400));
  }

  const review = await Review.create({
    review: req.body.review,
    rating: req.body.rating,
    product: product._id,
    user: req.user._id,
  });

  res.status(201).json({ status: 'success', data: { review } });
});

export const deleteReview = catchAsync(async (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.reviewId)) {
    return next(new AppError('Review not found', 404));
  }
  const review = await Review.findOneAndDelete({
    _id: req.params.reviewId,
    user: req.user._id,
  });

  if (!review) return next(new AppError('Review not found', 404));

  res.status(200).json({ status: 'success', message: 'Review deleted' });
});
