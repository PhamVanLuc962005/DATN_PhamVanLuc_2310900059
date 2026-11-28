import { Request, Response, NextFunction } from 'express';
import { RecommendationService } from './recommendation.service';
import { ResponseHelper } from '../../common/response.util';
import { AuthRequest } from '../../middlewares/auth.middleware';

export class RecommendationController {
  /**
   * Bảng tin gợi ý cá nhân hóa HYBRID cho Trang chủ & Toàn bộ Website
   * Kết hợp Khảo sát (60%) + Hành vi có Time Decay (40%)
   * Hỗ trợ cả User đăng nhập hoặc Khách vãng lai qua SessionId
   */
  static async getHybridFeed(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.user?.id;
      const sessionId = (req.query.sessionId as string) || undefined;
      const topN = Number(req.query.topN) || 6;
      const alpha = req.query.alpha ? Number(req.query.alpha) : 0.60;

      const recommendations = await RecommendationService.getHybridPersonalizedRecommendations({
        userId,
        sessionId,
        topN,
        alpha,
      });

      return ResponseHelper.success(res, recommendations, 'Lấy danh sách gợi ý Hybrid thành công');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Gợi ý cho khảo sát sở thích (Cold-Start)
   */
  static async getRecommendationsForProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const { profile, topN } = req.body;
      const recommendations = await RecommendationService.getRecommendationsForProfile(
        profile || {},
        Number(topN) || 6
      );
      return ResponseHelper.success(res, recommendations, 'Lấy danh sách gợi ý AI thành công');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Gợi ý cây cảnh tương tự (Item-to-Item Cosine Similarity) cho trang chi tiết
   */
  static async getSimilarPlants(req: Request, res: Response, next: NextFunction) {
    try {
      const { productId } = req.params;
      const topN = Number(req.query.topN) || 4;
      const similar = await RecommendationService.getSimilarPlants(productId, topN);
      return ResponseHelper.success(res, similar, 'Lấy danh sách cây cảnh tương tự thành công');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Gợi ý mua kèm (Cross-sell) cho Giỏ hàng / Checkout
   */
  static async getCrossSellForCart(req: Request, res: Response, next: NextFunction) {
    try {
      const { productIds, topN } = req.body;
      const recommendations = await RecommendationService.getCrossSellForCart(
        Array.isArray(productIds) ? productIds : [],
        Number(topN) || 3
      );
      return ResponseHelper.success(res, recommendations, 'Lấy gợi ý mua kèm giỏ hàng thành công');
    } catch (error) {
      next(error);
    }
  }
}
