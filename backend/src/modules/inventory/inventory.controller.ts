import { Request, Response, NextFunction } from 'express';
import { InventoryService } from './inventory.service';
import { ResponseHelper } from '../../common/response.util';
import { AuthRequest } from '../../middlewares/auth.middleware';

export class InventoryController {
  static async getInventory(req: Request, res: Response, next: NextFunction) {
    try {
      const filters = {
        search: req.query.search as string,
        status: req.query.status as any,
      };
      const result = await InventoryService.getInventory(filters);
      return ResponseHelper.success(res, result, 'Lấy dữ liệu kho hàng thành công');
    } catch (error) {
      next(error);
    }
  }

  static async adjustStock(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { productId, quantityChange, transactionType, reason } = req.body;
      const result = await InventoryService.adjustStock({
        productId,
        quantityChange: Number(quantityChange),
        transactionType,
        reason,
        createdBy: req.user?.email || 'Admin',
      });
      return ResponseHelper.success(res, result, 'Điều chỉnh số lượng kho thành công');
    } catch (error) {
      next(error);
    }
  }

  static async getTransactionHistory(req: Request, res: Response, next: NextFunction) {
    try {
      const productId = req.query.productId as string;
      const history = await InventoryService.getTransactionHistory(productId);
      return ResponseHelper.success(res, history, 'Lấy lịch sử biến động kho thành công');
    } catch (error) {
      next(error);
    }
  }
}

