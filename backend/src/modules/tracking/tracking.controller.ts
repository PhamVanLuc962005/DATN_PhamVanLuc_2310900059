import { Request, Response, NextFunction } from 'express';
import { TrackingService } from './tracking.service';
import { ResponseHelper } from '../../common/response.util';
import { AuthRequest } from '../../middlewares/auth.middleware';

export class TrackingController {
  static async logEvent(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { sessionId, eventType, productId, source, metadata } = req.body;
      const userId = req.user?.id;

      if (!eventType) {
        return res.status(400).json({ success: false, message: 'Thiếu trường eventType' });
      }

      const log = await TrackingService.logEvent({
        userId,
        sessionId,
        eventType,
        productId,
        source,
        metadata,
      });

      return ResponseHelper.success(res, { id: log.id }, 'Ghi nhận sự kiện hành vi thành công', 201);
    } catch (error) {
      next(error);
    }
  }

  static async getMyActivity(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.id;
      const summary = await TrackingService.getUserActivitySummary(userId);
      return ResponseHelper.success(res, summary, 'Lấy lịch sử tương tác thành công');
    } catch (error) {
      next(error);
    }
  }

  static async adminGetMetrics(req: Request, res: Response, next: NextFunction) {
    try {
      const metrics = await TrackingService.adminGetTrackingMetrics();
      return ResponseHelper.success(res, metrics, 'Lấy báo cáo chỉ số tracking thành công');
    } catch (error) {
      next(error);
    }
  }
}

