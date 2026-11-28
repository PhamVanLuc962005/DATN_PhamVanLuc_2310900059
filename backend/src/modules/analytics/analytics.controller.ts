import { Request, Response, NextFunction } from 'express';
import { AnalyticsService } from './analytics.service';
import { ResponseHelper } from '../../common/response.util';

export class AnalyticsController {
  /**
   * GET /api/analytics/overview
   * Lấy tổng quan các chỉ số KPI
   */
  static async getOverview(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await AnalyticsService.getOverviewStats();
      return ResponseHelper.success(res, data, 'Lấy thống kê tổng quan thành công');
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/analytics/revenue-chart?days=30
   * Lấy dữ liệu biểu đồ doanh thu theo ngày
   */
  static async getRevenueChart(req: Request, res: Response, next: NextFunction) {
    try {
      const days = Number(req.query.days) || 30;
      const data = await AnalyticsService.getRevenueChart(days);
      return ResponseHelper.success(res, data, 'Lấy dữ liệu biểu đồ doanh thu thành công');
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/analytics/top-products?limit=5
   * Lấy danh sách cây cảnh bán chạy nhất
   */
  static async getTopProducts(req: Request, res: Response, next: NextFunction) {
    try {
      const limit = Number(req.query.limit) || 5;
      const data = await AnalyticsService.getTopSellingProducts(limit);
      return ResponseHelper.success(res, data, 'Lấy danh sách cây cảnh bán chạy thành công');
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/analytics/recommendation-metrics
   * Lấy số liệu phân tích hiệu quả thuật toán gợi ý AI (CTR & Conversion)
   */
  static async getRecommendationMetrics(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await AnalyticsService.getRecommendationPerformanceMetrics();
      return ResponseHelper.success(res, data, 'Lấy báo cáo hiệu quả gợi ý AI thành công');
    } catch (error) {
      next(error);
    }
  }
}

