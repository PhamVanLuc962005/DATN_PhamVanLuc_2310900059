import { Router } from 'express';
import { CouponController } from './coupon.controller';
import { authenticate, authorize } from '../../middlewares/auth.middleware';

const router = Router();

// Khách hàng kiểm tra và áp dụng mã
router.post('/validate', authenticate, CouponController.validateCoupon);

// Quản trị viên
router.get('/', authenticate, authorize(['ADMIN']), CouponController.getAll);
router.post('/', authenticate, authorize(['ADMIN']), CouponController.create);
router.delete('/:id', authenticate, authorize(['ADMIN']), CouponController.delete);

export default router;

