import { Request, Response, NextFunction } from 'express';
import { SurveyService } from './survey.service';
import { ResponseHelper } from '../../common/response.util';
import { AuthRequest } from '../../middlewares/auth.middleware';

export class SurveyController {
  static async getQuestions(req: Request, res: Response, next: NextFunction) {
    try {
      const questions = await SurveyService.getQuestions();
      return ResponseHelper.success(res, questions, 'Lấy danh sách câu hỏi khảo sát thành công');
    } catch (error) {
      next(error);
    }
  }

  static async submitSurvey(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { answers } = req.body;
      const userId = req.user?.id;
      const result = await SurveyService.submitSurvey(userId, answers || {});
      return ResponseHelper.success(res, result, 'Khảo sát hoàn tất, đã tạo gợi ý cá nhân hóa');
    } catch (error) {
      next(error);
    }
  }

  static async getMyProfile(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.id;
      const profile = await SurveyService.getMyProfile(userId);
      return ResponseHelper.success(res, profile, 'Lấy hồ sơ sở thích cá nhân thành công');
    } catch (error) {
      next(error);
    }
  }

  static async updateMyProfile(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.id;
      const updated = await SurveyService.updateMyProfile(userId, req.body);
      return ResponseHelper.success(res, updated, 'Cập nhật tiêu chí Gu Cây thành công');
    } catch (error) {
      next(error);
    }
  }

  static async deleteMyProfile(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.id;
      const result = await SurveyService.deleteMyProfile(userId);
      return ResponseHelper.success(res, null, result.message);
    } catch (error) {
      next(error);
    }
  }

  static async getProfileHistory(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.id;
      const history = await SurveyService.getProfileHistory(userId);
      return ResponseHelper.success(res, history, 'Lấy lịch sử chọn Gu Cây thành công');
    } catch (error) {
      next(error);
    }
  }

  static async restoreFromHistory(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.id;
      const { historyId } = req.params;
      const restored = await SurveyService.restoreFromHistory(userId, historyId);
      return ResponseHelper.success(res, restored, 'Khôi phục Gu Cây từ lịch sử thành công');
    } catch (error) {
      next(error);
    }
  }
}
