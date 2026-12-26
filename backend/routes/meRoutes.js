import { Router } from 'express';
import * as me from '../controllers/meController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect);

router.get('/cart', me.getCart);
router.put('/cart', me.putCart);
router.get('/wishlist', me.getWishlist);
router.put('/wishlist', me.putWishlist);

export default router;
