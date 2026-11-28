import { prisma } from '../../config/prisma';
import { AppError } from '../../middlewares/error.middleware';
import { slugify } from '../../common/slug.util';
import { LightRequirement, WaterNeed, PlacementSpace, CareDifficulty, InventoryTransactionType } from '@prisma/client';

export interface ProductQueryFilters {
  page?: number;
  limit?: number;
  search?: string;
  categoryId?: string;
  light?: LightRequirement;
  water?: WaterNeed;
  space?: PlacementSpace;
  care?: CareDifficulty;
  minPrice?: number;
  maxPrice?: number;
  isFeatured?: boolean;
  isActive?: boolean | 'all';
  sort?: 'price_asc' | 'price_desc' | 'latest' | 'popular';
}

export class ProductService {
  static async getAll(filters: ProductQueryFilters) {
    const page = Math.max(1, Number(filters.page) || 1);
    const limit = Math.max(1, Math.min(100, Number(filters.limit) || 12));
    const skip = (page - 1) * limit;

    const where: any = {};

    // Lọc theo trạng thái kinh doanh
    if (filters.isActive === 'all') {
      // Quản trị viên lấy tất cả (cả đang kinh doanh và ngừng kinh doanh)
    } else if (filters.isActive !== undefined) {
      where.isActive = filters.isActive;
    } else {
      where.isActive = true; // Mặc định khách hàng chỉ xem cây đang kinh doanh
    }

    if (filters.isFeatured !== undefined) {
      where.isFeatured = filters.isFeatured;
    }

    if (filters.categoryId) {
      where.categoryId = filters.categoryId;
    }

    // Tìm kiếm theo từ khóa
    if (filters.search) {
      where.OR = [
        { name: { contains: filters.search, mode: 'insensitive' } },
        { shortDesc: { contains: filters.search, mode: 'insensitive' } },
        { sku: { contains: filters.search, mode: 'insensitive' } },
      ];
    }

    // Lọc theo khoảng giá
    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
      where.originalPrice = {};
      if (filters.minPrice !== undefined) where.originalPrice.gte = filters.minPrice;
      if (filters.maxPrice !== undefined) where.originalPrice.lte = filters.maxPrice;
    }

    // Lọc theo thuộc tính sinh học cây cảnh
    const attrWhere: any = {};
    if (filters.light) attrWhere.lightRequirement = filters.light;
    if (filters.water) attrWhere.waterNeed = filters.water;
    if (filters.space) attrWhere.placementSpace = filters.space;
    if (filters.care) attrWhere.careDifficulty = filters.care;

    if (Object.keys(attrWhere).length > 0) {
      where.attributes = attrWhere;
    }

    // Sắp xếp
    let orderBy: any = { createdAt: 'desc' };
    if (filters.sort === 'price_asc') orderBy = { originalPrice: 'asc' };
    else if (filters.sort === 'price_desc') orderBy = { originalPrice: 'desc' };
    else if (filters.sort === 'popular') orderBy = { soldQuantity: 'desc' };
    else if (filters.sort === 'latest') orderBy = { createdAt: 'desc' };

    const [total, products] = await Promise.all([
      prisma.product.count({ where }),
      prisma.product.findMany({
        where,
        skip,
        take: limit,
        orderBy,
        include: {
          category: {
            select: { id: true, name: true, slug: true },
          },
          images: {
            orderBy: [{ isPrimary: 'desc' }, { displayOrder: 'asc' }],
          },
          attributes: true,
        },
      }),
    ]);

