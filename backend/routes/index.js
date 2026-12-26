import { Router } from 'express';
import authRoutes from './authRoutes.js';
import productRoutes from './productRoutes.js';
import orderRoutes from './orderRoutes.js';
import contactRoutes from './contactRoutes.js';
import userRoutes from './userRoutes.js';
import meRoutes from './meRoutes.js';
import { authLimiter } from '../middleware/limiters.js';

const router = Router();

// stricter brute-force protection on all auth endpoints
router.use('/auth/login', authLimiter);
router.use('/auth/signup', authLimiter);
router.use('/auth', authRoutes);
router.use('/products', productRoutes);
router.use('/orders', orderRoutes);
router.use('/users', userRoutes);
router.use('/me', meRoutes);
router.use('/', contactRoutes);

export default router;
