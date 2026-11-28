import { Request, Response, NextFunction } from 'express';
import { CouponService } from './coupon.service';
import { ResponseHelper } from '../../common/response.util';
import { validateCouponSchema, createCouponSchema } from './coupon.validation';

export class CouponController {
  static async validateCoupon(req: Request, res: Response, next: NextFunction) {
    try {
      const validated = validateCouponSchema.parse(req.body);
      const result = await CouponService.validateCoupon(validated.code, validated.subtotal);
      return ResponseHelper.success(res, result, 'Áp dụng mã giảm giá thành công');
    } catch (error) {
      next(error);
    }
  }

  static async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const coupons = await CouponService.getAll();
      return ResponseHelper.success(res, coupons, 'Lấy danh sách mã giảm giá thành công');
    } catch (error) {
      next(error);
    }
  }

  static async create(req: Request, res: Response, next: NextFunction) {
    try {
      const validated = createCouponSchema.parse(req.body);
      const coupon = await CouponService.create(validated);
      return ResponseHelper.success(res, coupon, 'Tạo mã giảm giá mới thành công', 201);
    } catch (error) {
      next(error);
    }
  }

  static async delete(req: Request, res: Response, next: NextFunction) {
    try {
      await CouponService.delete(req.params.id);
      return ResponseHelper.success(res, null, 'Xóa mã giảm giá thành công');
    } catch (error) {
      next(error);
    }
  }
}

