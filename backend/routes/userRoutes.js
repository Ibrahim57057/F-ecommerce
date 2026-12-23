import { Router } from 'express';
import * as user from '../controllers/userController.js';
import { protect, restrictTo } from '../middleware/auth.js';

const router = Router();

router.use(protect, restrictTo('admin'));

router.get('/', user.getAllUsers);
router.delete('/:id', user.deleteUser);

export default router;
