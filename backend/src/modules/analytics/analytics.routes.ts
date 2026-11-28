import { Router } from 'express';
import { AnalyticsController } from './analytics.controller';
import { authenticate, authorize } from '../../middlewares/auth.middleware';

const router = Router();

// Tất cả các API thống kê đều yêu cầu quyền Quản trị viên (ADMIN)
router.use(authenticate, authorize(['ADMIN']));

// Các route báo cáo phân tích
router.get('/overview', AnalyticsController.getOverview);
router.get('/revenue-chart', AnalyticsController.getRevenueChart);
router.get('/top-products', AnalyticsController.getTopProducts);
router.get('/recommendation-metrics', AnalyticsController.getRecommendationMetrics);

export default router;

