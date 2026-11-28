import { prisma } from '../../config/prisma';
import { AppError } from '../../middlewares/error.middleware';
import { BehaviorEventType } from '@prisma/client';

export class WishlistService {
  static async getWishlist(userId: string) {
    const items = await prisma.wishlist.findMany({
      where: { userId },
      include: {
        product: {
          include: {
            category: { select: { id: true, name: true, slug: true } },
            images: {
              where: { isPrimary: true },
              take: 1,
            },
            attributes: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return items.map((item) => ({
      ...item.product,
      wishlistId: item.id,
      addedAt: item.createdAt,
    }));
  }

  static async toggleWishlist(userId: string, productId: string) {
    const product = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      throw new AppError('Cây cảnh không tồn tại', 404);
    }

    const existing = await prisma.wishlist.findUnique({
      where: {
        userId_productId: { userId, productId },
      },
    });

    if (existing) {
      // Đã yêu thích -> Xóa khỏi wishlist
      await prisma.wishlist.delete({
        where: { id: existing.id },
      });

      // Ghi log hành vi
      await prisma.userBehaviorLog.create({
        data: {
          userId,
          eventType: BehaviorEventType.REMOVE_FROM_WISHLIST,
          productId,
        },
      });

      return { isFavorite: false, message: 'Đã xóa khỏi danh sách yêu thích' };
    } else {
      // Chưa yêu thích -> Thêm vào wishlist
      await prisma.wishlist.create({
        data: {
          userId,
          productId,
        },
      });

      // Ghi log hành vi
      await prisma.userBehaviorLog.create({
        data: {
          userId,
          eventType: BehaviorEventType.ADD_TO_WISHLIST,
          productId,
        },
      });

      return { isFavorite: true, message: 'Đã thêm vào danh sách yêu thích' };
    }
  }

  static async removeFromWishlist(userId: string, productId: string) {
    const existing = await prisma.wishlist.findUnique({
      where: {
        userId_productId: { userId, productId },
      },
    });

    if (existing) {
      await prisma.wishlist.delete({ where: { id: existing.id } });
      await prisma.userBehaviorLog.create({
        data: {
          userId,
          eventType: BehaviorEventType.REMOVE_FROM_WISHLIST,
          productId,
        },
      });
    }

    return { message: 'Đã xóa khỏi danh sách yêu thích' };
  }
}

