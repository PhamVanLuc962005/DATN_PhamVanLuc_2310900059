import { prisma } from '../../config/prisma';
import { NotificationType } from '@prisma/client';

export interface CreateNotificationParams {
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  linkUrl?: string;
  metadata?: any;
}

export class NotificationService {
  /**
   * Tạo thông báo mới cho người dùng
   */
  static async create(params: CreateNotificationParams) {
    return prisma.notification.create({
      data: {
        userId: params.userId,
        type: params.type,
        title: params.title,
        message: params.message,
        linkUrl: params.linkUrl,
        metadata: params.metadata || {},
        isRead: false,
      },
    });
  }

  /**
   * Lấy danh sách thông báo của người dùng (tự động tạo thông báo mẫu nếu mới tinh)
   */
  static async getMyNotifications(userId: string, isRead?: boolean) {
    const where: any = { userId };
    if (isRead !== undefined) {
      where.isRead = isRead;
    }

    let notifications = await prisma.notification.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    // Nếu người dùng chưa có thông báo nào, tự động tạo 3 thông báo mẫu chào mừng, voucher và mẹo chăm cây
    if (notifications.length === 0 && isRead === undefined) {
      await this.seedWelcomeNotifications(userId);
      notifications = await prisma.notification.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: 50,
      });
    }

    const unreadCount = await prisma.notification.count({
      where: { userId, isRead: false },
    });

    return {
      notifications,
      unreadCount,
    };
  }

  /**
   * Đánh dấu 1 thông báo là đã đọc
   */
  static async markAsRead(userId: string, notificationId: string) {
    return prisma.notification.updateMany({
      where: { id: notificationId, userId },
      data: { isRead: true },
    });
  }

  /**
   * Đánh dấu tất cả thông báo là đã đọc
   */
  static async markAllAsRead(userId: string) {
    return prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true },
    });
  }

  /**
   * Xóa một thông báo
   */
  static async deleteNotification(userId: string, notificationId: string) {
    return prisma.notification.deleteMany({
      where: { id: notificationId, userId },
    });
  }

  /**
   * Tạo thông báo chào mừng & mẹo sinh học khi người dùng kích hoạt
   */
  private static async seedWelcomeNotifications(userId: string) {
    const defaultNotifs: Array<{
      type: NotificationType;
      title: string;
      message: string;
      linkUrl?: string;
    }> = [
      {
        type: NotificationType.PROMOTION,
        title: 'Tặng bạn mã ưu đãi MOCVIEN10',
        message: 'Chào mừng bạn đến với Mộc Viên! Nhập mã MOCVIEN10 tại bước thanh toán để được giảm ngay 10% cho đơn hàng cây cảnh đầu tiên.',
        linkUrl: '/products',
      },
      {
        type: NotificationType.AI_RECOMMENDATION,
        title: 'Khám phá gu cây cảnh cá nhân hóa AI',
        message: 'Chỉ với 1 phút làm trắc nghiệm 6 câu hỏi, AI Mộc Viên sẽ phân tích không gian sống và mức đón nắng để gợi ý chậu cây hoàn hảo cho bạn.',
        linkUrl: '/survey',
      },
      {
        type: NotificationType.PLANT_CARE,
        title: 'Mẹo chăm sóc cây trong nhà từ chuyên gia',
        message: 'Cây nội thất thường chết do tưới quá nhiều nước hơn là thiếu nước. Hãy kiểm tra độ ẩm của đất sâu 2cm trước khi tưới bạn nhé!',
        linkUrl: '/blog',
      },
    ];

    for (const n of defaultNotifs) {
      await prisma.notification.create({
        data: {
          userId,
          type: n.type,
          title: n.title,
          message: n.message,
          linkUrl: n.linkUrl,
          isRead: false,
        },
      });
    }
  }
}

