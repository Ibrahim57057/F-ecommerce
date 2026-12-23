import { Router } from 'express';
import { flutterwaveWebhook } from '../controllers/webhookController.js';

const router = Router();

// server-to-server callbacks — no session, no CSRF token possible
router.post('/flutterwave', flutterwaveWebhook);

export default router;
