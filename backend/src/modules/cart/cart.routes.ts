import { Router } from 'express';
import { CartController } from './cart.controller';
import { authenticate } from '../../middlewares/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/', CartController.getCart);
router.post('/add', CartController.addToCart);
router.put('/item/:itemId', CartController.updateQuantity);
router.delete('/item/:itemId', CartController.removeItem);
router.delete('/clear', CartController.clearCart);

export default router;

