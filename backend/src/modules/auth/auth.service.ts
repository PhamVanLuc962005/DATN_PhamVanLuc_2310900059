import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { prisma } from '../../config/prisma';
import { AppError } from '../../middlewares/error.middleware';
import { Role } from '@prisma/client';

export class AuthService {
  private static accessSecret = process.env.JWT_ACCESS_SECRET || 'mocvien_jwt_access_super_secret_key_2026';
  private static refreshSecret = process.env.JWT_REFRESH_SECRET || 'mocvien_jwt_refresh_super_secret_key_2026';

  static generateTokens(user: { id: string; email: string; role: Role }) {
    const accessToken = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      this.accessSecret,
      { expiresIn: '1d' }
    );

    const refreshToken = jwt.sign(
      { id: user.id },
      this.refreshSecret,
      { expiresIn: '7d' }
    );

    return { accessToken, refreshToken };
  }

  static async register(data: { email: string; password: string; fullName: string; phoneNumber?: string }) {
    const existing = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (existing) {
      throw new AppError('Email này đã được đăng ký, vui lòng sử dụng email khác', 400);
    }

    const passwordHash = await bcrypt.hash(data.password, 10);

    const user = await prisma.user.create({
      data: {
        email: data.email,
        passwordHash,
        fullName: data.fullName,
        phoneNumber: data.phoneNumber,
        role: Role.CUSTOMER,
      },
      select: {
        id: true,
        email: true,
        fullName: true,
        phoneNumber: true,
        role: true,
        createdAt: true,
      },
    });

    // Tự động khởi tạo giỏ hàng rỗng cho người dùng mới
    await prisma.cart.create({
      data: {
        userId: user.id,
      },
    });

    const tokens = this.generateTokens(user);

    return { user, ...tokens };
  }

  static async login(data: { email: string; password: string }) {
    const user = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (!user) {
      throw new AppError('Email hoặc mật khẩu không chính xác', 401);
    }

    if (!user.isActive) {
      throw new AppError('Tài khoản của bạn đã bị khóa. Vui lòng liên hệ hỗ trợ', 403);
    }

    const isMatch = await bcrypt.compare(data.password, user.passwordHash);
    if (!isMatch) {
      throw new AppError('Email hoặc mật khẩu không chính xác', 401);
    }

    const tokens = this.generateTokens(user);

    return {
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        phoneNumber: user.phoneNumber,
        avatarUrl: user.avatarUrl,
        role: user.role,
      },
      ...tokens,
    };
  }

  static async getMe(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        fullName: true,
        phoneNumber: true,
        avatarUrl: true,
        role: true,
        createdAt: true,
        addresses: true,
        preferenceProfile: true,
      },
    });

    if (!user) {
      throw new AppError('Người dùng không tồn tại', 404);
    }

    return user;
  }

  static async refreshToken(token: string) {
    try {
      const decoded = jwt.verify(token, this.refreshSecret) as any;
      const user = await prisma.user.findUnique({
        where: { id: decoded.id },
      });

      if (!user || !user.isActive) {
        throw new AppError('Token không hợp lệ hoặc tài khoản đã bị khóa', 401);
      }

      const tokens = this.generateTokens(user);
      return tokens;
    } catch (err) {
      throw new AppError('Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại', 401);
    }
  }
}

