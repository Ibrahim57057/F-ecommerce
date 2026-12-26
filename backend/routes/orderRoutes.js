import { Router } from 'express';
import { body } from 'express-validator';
import * as order from '../controllers/orderController.js';
import validate from '../middleware/validate.js';
import { protect, restrictTo } from '../middleware/auth.js';

const router = Router();

const orderGuards = [
  body('items').isArray({ min: 1 }).withMessage('Order must contain at least one item'),
  body('items.*.product').notEmpty().withMessage('Each item needs a product id'),
  body('items.*.qty').isInt({ min: 1, max: 99 }).withMessage('Quantity must be 1–99'),
  body('shipping.fullName').trim().notEmpty().withMessage('Full name is required'),
  body('shipping.email').isEmail().withMessage('Valid email is required'),
  body('shipping.phone')
    .trim()
    .notEmpty()
    .withMessage('Phone number is required')
    .bail()
    .custom((value) => {
      const digits = String(value).replace(/\D/g, '');
      if (digits.length < 7 || digits.length > 15) {
        throw new Error('Enter a valid phone number (7–15 digits)');
      }
      return true;
    }),
  body('shipping.address').trim().notEmpty().withMessage('Address is required'),
  body('shipping.city').trim().notEmpty().withMessage('City is required'),
  body('shipping.country').trim().notEmpty().withMessage('Country is required'),
  body('paymentMethod').isIn(['Bank Transfer', 'Credit Card', 'PayPal', 'Cash on Delivery', 'Flutterwave']),
  validate,
];

router.use(protect); // everything below requires login

router.post('/', orderGuards, order.createOrder);
router.get('/my', order.getMyOrders);
router.get('/verify', order.verifyPayment); // before /:id — 'verify' would match it
router.get('/admin/all', restrictTo('admin'), order.getAllOrders);
router.patch(
  '/admin/:id/status',
  restrictTo('admin'),
  [
    body('status').optional().isIn(['pending', 'processing', 'shipped', 'delivered', 'cancelled']),
    body('paymentStatus').optional().isIn(['unpaid', 'paid']),
    validate,
  ],
  order.updateOrderStatus,
);
router.get('/:id', order.getOrder);

export default router;
