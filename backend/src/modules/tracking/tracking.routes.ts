import { Router } from 'express';
import { TrackingController } from './tracking.controller';
import { authenticate, authorize, optionalAuthenticate } from '../../middlewares/auth.middleware';

const router = Router();

// Ghi nhận sự kiện hành vi (Khách hoặc Thành viên)
router.post('/event', optionalAuthenticate, TrackingController.logEvent);

// Xem nhật ký tương tác của người dùng đang đăng nhập
router.get('/my-activity', authenticate, TrackingController.getMyActivity);

// Thống kê tracking & CTR cho Admin
router.get('/admin/metrics', authenticate, authorize(['ADMIN']), TrackingController.adminGetMetrics);

export default router;

