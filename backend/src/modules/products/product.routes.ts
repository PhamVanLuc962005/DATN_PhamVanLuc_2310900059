import { Router } from 'express';
import { ProductController } from './product.controller';
import { authenticate, authorize } from '../../middlewares/auth.middleware';

const router = Router();

// Public routes
router.get('/', ProductController.getAll);
router.get('/:id', ProductController.getById);

// Admin-only routes
router.post('/', authenticate, authorize(['ADMIN']), ProductController.create);
router.put('/:id', authenticate, authorize(['ADMIN']), ProductController.update);
router.delete('/:id', authenticate, authorize(['ADMIN']), ProductController.delete);

export default router;

