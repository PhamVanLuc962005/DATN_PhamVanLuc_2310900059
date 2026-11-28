import { Request, Response, NextFunction } from 'express';
import { ReviewService } from './review.service';
import { ResponseHelper } from '../../common/response.util';
import { createReviewSchema } from './review.validation';
import { AuthRequest } from '../../middlewares/auth.middleware';

export class ReviewController {
  static async createReview(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const validated = createReviewSchema.parse(req.body);
      const review = await ReviewService.createReview(req.user!.id, validated);
      return ResponseHelper.success(res, review, 'Gửi đánh giá sản phẩm thành công', 201);
    } catch (error) {
      next(error);
    }
  }

  static async getProductReviews(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await ReviewService.getProductReviews(req.params.productId);
      return ResponseHelper.success(res, result, 'Lấy danh sách đánh giá thành công');
    } catch (error) {
      next(error);
    }
  }

  static async adminGetAll(req: Request, res: Response, next: NextFunction) {
    try {
      const reviews = await ReviewService.adminGetAllReviews();
      return ResponseHelper.success(res, reviews, 'Lấy toàn bộ đánh giá thành công');
    } catch (error) {
      next(error);
    }
  }

  static async adminToggleVisibility(req: Request, res: Response, next: NextFunction) {
    try {
      const review = await ReviewService.adminToggleVisibility(req.params.id);
      return ResponseHelper.success(res, review, `Đã ${review.isVisible ? 'hiển thị' : 'ẩn'} đánh giá thành công`);
    } catch (error) {
      next(error);
    }
  }

  static async adminReply(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { replyComment, adminName } = req.body;
      if (!replyComment || !replyComment.trim()) {
        return ResponseHelper.error(res, 'Nội dung phản hồi không được để trống', 400);
      }
      const review = await ReviewService.adminReplyReview(
        req.params.id,
        replyComment.trim(),
        adminName || 'Chuyên gia Mộc Viên'
      );
      return ResponseHelper.success(res, review, 'Phản hồi đánh giá thành công');
    } catch (error) {
      next(error);
    }
  }
}

