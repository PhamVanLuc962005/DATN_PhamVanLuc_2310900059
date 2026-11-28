import { prisma } from '../../config/prisma';
import { AppError } from '../../middlewares/error.middleware';
import { slugify } from '../../common/slug.util';

export class CategoryService {
  static async getAll(includeInactive = false) {
    const where = includeInactive ? {} : { isActive: true };
    return prisma.category.findMany({
      where,
      include: {
        _count: {
          select: { products: true },
        },
        children: {
          include: {
            _count: { select: { products: true } },
          },
        },
      },
      orderBy: { displayOrder: 'asc' },
    });
  }

  static async getByIdOrSlug(identifier: string) {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(identifier);
    const category = await prisma.category.findUnique({
      where: isUuid ? { id: identifier } : { slug: identifier },
      include: {
        children: true,
        parent: true,
        _count: { select: { products: true } },
      },
    });

    if (!category) {
      throw new AppError('Không tìm thấy danh mục cây cảnh', 404);
    }

    return category;
  }

  static async create(data: {
    name: string;
    slug?: string;
    description?: string;
    imageUrl?: string;
    parentId?: string | null;
    displayOrder?: number;
    isActive?: boolean;
  }) {
    const slug = data.slug || slugify(data.name);

    const existingSlug = await prisma.category.findUnique({
      where: { slug },
    });

    if (existingSlug) {
      throw new AppError('Slug danh mục này đã tồn tại, vui lòng chọn tên khác', 400);
    }

    return prisma.category.create({
      data: {
        name: data.name,
        slug,
        description: data.description,
        imageUrl: data.imageUrl,
        parentId: data.parentId || null,
        displayOrder: data.displayOrder ?? 0,
        isActive: data.isActive ?? true,
      },
    });
  }

  static async update(id: string, data: Partial<{
    name: string;
    slug?: string;
    description?: string;
    imageUrl?: string;
    parentId?: string | null;
    displayOrder?: number;
    isActive?: boolean;
  }>) {
    const category = await prisma.category.findUnique({ where: { id } });
    if (!category) {
      throw new AppError('Danh mục không tồn tại', 404);
    }

    let slug = data.slug;
    if (data.name && !data.slug) {
      slug = slugify(data.name);
    }

    if (slug && slug !== category.slug) {
      const existingSlug = await prisma.category.findUnique({ where: { slug } });
      if (existingSlug && existingSlug.id !== id) {
        throw new AppError('Slug danh mục đã tồn tại', 400);
      }
    }

    return prisma.category.update({
      where: { id },
      data: {
        ...data,
        slug: slug || category.slug,
      },
    });
  }

  static async delete(id: string) {
    const category = await prisma.category.findUnique({
      where: { id },
      include: {
        _count: {
          select: { products: true, children: true },
        },
      },
    });

    if (!category) {
      throw new AppError('Danh mục không tồn tại', 404);
    }

    if (category._count.products > 0) {
      throw new AppError(`Không thể xóa danh mục này vì đang có ${category._count.products} sản phẩm cây cảnh liên kết`, 400);
    }

    if (category._count.children > 0) {
      throw new AppError('Không thể xóa danh mục cha khi vẫn còn danh mục con', 400);
    }

    return prisma.category.delete({
      where: { id },
    });
  }
}

