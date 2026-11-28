import { Router } from 'express';
import { UserController } from './user.controller';
import { authenticate, authorize } from '../../middlewares/auth.middleware';

const router = Router();

// Customer Profile
router.put('/profile', authenticate, UserController.updateProfile);
router.put('/change-password', authenticate, UserController.changePassword);

// Addresses
router.get('/addresses', authenticate, UserController.getAddresses);
router.post('/addresses', authenticate, UserController.createAddress);
router.put('/addresses/:id', authenticate, UserController.updateAddress);
router.put('/addresses/:id/default', authenticate, UserController.setDefaultAddress);
router.delete('/addresses/:id', authenticate, UserController.deleteAddress);

// Admin User Management
router.get('/', authenticate, authorize(['ADMIN']), UserController.adminGetUsers);
router.put('/:id/status', authenticate, authorize(['ADMIN']), UserController.adminToggleUserStatus);

export default router;

