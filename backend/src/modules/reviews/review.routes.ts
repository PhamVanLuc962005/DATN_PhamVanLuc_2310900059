import { Router } from 'express';
import { ReviewController } from './review.controller';
import { authenticate, authorize } from '../../middlewares/auth.middleware';

const router = Router();

// Khách hàng
router.get('/product/:productId', ReviewController.getProductReviews);
router.post('/', authenticate, ReviewController.createReview);

// Quản trị viên
router.get('/admin/all', authenticate, authorize(['ADMIN']), ReviewController.adminGetAll);
router.put('/admin/:id/visibility', authenticate, authorize(['ADMIN']), ReviewController.adminToggleVisibility);
router.put('/admin/:id/reply', authenticate, authorize(['ADMIN']), ReviewController.adminReply);

export default router;

