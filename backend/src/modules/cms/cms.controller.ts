import { Request, Response, NextFunction } from 'express';
import { CmsService } from './cms.service';
import { ResponseHelper } from '../../common/response.util';

export class CmsController {
  // Public Banner
  static async getPublicBanners(req: Request, res: Response, next: NextFunction) {
    try {
      const banners = await CmsService.getPublicBanners();
      return ResponseHelper.success(res, banners, 'Lấy danh sách banner thành công');
    } catch (error) {
      next(error);
    }
  }

  // Admin Banner
  static async adminGetAllBanners(req: Request, res: Response, next: NextFunction) {
    try {
      const banners = await CmsService.adminGetAllBanners();
      return ResponseHelper.success(res, banners, 'Lấy tất cả banner thành công');
    } catch (error) {
      next(error);
    }
  }

  static async adminCreateBanner(req: Request, res: Response, next: NextFunction) {
    try {
      const banner = await CmsService.adminCreateBanner(req.body);
      return ResponseHelper.success(res, banner, 'Tạo banner thành công', 201);
    } catch (error) {
      next(error);
    }
  }

  static async adminUpdateBanner(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const banner = await CmsService.adminUpdateBanner(id, req.body);
      return ResponseHelper.success(res, banner, 'Cập nhật banner thành công');
    } catch (error) {
      next(error);
    }
  }

  static async adminDeleteBanner(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      await CmsService.adminDeleteBanner(id);
      return ResponseHelper.success(res, null, 'Xóa banner thành công');
    } catch (error) {
      next(error);
    }
  }

  // Public Posts
  static async getPublicPosts(req: Request, res: Response, next: NextFunction) {
    try {
      const { category, search } = req.query;
      const posts = await CmsService.getPublicPosts(
        category as string | undefined,
        search as string | undefined
      );
      return ResponseHelper.success(res, posts, 'Lấy danh sách bài viết thành công');
    } catch (error) {
      next(error);
    }
  }

  static async getPostBySlug(req: Request, res: Response, next: NextFunction) {
    try {
      const { slug } = req.params;
      const post = await CmsService.getPostBySlug(slug);
      return ResponseHelper.success(res, post, 'Lấy chi tiết bài viết thành công');
    } catch (error) {
      next(error);
    }
  }

  // Admin Posts
  static async adminGetAllPosts(req: Request, res: Response, next: NextFunction) {
    try {
      const posts = await CmsService.adminGetAllPosts();
      return ResponseHelper.success(res, posts, 'Lấy tất cả bài viết quản trị thành công');
    } catch (error) {
      next(error);
    }
  }

  static async adminCreatePost(req: Request, res: Response, next: NextFunction) {
    try {
      const post = await CmsService.adminCreatePost(req.body);
      return ResponseHelper.success(res, post, 'Tạo bài viết thành công', 201);
    } catch (error) {
      next(error);
    }
  }

  static async adminUpdatePost(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const post = await CmsService.adminUpdatePost(id, req.body);
      return ResponseHelper.success(res, post, 'Cập nhật bài viết thành công');
    } catch (error) {
      next(error);
    }
  }

  static async adminDeletePost(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      await CmsService.adminDeletePost(id);
      return ResponseHelper.success(res, null, 'Xóa bài viết thành công');
    } catch (error) {
      next(error);
    }
  }
}
