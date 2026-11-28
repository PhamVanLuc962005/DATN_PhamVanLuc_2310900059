import { prisma } from '../../config/prisma';
import { AppError } from '../../middlewares/error.middleware';
import { OrderStatus, NotificationType } from '@prisma/client';
import { NotificationService } from '../notifications/notification.service';

export class ReviewService {
  static async createReview(userId: string, data: {
    productId: string;
    orderId: string;
    rating: number;
    comment?: string;
  }) {
    // 1. Kiểm tra đơn hàng có tồn tại và thuộc về user không
    const order = await prisma.order.findUnique({
      where: { id: data.orderId },
      include: { items: true },
    });

    if (!order || order.userId !== userId) {
      throw new AppError('Đơn hàng không tồn tại hoặc không thuộc tài khoản của bạn', 404);
    }

    // 2. Kiểm tra điều kiện chỉ được đánh giá khi đơn đã giao thành công (DELIVERED)
    if (order.orderStatus !== OrderStatus.DELIVERED) {
      throw new AppError('Bạn chỉ có thể gửi đánh giá sau khi đơn hàng đã được giao thành công', 400);
    }

    // 3. Kiểm tra sản phẩm có nằm trong đơn hàng này không
    const itemInOrder = order.items.find((it) => it.productId === data.productId);
    if (!itemInOrder) {
      throw new AppError('Sản phẩm này không nằm trong đơn hàng của bạn', 400);
    }

    // 4. Kiểm tra đã đánh giá chưa (ràng buộc duy nhất)
    const existing = await prisma.review.findUnique({
      where: {
        userId_productId_orderId: {
          userId,
          productId: data.productId,
          orderId: data.orderId,
        },
      },
    });

    if (existing) {
      throw new AppError('Bạn đã gửi đánh giá cho sản phẩm này trong đơn hàng rồi', 400);
    }

    return prisma.review.create({
      data: {
        userId,
        productId: data.productId,
        orderId: data.orderId,
        rating: data.rating,
        comment: data.comment,
        isVisible: true,
      },
      include: {
        user: { select: { fullName: true, avatarUrl: true } },
      },
    });
  }

  static async getProductReviews(productId: string) {
    const reviews = await prisma.review.findMany({
      where: {
        productId,
        isVisible: true,
      },
      include: {
        user: { select: { fullName: true, avatarUrl: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    const total = reviews.length;
    const averageRating = total > 0
      ? Number((reviews.reduce((acc, r) => acc + r.rating, 0) / total).toFixed(1))
      : 5.0;

    const ratingBreakdown = {
      5: reviews.filter((r) => r.rating === 5).length,
      4: reviews.filter((r) => r.rating === 4).length,
      3: reviews.filter((r) => r.rating === 3).length,
      2: reviews.filter((r) => r.rating === 2).length,
      1: reviews.filter((r) => r.rating === 1).length,
    };

    return {
      reviews,
      total,
      averageRating,
      ratingBreakdown,
    };
  }

  static async adminGetAllReviews() {
    return prisma.review.findMany({
      include: {
        product: { select: { id: true, name: true, sku: true } },
        user: { select: { id: true, fullName: true, email: true } },
        order: { select: { orderCode: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  static async adminToggleVisibility(reviewId: string) {
    const review = await prisma.review.findUnique({ where: { id: reviewId } });
    if (!review) throw new AppError('Đánh giá không tồn tại', 404);

    return prisma.review.update({
      where: { id: reviewId },
      data: { isVisible: !review.isVisible },
    });
  }

  static async adminReplyReview(reviewId: string, replyComment: string, adminName = 'Chuyên gia Mộc Viên') {
    const review = await prisma.review.findUnique({
      where: { id: reviewId },
      include: {
        product: { select: { id: true, name: true, slug: true } },
        user: { select: { id: true, fullName: true } },
      },
    });

    if (!review) throw new AppError('Đánh giá không tồn tại', 404);

    const updated = await prisma.review.update({
      where: { id: reviewId },
      data: {
        replyComment,
        repliedAt: new Date(),
        repliedBy: adminName,
      },
      include: {
        product: { select: { id: true, name: true, sku: true } },
        user: { select: { id: true, fullName: true, email: true } },
        order: { select: { orderCode: true } },
      },
    });

    // Tạo thông báo cho người dùng
    if (review.userId) {
      NotificationService.create({
        userId: review.userId,
        type: NotificationType.REVIEW_REPLY,
        title: 'Mộc Viên đã phản hồi đánh giá của bạn',
        message: `${adminName} đã trả lời đánh giá về cây "${review.product.name}": "${replyComment}"`,
        linkUrl: `/products/${review.product.slug}`,
        metadata: { reviewId: review.id, productId: review.productId },
      }).catch((e) => console.error('Lỗi gửi notification review reply:', e));
    }

    return updated;
  }
}

