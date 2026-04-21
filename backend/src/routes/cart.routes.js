import { Router } from 'express';
import {
  getCart, addToCart, updateCartItem, removeFromCart, clearCart,
} from '../controllers/cart.controller.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect); // toutes les routes panier nécessitent une authentification

router.get('/',                    getCart);
router.post('/',                   addToCart);
router.put('/:productId',          updateCartItem);
router.delete('/:productId',       removeFromCart);
router.delete('/',                 clearCart);

export default router;
