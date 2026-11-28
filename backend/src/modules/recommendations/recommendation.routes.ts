import { Router } from 'express';
import { RecommendationController } from './recommendation.controller';
import { optionalAuthenticate } from '../../middlewares/auth.middleware';

const router = Router();

// Gợi ý Hybrid cá nhân hóa (Trang chủ & Toàn sàn - Hỗ trợ cả Member lẫn Guest)
router.get('/for-you', optionalAuthenticate, RecommendationController.getHybridFeed);
router.get('/my-feed', optionalAuthenticate, RecommendationController.getHybridFeed);

// Cây cảnh có đặc tính sinh học tương tự (Item-to-Item Cosine Similarity)
router.get('/similar/:productId', RecommendationController.getSimilarPlants);

// Gợi ý mua kèm giỏ hàng (Cart Cross-sell)
router.post('/cart-cross-sell', RecommendationController.getCrossSellForCart);

// Gợi ý theo hồ sơ khảo sát Cold-Start
router.post('/profile', RecommendationController.getRecommendationsForProfile);

export default router;
