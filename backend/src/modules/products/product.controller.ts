import { Request, Response, NextFunction } from 'express';
import { ProductService } from './product.service';
import { ResponseHelper } from '../../common/response.util';
import { createProductSchema, updateProductSchema } from './product.validation';
import { AuthRequest } from '../../middlewares/auth.middleware';

export class ProductController {
  static async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const filters = {
        page: req.query.page ? Number(req.query.page) : undefined,
        limit: req.query.limit ? Number(req.query.limit) : undefined,
        search: req.query.search as string,
        categoryId: req.query.category_id as string,
        light: req.query.light as any,
        water: req.query.water as any,
        space: req.query.space as any,
        care: req.query.care as any,
        minPrice: req.query.min_price ? Number(req.query.min_price) : undefined,
        maxPrice: req.query.max_price ? Number(req.query.max_price) : undefined,
        isFeatured: req.query.featured ? req.query.featured === 'true' : undefined,
        isActive: req.query.active === 'all' 
          ? ('all' as const) 
          : (req.query.active !== undefined ? req.query.active === 'true' : undefined),
        sort: req.query.sort as any,
      };

      const result = await ProductService.getAll(filters);
      return ResponseHelper.success(res, result.products, 'Lấy danh sách cây cảnh thành công', 200, result.meta);
    } catch (error) {
      next(error);
    }
  }

  static async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const product = await ProductService.getByIdOrSlug(req.params.id);
      return ResponseHelper.success(res, product, 'Lấy chi tiết cây cảnh thành công');
    } catch (error) {
      next(error);
    }
  }

  static async create(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const validated = createProductSchema.parse(req.body);
      const product = await ProductService.create(validated, req.user?.id);
      return ResponseHelper.success(res, product, 'Tạo cây cảnh mới thành công', 201);
    } catch (error) {
      next(error);
    }
  }

  static async update(req: Request, res: Response, next: NextFunction) {
    try {
      const validated = updateProductSchema.parse(req.body);
      const product = await ProductService.update(req.params.id, validated);
      return ResponseHelper.success(res, product, 'Cập nhật cây cảnh thành công');
    } catch (error) {
      next(error);
    }
  }

  static async delete(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await ProductService.delete(req.params.id);
      return ResponseHelper.success(res, null, result.message);
    } catch (error) {
      next(error);
    }
  }
}

