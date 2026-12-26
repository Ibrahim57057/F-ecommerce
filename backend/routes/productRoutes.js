import { Router } from 'express';
import { body } from 'express-validator';
import * as product from '../controllers/productController.js';
import * as review from '../controllers/reviewController.js';
import validate from '../middleware/validate.js';
import { protect, restrictTo } from '../middleware/auth.js';

const router = Router();

// ?all=true exposes soft-deleted products — admin only. Guests and regular
// users get a 401/403 instead of the hidden catalog.
const adminOnlyForAllParam = (req, res, next) => {
  if (req.query.all !== 'true') return next();
  protect(req, res, (err) => {
    if (err) return next(err);
    restrictTo('admin')(req, res, next);
  });
};

// public catalog
router.get('/', adminOnlyForAllParam, product.getProducts);
router.get('/:id', product.getProduct);

// reviews
router.get('/:id/reviews', review.getProductReviews);
router.post(
  '/:id/reviews',
  protect,
  [
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be 1–5'),
    body('review').trim().isLength({ min: 1, max: 1000 }).withMessage('Review must be 1–1000 characters'),
    validate,
  ],
  review.createReview,
);
router.delete('/:id/reviews/:reviewId', protect, review.deleteReview);

// admin-only product management
router.use(protect, restrictTo('admin'));
router.post('/', product.createProduct);
router.patch('/:id', product.updateProduct);
router.delete('/:id', product.deleteProduct);

export default router;
