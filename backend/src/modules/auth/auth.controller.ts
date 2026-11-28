import { Request, Response, NextFunction } from 'express';
import { AuthService } from './auth.service';
import { ResponseHelper } from '../../common/response.util';
import { registerSchema, loginSchema, refreshTokenSchema } from './auth.validation';
import { AuthRequest } from '../../middlewares/auth.middleware';

export class AuthController {
  static async register(req: Request, res: Response, next: NextFunction) {
    try {
      const validated = registerSchema.parse(req.body);
      const result = await AuthService.register(validated);
      return ResponseHelper.success(res, result, 'Đăng ký tài khoản thành công', 201);
    } catch (error) {
      next(error);
    }
  }

  static async login(req: Request, res: Response, next: NextFunction) {
    try {
      const validated = loginSchema.parse(req.body);
      const result = await AuthService.login(validated);
      return ResponseHelper.success(res, result, 'Đăng nhập thành công', 200);
    } catch (error) {
      next(error);
    }
  }

  static async getMe(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const user = await AuthService.getMe(req.user!.id);
      return ResponseHelper.success(res, user, 'Lấy thông tin tài khoản thành công');
    } catch (error) {
      next(error);
    }
  }

  static async refreshToken(req: Request, res: Response, next: NextFunction) {
    try {
      const validated = refreshTokenSchema.parse(req.body);
      const tokens = await AuthService.refreshToken(validated.refreshToken);
      return ResponseHelper.success(res, tokens, 'Làm mới token thành công');
    } catch (error) {
      next(error);
    }
  }

  static async logout(req: Request, res: Response) {
    return ResponseHelper.success(res, null, 'Đăng xuất thành công');
  }
}

