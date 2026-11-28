import { Router } from 'express';
import { CategoryController } from './category.controller';
import { authenticate, authorize } from '../../middlewares/auth.middleware';

const router = Router();

// Public routes
router.get('/', CategoryController.getAll);
router.get('/:id', CategoryController.getById);

// Admin-only routes
router.post('/', authenticate, authorize(['ADMIN']), CategoryController.create);
router.put('/:id', authenticate, authorize(['ADMIN']), CategoryController.update);
router.delete('/:id', authenticate, authorize(['ADMIN']), CategoryController.delete);

export default router;

