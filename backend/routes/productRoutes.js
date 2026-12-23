import { Router } from 'express';
import * as product from '../controllers/productController.js';
import * as review from '../controllers/reviewController.js';
import { protect, restrictTo } from '../middleware/auth.js';

const router = Router();

// public catalog
router.get('/', product.getProducts);
router.get('/:id', product.getProduct);

// reviews
router.get('/:id/reviews', review.getProductReviews);
router.post('/:id/reviews', protect, review.createReview);
router.delete('/:id/reviews/:reviewId', protect, review.deleteReview);

// admin-only product management
router.use(protect, restrictTo('admin'));
router.post('/', product.createProduct);
router.patch('/:id', product.updateProduct);
router.delete('/:id', product.deleteProduct);

export default router;
