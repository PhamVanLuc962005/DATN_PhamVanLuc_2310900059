import { z } from 'zod';
import { LightRequirement, WaterNeed, PlacementSpace, CareDifficulty } from '@prisma/client';

export const plantAttributeSchema = z.object({
  lightRequirement: z.nativeEnum(LightRequirement, {
    errorMap: () => ({ message: 'Vui lòng chọn điều kiện ánh sáng hợp lệ' }),
  }),
  waterNeed: z.nativeEnum(WaterNeed, {
    errorMap: () => ({ message: 'Vui lòng chọn nhu cầu nước hợp lệ' }),
  }),
  placementSpace: z.nativeEnum(PlacementSpace, {
    errorMap: () => ({ message: 'Vui lòng chọn không gian đặt cây hợp lệ' }),
  }),
  careDifficulty: z.nativeEnum(CareDifficulty, {
    errorMap: () => ({ message: 'Vui lòng chọn mức độ chăm sóc hợp lệ' }),
  }),
  temperatureRange: z.string().optional(),
  environment: z.string().optional(),
  isPetFriendly: z.boolean().default(false),
  isAirPurifying: z.boolean().default(true),
  careInstructions: z.string().optional(),
});

export const createProductSchema = z.object({
  categoryId: z.string().uuid('ID danh mục không hợp lệ'),
  name: z.string().min(2, 'Tên cây cảnh phải có ít nhất 2 ký tự'),
  slug: z.string().optional(),
  sku: z.string().optional(),
  shortDesc: z.string().optional(),
  description: z.string().optional(),
  originalPrice: z.number().positive('Giá gốc phải lớn hơn 0'),
  salePrice: z.number().positive('Giá khuyến mãi phải lớn hơn 0').optional().nullable(),
  stockQuantity: z.number().int().min(0, 'Số lượng tồn kho không được âm').default(0),
  isActive: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  images: z.array(
    z.object({
      imageUrl: z.string().url('URL ảnh không hợp lệ'),
      isPrimary: z.boolean().optional(),
      displayOrder: z.number().int().optional(),
    })
  ).optional().default([]),
  attributes: plantAttributeSchema.optional(),
});

export const updateProductSchema = createProductSchema.partial();

