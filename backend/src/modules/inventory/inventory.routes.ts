import { Router } from 'express';
import { InventoryController } from './inventory.controller';
import { authenticate, authorize } from '../../middlewares/auth.middleware';

const router = Router();

router.use(authenticate, authorize(['ADMIN']));

router.get('/', InventoryController.getInventory);
router.post('/adjust', InventoryController.adjustStock);
router.get('/transactions', InventoryController.getTransactionHistory);

export default router;

