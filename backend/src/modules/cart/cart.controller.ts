import { Response, NextFunction } from 'express';
import { CartService } from './cart.service';
import { ResponseHelper } from '../../common/response.util';
import { AuthRequest } from '../../middlewares/auth.middleware';

export class CartController {
  static async getCart(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const cart = await CartService.getCart(req.user!.id);
      return ResponseHelper.success(res, cart, 'Lấy giỏ hàng thành công');
    } catch (error) {
      next(error);
    }
  }

  static async addToCart(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { productId, quantity } = req.body;
      const cart = await CartService.addToCart(req.user!.id, productId, Number(quantity) || 1);
      return ResponseHelper.success(res, cart, 'Đã thêm cây cảnh vào giỏ hàng');
    } catch (error) {
      next(error);
    }
  }

  static async updateQuantity(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { quantity } = req.body;
      const cart = await CartService.updateQuantity(req.user!.id, req.params.itemId, Number(quantity));
      return ResponseHelper.success(res, cart, 'Cập nhật số lượng thành công');
    } catch (error) {
      next(error);
    }
  }

  static async removeItem(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const cart = await CartService.removeItem(req.user!.id, req.params.itemId);
      return ResponseHelper.success(res, cart, 'Đã xóa sản phẩm khỏi giỏ hàng');
    } catch (error) {
      next(error);
    }
  }

  static async clearCart(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await CartService.clearCart(req.user!.id);
      return ResponseHelper.success(res, null, result.message);
    } catch (error) {
      next(error);
    }
  }
}

