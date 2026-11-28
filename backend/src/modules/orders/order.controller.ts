import { Request, Response, NextFunction } from 'express';
import { OrderService } from './order.service';
import { ResponseHelper } from '../../common/response.util';
import { createOrderSchema, cancelOrderSchema } from './order.validation';
import { AuthRequest } from '../../middlewares/auth.middleware';

export class OrderController {
  static async createOrder(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const validated = createOrderSchema.parse(req.body);
      const order = await OrderService.createOrder(req.user!.id, validated);
      return ResponseHelper.success(res, order, 'Đặt hàng thành công', 201);
    } catch (error) {
      next(error);
    }
  }

  static async getMyOrders(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const status = req.query.status as any;
      const orders = await OrderService.getMyOrders(req.user!.id, status);
      return ResponseHelper.success(res, orders, 'Lấy danh sách đơn hàng thành công');
    } catch (error) {
      next(error);
    }
  }

  static async getOrderById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const isAdmin = req.user?.role === 'ADMIN';
      const order = await OrderService.getOrderById(req.params.idOrCode, req.user!.id, isAdmin);
      return ResponseHelper.success(res, order, 'Lấy chi tiết đơn hàng thành công');
    } catch (error) {
      next(error);
    }
  }

  static async cancelOrder(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const validated = cancelOrderSchema.parse(req.body);
      const order = await OrderService.cancelOrder(req.user!.id, req.params.id, validated.reason);
      return ResponseHelper.success(res, order, 'Đã hủy đơn hàng và hoàn lại số lượng kho');
    } catch (error) {
      next(error);
    }
  }

  // ADMIN ENDPOINTS
  static async adminGetAllOrders(req: Request, res: Response, next: NextFunction) {
    try {
      const filters = {
        status: req.query.status as any,
        search: req.query.search as string,
      };
      const orders = await OrderService.adminGetAllOrders(filters);
      return ResponseHelper.success(res, orders, 'Lấy toàn bộ đơn hàng thành công');
    } catch (error) {
      next(error);
    }
  }

  static async adminUpdateStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const { status, paymentStatus, note } = req.body;
      const order = await OrderService.adminUpdateStatus(req.params.id, status, paymentStatus, note);
      return ResponseHelper.success(res, order, 'Cập nhật trạng thái đơn hàng thành công');
    } catch (error) {
      next(error);
    }
  }
}