    return {
      products,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  static async getByIdOrSlug(identifier: string) {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(identifier);

    const product = await prisma.product.findUnique({
      where: isUuid ? { id: identifier } : { slug: identifier },
      include: {
        category: true,
        images: {
          orderBy: [{ isPrimary: 'desc' }, { displayOrder: 'asc' }],
        },
        attributes: true,
        reviews: {
          where: { isVisible: true },
          include: {
            user: { select: { fullName: true, avatarUrl: true } },
          },
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
      },
    });

    if (!product) {
      throw new AppError('Không tìm thấy cây cảnh yêu cầu', 404);
    }

    return product;
  }

  static async create(data: any, createdByUserId?: string) {
    const slug = data.slug || slugify(data.name);
    const sku = data.sku || `MV-${Date.now().toString().slice(-6)}`;

    // Kiểm tra trùng lặp
    const existingSlug = await prisma.product.findUnique({ where: { slug } });
    if (existingSlug) {
      throw new AppError('Slug sản phẩm này đã tồn tại, vui lòng chọn tên khác', 400);
    }

    const existingSku = await prisma.product.findUnique({ where: { sku } });
    if (existingSku) {
      throw new AppError('Mã SKU sản phẩm đã tồn tại', 400);
    }

    return prisma.$transaction(async (tx) => {
      // 1. Tạo sản phẩm
      const product = await tx.product.create({
        data: {
          categoryId: data.categoryId,
          name: data.name,
          slug,
          sku,
          shortDesc: data.shortDesc,
          description: data.description,
          originalPrice: data.originalPrice,
          salePrice: data.salePrice || null,
          stockQuantity: data.stockQuantity || 0,
          isActive: data.isActive ?? true,
          isFeatured: data.isFeatured ?? false,
          images: {
            create: data.images?.map((img: any, idx: number) => ({
              imageUrl: img.imageUrl,
              isPrimary: img.isPrimary ?? (idx === 0),
              displayOrder: img.displayOrder ?? idx,
            })) || [],
          },
        },
      });

      // 2. Tạo thuộc tính sinh học cây cảnh nếu có
      if (data.attributes) {
        await tx.plantAttribute.create({
          data: {
            productId: product.id,
            lightRequirement: data.attributes.lightRequirement,
            waterNeed: data.attributes.waterNeed,
            placementSpace: data.attributes.placementSpace,
            careDifficulty: data.attributes.careDifficulty,
            temperatureRange: data.attributes.temperatureRange,
            environment: data.attributes.environment,
            isPetFriendly: data.attributes.isPetFriendly ?? false,
            isAirPurifying: data.attributes.isAirPurifying ?? true,
            careInstructions: data.attributes.careInstructions,
          },
        });
      }

      // 3. Ghi log khởi tạo tồn kho
      if (data.stockQuantity > 0) {
        await tx.inventoryTransaction.create({
          data: {
            productId: product.id,
            transactionType: InventoryTransactionType.IMPORT,
            quantity: data.stockQuantity,
            previousStock: 0,
            newStock: data.stockQuantity,
            reason: 'Khởi tạo cây cảnh mới vào kho',
            createdBy: createdByUserId,
          },
        });
      }

      return tx.product.findUnique({
        where: { id: product.id },
        include: { images: true, attributes: true, category: true },
      });
    });
  }

  static async update(id: string, data: any) {
    const existing = await prisma.product.findUnique({
      where: { id },
      include: { attributes: true },
    });

    if (!existing) {
      throw new AppError('Cây cảnh không tồn tại', 404);
    }

    let slug = data.slug;
    if (data.name && !data.slug) {
      slug = slugify(data.name);
    }

    return prisma.$transaction(async (tx) => {
      // Cập nhật sản phẩm
      const product = await tx.product.update({
        where: { id },
        data: {
          categoryId: data.categoryId,
          name: data.name,
          slug: slug || undefined,
          sku: data.sku,
          shortDesc: data.shortDesc,
          description: data.description,
          originalPrice: data.originalPrice,
          salePrice: data.salePrice,
          stockQuantity: data.stockQuantity,
          isActive: data.isActive,
          isFeatured: data.isFeatured,
        },
      });

      // Cập nhật ảnh nếu có truyền mảng ảnh mới
      if (data.images && Array.isArray(data.images)) {
        await tx.productImage.deleteMany({ where: { productId: id } });
        await tx.productImage.createMany({
          data: data.images.map((img: any, idx: number) => ({
            productId: id,
            imageUrl: img.imageUrl,
            isPrimary: img.isPrimary ?? (idx === 0),
            displayOrder: img.displayOrder ?? idx,
          })),
        });
      }

      // Cập nhật thuộc tính cây cảnh
      if (data.attributes) {
        await tx.plantAttribute.upsert({
          where: { productId: id },
          create: {
            productId: id,
            ...data.attributes,
          },
          update: data.attributes,
        });
      }

      return tx.product.findUnique({
        where: { id },
        include: { images: true, attributes: true, category: true },
      });
    });
  }

  static async delete(id: string) {
    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        _count: {
          select: { orderItems: true },
        },
      },
    });

    if (!product) {
      throw new AppError('Cây cảnh không tồn tại', 404);
    }

    // Nếu đã có đơn hàng liên kết thì chỉ chuyển trạng thái ngừng kinh doanh (Soft delete)
    if (product._count.orderItems > 0) {
      await prisma.product.update({
        where: { id },
        data: { isActive: false },
      });
      return { message: 'Cây cảnh đã có phát sinh đơn hàng nên chuyển sang trạng thái ngừng kinh doanh' };
    }

    await prisma.product.delete({ where: { id } });
    return { message: 'Đã xóa hoàn toàn cây cảnh khỏi hệ thống' };
  }
}

