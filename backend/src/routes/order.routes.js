import { Router } from 'express';
import {
  checkout, getMyOrders, getOrder, stripeWebhook,
} from '../controllers/order.controller.js';
import { protect } from '../middleware/auth.js';

const router = Router();

// Webhook Stripe — body brut géré dans app.js
router.post('/webhook', stripeWebhook);

router.use(protect);
router.post('/checkout',  checkout);
router.get('/my-orders',  getMyOrders);
router.get('/:id',        getOrder);

export default router;
