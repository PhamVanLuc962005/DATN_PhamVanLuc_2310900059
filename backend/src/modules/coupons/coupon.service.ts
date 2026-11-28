import { prisma } from '../../config/prisma';
import { AppError } from '../../middlewares/error.middleware';
import { DiscountType } from '@prisma/client';

export class CouponService {
  static async validateCoupon(code: string, subtotal: number) {
    const coupon = await prisma.coupon.findUnique({
      where: { code: code.toUpperCase().trim() },
    });

    if (!coupon || !coupon.isActive) {
      throw new AppError('Mã giảm giá không tồn tại hoặc đã ngừng áp dụng', 404);
    }

    const now = new Date();
    if (now < coupon.startDate) {
      throw new AppError('Mã giảm giá chưa đến đợt áp dụng', 400);
    }

    if (now > coupon.endDate) {
      throw new AppError('Mã giảm giá đã hết hạn sử dụng', 400);
    }

    if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
      throw new AppError('Mã giảm giá đã hết số lượt sử dụng', 400);
    }

    const minOrderVal = Number(coupon.minOrderValue || 0);
    if (subtotal < minOrderVal) {
      throw new AppError(`Đơn hàng phải tối thiểu ${minOrderVal.toLocaleString()} đ để sử dụng mã này`, 400);
    }

    // Tính toán số tiền được giảm
    let discountAmount = 0;
    if (coupon.discountType === DiscountType.PERCENTAGE) {
      discountAmount = (subtotal * Number(coupon.discountValue)) / 100;
      if (coupon.maxDiscountAmount && discountAmount > Number(coupon.maxDiscountAmount)) {
        discountAmount = Number(coupon.maxDiscountAmount);
      }
    } else {
      discountAmount = Math.min(subtotal, Number(coupon.discountValue));
    }

    return {
      couponId: coupon.id,
      code: coupon.code,
      discountType: coupon.discountType,
      discountValue: Number(coupon.discountValue),
      discountAmount: Math.round(discountAmount),
      finalTotal: Math.max(0, subtotal - Math.round(discountAmount)),
    };
  }

  static async getAll() {
    return prisma.coupon.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  static async create(data: any) {
    const existing = await prisma.coupon.findUnique({
      where: { code: data.code.toUpperCase() },
    });

    if (existing) {
      throw new AppError('Mã giảm giá này đã tồn tại', 400);
    }

    return prisma.coupon.create({
      data: {
        code: data.code.toUpperCase(),
        description: data.description,
        discountType: data.discountType,
        discountValue: data.discountValue,
        minOrderValue: data.minOrderValue,
        maxDiscountAmount: data.maxDiscountAmount,
        usageLimit: data.usageLimit,
        startDate: new Date(data.startDate),
        endDate: new Date(data.endDate),
        isActive: data.isActive,
      },
    });
  }

  static async delete(id: string) {
    return prisma.coupon.delete({ where: { id } });
  }
}

