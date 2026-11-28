import { Router } from 'express';
import { WishlistController } from './wishlist.controller';
import { authenticate } from '../../middlewares/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/', WishlistController.getWishlist);
router.post('/toggle/:productId', WishlistController.toggleWishlist);
router.delete('/:productId', WishlistController.removeFromWishlist);

export default router;

