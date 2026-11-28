import { Router } from 'express';
import { OrderController } from './order.controller';
import { authenticate, authorize } from '../../middlewares/auth.middleware';

const router = Router();

// Khách hàng
router.post('/', authenticate, OrderController.createOrder);
router.get('/my-orders', authenticate, OrderController.getMyOrders);
router.get('/:idOrCode', authenticate, OrderController.getOrderById);
router.put('/:id/cancel', authenticate, OrderController.cancelOrder);

// Quản trị viên
router.get('/admin/all', authenticate, authorize(['ADMIN']), OrderController.adminGetAllOrders);
router.put('/admin/:id/status', authenticate, authorize(['ADMIN']), OrderController.adminUpdateStatus);

export default router;

