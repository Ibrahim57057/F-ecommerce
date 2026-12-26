import Product from '../models/productModel.js';
import catchAsync from '../utils/catchAsync.js';
import AppError from '../utils/AppError.js';

/**
 * GET /api/v1/products
 * Query params (all optional):
 *   category, search (matches name/desc/tags), sort (price-asc|price-desc|newest|rating),
 *   minPrice, maxPrice, badge, page, limit
 */
export const getProducts = catchAsync(async (req, res, next) => {
  // build the filter object
  const filter = {};

  // admin product manager passes ?all=true to include soft-deleted items
  // (route guard already rejects non-admins — this is defense in depth)
  if (req.query.all === 'true' && req.user?.role === 'admin') {
    filter.active = { $exists: true };
  } else {
    filter.active = { $ne: false };
  }

  if (req.query.category) filter.category = req.query.category;
  if (req.query.badge) filter.badge = req.query.badge;

  if (req.query.minPrice || req.query.maxPrice) {
    filter.price = {};
    if (req.query.minPrice) filter.price.$gte = Number(req.query.minPrice);
    if (req.query.maxPrice) filter.price.$lte = Number(req.query.maxPrice);
  }

  if (req.query.search) {
    const rx = new RegExp(req.query.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ name: rx }, { desc: rx }, { tags: rx }, { category: rx }];
  }

  // sorting
  const sortMap = {
    'price-asc': 'price',
    'price-desc': '-price',
    newest: '-createdAt',
    rating: '-ratingAvg',
  };
  const sort = sortMap[req.query.sort] || '-createdAt';

  // pagination
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 12));

  const [data, total] = await Promise.all([
    Product.find(filter).sort(sort).skip((page - 1) * limit).limit(limit),
    Product.countDocuments(filter),
  ]);

  res.status(200).json({
    status: 'success',
    results: data.length,
    total,
    page,
    totalPages: Math.ceil(total / limit),
    data,
  });
});

export const getProduct = catchAsync(async (req, res, next) => {
  const product = await Product.findOne({ id: req.params.id });

  if (!product) {
    return next(new AppError('No product found with that id', 404));
  }

  res.status(200).json({ status: 'success', data: { product } });
});

/* ---------------- admin-only CRUD ---------------- */

export const createProduct = catchAsync(async (req, res, next) => {
  const product = await Product.create(req.body);
  res.status(201).json({ status: 'success', data: { product } });
});

export const updateProduct = catchAsync(async (req, res, next) => {
  const product = await Product.findOneAndUpdate(
    { id: req.params.id },
    req.body,
    { new: true, runValidators: true },
  );

  if (!product) {
    return next(new AppError('No product found with that id', 404));
  }

  res.status(200).json({ status: 'success', data: { product } });
});

export const deleteProduct = catchAsync(async (req, res, next) => {
  const product = await Product.findOneAndUpdate(
    { id: req.params.id },
    { active: false }, // soft delete — keeps order history intact
    { new: true },
  );

  if (!product) {
    return next(new AppError('No product found with that id', 404));
  }

  res.status(200).json({ status: 'success', message: 'Product removed' });
});
