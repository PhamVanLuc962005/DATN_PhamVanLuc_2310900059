import { Request, Response, NextFunction } from 'express';
import { CategoryService } from './category.service';
import { ResponseHelper } from '../../common/response.util';
import { createCategorySchema, updateCategorySchema } from './category.validation';

export class CategoryController {
  static async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const includeInactive = req.query.all === 'true';
      const categories = await CategoryService.getAll(includeInactive);
      return ResponseHelper.success(res, categories, 'Lấy danh sách danh mục thành công');
    } catch (error) {
      next(error);
    }
  }

  static async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const category = await CategoryService.getByIdOrSlug(req.params.id);
      return ResponseHelper.success(res, category, 'Lấy chi tiết danh mục thành công');
    } catch (error) {
      next(error);
    }
  }

  static async create(req: Request, res: Response, next: NextFunction) {
    try {
      const validated = createCategorySchema.parse(req.body);
      const category = await CategoryService.create(validated);
      return ResponseHelper.success(res, category, 'Tạo danh mục mới thành công', 201);
    } catch (error) {
      next(error);
    }
  }

  static async update(req: Request, res: Response, next: NextFunction) {
    try {
      const validated = updateCategorySchema.parse(req.body);
      const category = await CategoryService.update(req.params.id, validated);
      return ResponseHelper.success(res, category, 'Cập nhật danh mục thành công');
    } catch (error) {
      next(error);
    }
  }

  static async delete(req: Request, res: Response, next: NextFunction) {
    try {
      await CategoryService.delete(req.params.id);
      return ResponseHelper.success(res, null, 'Xóa danh mục thành công');
    } catch (error) {
      next(error);
    }
  }
}

