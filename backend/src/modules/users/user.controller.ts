import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcrypt';
import { prisma } from '../../config/prisma';
import { ResponseHelper } from '../../common/response.util';
import { AppError } from '../../middlewares/error.middleware';
import { AuthRequest } from '../../middlewares/auth.middleware';
import { changePasswordSchema } from '../auth/auth.validation';

export class UserController {
  static async updateProfile(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { fullName, phoneNumber, avatarUrl } = req.body;
      const dataToUpdate: any = {};
      if (fullName !== undefined) dataToUpdate.fullName = fullName;
      if (phoneNumber !== undefined) dataToUpdate.phoneNumber = phoneNumber;
      if (avatarUrl !== undefined) dataToUpdate.avatarUrl = avatarUrl;

      const updated = await prisma.user.update({
        where: { id: req.user!.id },
        data: dataToUpdate,
        select: {
          id: true,
          email: true,
          fullName: true,
          phoneNumber: true,
          avatarUrl: true,
          role: true,
        },
      });
      return ResponseHelper.success(res, updated, 'Cập nhật thông tin thành công');
    } catch (error) {
      next(error);
    }
  }

  static async changePassword(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const validated = changePasswordSchema.parse(req.body);
      const user = await prisma.user.findUnique({ where: { id: req.user!.id } });
      if (!user) throw new AppError('Người dùng không tồn tại', 404);

      const isMatch = await bcrypt.compare(validated.currentPassword, user.passwordHash);
      if (!isMatch) {
        throw new AppError('Mật khẩu hiện tại không chính xác', 400);
      }

      const newPasswordHash = await bcrypt.hash(validated.newPassword, 10);
      await prisma.user.update({
        where: { id: user.id },
        data: { passwordHash: newPasswordHash },
      });

      return ResponseHelper.success(res, null, 'Đổi mật khẩu thành công');
    } catch (error) {
      next(error);
    }
  }

  // ADDRESS BOOK
  static async getAddresses(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const addresses = await prisma.address.findMany({
        where: { userId: req.user!.id },
        orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
      });
      return ResponseHelper.success(res, addresses, 'Lấy danh sách địa chỉ thành công');
    } catch (error) {
      next(error);
    }
  }

  static async createAddress(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { recipientName, phoneNumber, province, district, ward, streetAddress, isDefault } = req.body;

      if (isDefault) {
        await prisma.address.updateMany({
          where: { userId: req.user!.id },
          data: { isDefault: false },
        });
      }

      const address = await prisma.address.create({
        data: {
          userId: req.user!.id,
          recipientName,
          phoneNumber,
          province,
          district,
          ward,
          streetAddress,
          isDefault: isDefault ?? false,
        },
      });

      return ResponseHelper.success(res, address, 'Thêm địa chỉ giao hàng thành công', 201);
    } catch (error) {
      next(error);
    }
  }

  static async updateAddress(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { recipientName, phoneNumber, province, district, ward, streetAddress, isDefault } = req.body;
      const address = await prisma.address.findUnique({ where: { id } });
      if (!address || address.userId !== req.user!.id) {
        throw new AppError('Địa chỉ không tồn tại hoặc bạn không có quyền sửa', 404);
      }

      if (isDefault) {
        await prisma.address.updateMany({
          where: { userId: req.user!.id },
          data: { isDefault: false },
        });
      }

      const updated = await prisma.address.update({
        where: { id },
        data: {
          recipientName: recipientName || undefined,
          phoneNumber: phoneNumber || undefined,
          province: province || undefined,
          district: district || undefined,
          ward: ward || undefined,
          streetAddress: streetAddress || undefined,
          isDefault: isDefault !== undefined ? isDefault : undefined,
        },
      });

      return ResponseHelper.success(res, updated, 'Cập nhật địa chỉ thành công');
    } catch (error) {
      next(error);
    }
  }

  static async setDefaultAddress(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const address = await prisma.address.findUnique({ where: { id } });
      if (!address || address.userId !== req.user!.id) {
        throw new AppError('Địa chỉ không tồn tại', 404);
      }

      await prisma.address.updateMany({
        where: { userId: req.user!.id },
        data: { isDefault: false },
      });

      const updated = await prisma.address.update({
        where: { id },
        data: { isDefault: true },
      });

      return ResponseHelper.success(res, updated, 'Đã đặt làm địa chỉ mặc định');
    } catch (error) {
      next(error);
    }
  }

  static async deleteAddress(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const address = await prisma.address.findUnique({ where: { id } });
      if (!address || address.userId !== req.user!.id) {
        throw new AppError('Địa chỉ không tồn tại hoặc bạn không có quyền xóa', 404);
      }
      await prisma.address.delete({ where: { id } });
      return ResponseHelper.success(res, null, 'Xóa địa chỉ thành công');
    } catch (error) {
      next(error);
    }
  }

  // ADMIN: QUẢN LÝ TÀI KHOẢN KHÁCH HÀNG
  static async adminGetUsers(req: Request, res: Response, next: NextFunction) {
    try {
      const users = await prisma.user.findMany({
        select: {
          id: true,
          email: true,
          fullName: true,
          phoneNumber: true,
          avatarUrl: true,
          role: true,
          isActive: true,
          createdAt: true,
          _count: { select: { orders: true, reviews: true } },
        },
        orderBy: { createdAt: 'desc' },
      });
      return ResponseHelper.success(res, users, 'Lấy danh sách tài khoản thành công');
    } catch (error) {
      next(error);
    }
  }

  static async adminToggleUserStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const user = await prisma.user.findUnique({ where: { id } });
      if (!user) throw new AppError('Người dùng không tồn tại', 404);

      const updated = await prisma.user.update({
        where: { id },
        data: { isActive: !user.isActive },
        select: { id: true, email: true, isActive: true },
      });

      return ResponseHelper.success(
        res,
        updated,
        `Tài khoản đã được ${updated.isActive ? 'mở khóa' : 'khóa'} thành công`
      );
    } catch (error) {
      next(error);
    }
  }
}

