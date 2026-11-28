import { Router } from 'express';
import { SurveyController } from './survey.controller';
import { authenticate, optionalAuthenticate } from '../../middlewares/auth.middleware';

const router = Router();

// Lấy danh sách câu hỏi khảo sát
router.get('/questions', SurveyController.getQuestions);

// Nộp câu trả lời bài khảo sát (Khách hoặc Thành viên)
router.post('/submit', optionalAuthenticate, SurveyController.submitSurvey);

// Xem hồ sơ sở thích cá nhân của User
router.get('/my-profile', authenticate, SurveyController.getMyProfile);

// Cập nhật / Sửa trực tiếp các tiêu chí trong hồ sơ Gu Cây
router.put('/my-profile', authenticate, SurveyController.updateMyProfile);

// Xóa hồ sơ Gu Cây (Reset về mặc định)
router.delete('/my-profile', authenticate, SurveyController.deleteMyProfile);

// Xem lịch sử các lần chọn gu / khảo sát
router.get('/history', authenticate, SurveyController.getProfileHistory);

// Khôi phục gu cây từ một bản ghi trong lịch sử
router.post('/restore/:historyId', authenticate, SurveyController.restoreFromHistory);

export default router;
