import { Response, NextFunction } from 'express';
import { WishlistService } from './wishlist.service';
import { ResponseHelper } from '../../common/response.util';
import { AuthRequest } from '../../middlewares/auth.middleware';

export class WishlistController {
  static async getWishlist(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const items = await WishlistService.getWishlist(req.user!.id);
      return ResponseHelper.success(res, items, 'Lấy danh sách yêu thích thành công');
    } catch (error) {
      next(error);
    }
  }

  static async toggleWishlist(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await WishlistService.toggleWishlist(req.user!.id, req.params.productId);
      return ResponseHelper.success(res, result, result.message);
    } catch (error) {
      next(error);
    }
  }

  static async removeFromWishlist(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await WishlistService.removeFromWishlist(req.user!.id, req.params.productId);
      return ResponseHelper.success(res, null, result.message);
    } catch (error) {
      next(error);
    }
  }
}

