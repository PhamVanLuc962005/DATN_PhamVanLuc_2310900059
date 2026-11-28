import { Router } from 'express';
import { CmsController } from './cms.controller';
import { authenticate, authorize } from '../../middlewares/auth.middleware';

const router = Router();

// Public routes
router.get('/banners', CmsController.getPublicBanners);
router.get('/posts', CmsController.getPublicPosts);
router.get('/posts/:slug', CmsController.getPostBySlug);

// Admin routes
router.get('/admin/banners', authenticate, authorize(['ADMIN']), CmsController.adminGetAllBanners);
router.post('/admin/banners', authenticate, authorize(['ADMIN']), CmsController.adminCreateBanner);
router.put('/admin/banners/:id', authenticate, authorize(['ADMIN']), CmsController.adminUpdateBanner);
router.delete('/admin/banners/:id', authenticate, authorize(['ADMIN']), CmsController.adminDeleteBanner);

router.get('/admin/posts', authenticate, authorize(['ADMIN']), CmsController.adminGetAllPosts);
router.post('/admin/posts', authenticate, authorize(['ADMIN']), CmsController.adminCreatePost);
router.put('/admin/posts/:id', authenticate, authorize(['ADMIN']), CmsController.adminUpdatePost);
router.delete('/admin/posts/:id', authenticate, authorize(['ADMIN']), CmsController.adminDeletePost);

export default router;
