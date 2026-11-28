import { z } from 'zod';
import { DiscountType } from '@prisma/client';

export const validateCouponSchema = z.object({
  code: z.string().min(1, 'Mã giảm giá không được để trống'),
  subtotal: z.number().min(0, 'Tổng tiền đơn hàng không hợp lệ'),
});

export const createCouponSchema = z.object({
  code: z.string().min(3, 'Mã giảm giá phải có ít nhất 3 ký tự').toUpperCase(),
  description: z.string().optional(),
  discountType: z.nativeEnum(DiscountType),
  discountValue: z.number().positive('Giá trị giảm phải lớn hơn 0'),
  minOrderValue: z.number().min(0).default(0),
  maxDiscountAmount: z.number().positive().optional().nullable(),
  usageLimit: z.number().int().positive().optional().nullable(),
  startDate: z.string().datetime(),
  endDate: z.string().datetime(),
  isActive: z.boolean().default(true),
});

