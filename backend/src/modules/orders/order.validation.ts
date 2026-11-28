import { z } from 'zod';
import { PaymentMethod } from '@prisma/client';

export const createOrderSchema = z.object({
  recipientName: z.string().min(2, 'Vui lòng nhập tên người nhận hàng'),
  phoneNumber: z.string().min(8, 'Số điện thoại người nhận không hợp lệ'),
  shippingAddress: z.string().min(5, 'Địa chỉ giao hàng chi tiết không được để trống'),
  paymentMethod: z.nativeEnum(PaymentMethod, {
    errorMap: () => ({ message: 'Phương thức thanh toán phải là COD hoặc BANK_TRANSFER' }),
  }),
  couponCode: z.string().optional().nullable(),
  note: z.string().optional().nullable(),
});

export const cancelOrderSchema = z.object({
  reason: z.string().min(3, 'Vui lòng cung cấp lý do hủy đơn hàng'),
});

