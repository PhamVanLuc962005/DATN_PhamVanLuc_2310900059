import { z } from 'zod';

export const createReviewSchema = z.object({
  productId: z.string().uuid('ID sản phẩm không hợp lệ'),
  orderId: z.string().uuid('ID đơn hàng không hợp lệ'),
  rating: z.number().int().min(1, 'Đánh giá tối thiểu 1 sao').max(5, 'Đánh giá tối đa 5 sao'),
  comment: z.string().max(1000, 'Nội dung nhận xét tối đa 1000 ký tự').optional(),
});

