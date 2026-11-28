import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import { errorHandler } from './middlewares/error.middleware';
import { ResponseHelper } from './common/response.util';

// Import Route Modules
import authRoutes from './modules/auth/auth.routes';
import categoryRoutes from './modules/categories/category.routes';
import productRoutes from './modules/products/product.routes';
import userRoutes from './modules/users/user.routes';
import wishlistRoutes from './modules/wishlist/wishlist.routes';
import cartRoutes from './modules/cart/cart.routes';
import couponRoutes from './modules/coupons/coupon.routes';
import orderRoutes from './modules/orders/order.routes';
import inventoryRoutes from './modules/inventory/inventory.routes';
import reviewRoutes from './modules/reviews/review.routes';
import cmsRoutes from './modules/cms/cms.routes';
import recommendationRoutes from './modules/recommendations/recommendation.routes';
import surveyRoutes from './modules/survey/survey.routes';
import trackingRoutes from './modules/tracking/tracking.routes';
import analyticsRoutes from './modules/analytics/analytics.routes';
import notificationRoutes from './modules/notifications/notification.routes';

export const createApp = () => {
  const app = express();

  // Middlewares nền tảng
  app.use(cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
    credentials: true,
  }));
  app.use(express.json({ limit: '25mb' }));
  app.use(express.urlencoded({ extended: true, limit: '25mb' }));
  app.use(morgan('dev'));

  // Health check endpoint
  app.get('/api/health', (req, res) => {
    return ResponseHelper.success(res, {
      status: 'OK',
      service: 'Moc Vien Plant Backend API',
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || 'development',
    }, 'Mộc Viên API đang hoạt động bình thường');
  });

  // API Route Handlers
  app.use('/api/auth', authRoutes);
  app.use('/api/categories', categoryRoutes);
  app.use('/api/products', productRoutes);
  app.use('/api/users', userRoutes);
  app.use('/api/wishlist', wishlistRoutes);
  app.use('/api/cart', cartRoutes);
  app.use('/api/coupons', couponRoutes);
  app.use('/api/orders', orderRoutes);
  app.use('/api/inventory', inventoryRoutes);
  app.use('/api/reviews', reviewRoutes);
  app.use('/api/cms', cmsRoutes);
  app.use('/api/recommendations', recommendationRoutes);
  app.use('/api/survey', surveyRoutes);
  app.use('/api/tracking', trackingRoutes);
  app.use('/api/analytics', analyticsRoutes);
  app.use('/api/notifications', notificationRoutes);

  // Global Error Handler
  app.use(errorHandler);

  return app;
};
