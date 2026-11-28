import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middlewares/auth.middleware';
import { NotificationService } from './notification.service';
import { ResponseHelper } from '../../common/response.util';

export class NotificationController {
  static async getMyNotifications(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const isRead = req.query.is_read !== undefined ? req.query.is_read === 'true' : undefined;
      const result = await NotificationService.getMyNotifications(req.user!.id, isRead);
      return ResponseHelper.success(res, result, 'Lấy danh sách thông báo thành công');
    } catch (error) {
      next(error);
    }
  }

  static async markAsRead(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      await NotificationService.markAsRead(req.user!.id, req.params.id);
      return ResponseHelper.success(res, null, 'Đã đánh dấu thông báo là đã đọc');
    } catch (error) {
      next(error);
    }
  }

  static async markAllAsRead(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      await NotificationService.markAllAsRead(req.user!.id);
      return ResponseHelper.success(res, null, 'Đã đánh dấu tất cả là đã đọc');
    } catch (error) {
      next(error);
    }
  }

  static async deleteNotification(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      await NotificationService.deleteNotification(req.user!.id, req.params.id);
      return ResponseHelper.success(res, null, 'Đã xóa thông báo thành công');
    } catch (error) {
      next(error);
    }
  }
}

