import { prisma } from '../../config/prisma';
import { AppError } from '../../middlewares/error.middleware';
import { slugify } from '../../common/slug.util';

export class CmsService {
  // 1. BANNER SERVICE
  static async getPublicBanners() {
    const now = new Date();
    return prisma.banner.findMany({
      where: {
        isActive: true,
        OR: [
          { startDate: null, endDate: null },
          {
            AND: [
              { OR: [{ startDate: null }, { startDate: { lte: now } }] },
              { OR: [{ endDate: null }, { endDate: { gte: now } }] },
            ],
          },
        ],
      },
      orderBy: { displayOrder: 'asc' },
    });
  }

  static async adminGetAllBanners() {
    return prisma.banner.findMany({
      orderBy: [{ displayOrder: 'asc' }, { createdAt: 'desc' }],
    });
  }

  static async adminCreateBanner(data: any) {
    return prisma.banner.create({
      data: {
        title: data.title,
        imageUrl: data.imageUrl,
        linkUrl: data.linkUrl || null,
        position: data.position || 'HOME_HERO',
        displayOrder: Number(data.displayOrder) || 0,
        isActive: data.isActive ?? true,
        startDate: data.startDate ? new Date(data.startDate) : null,
        endDate: data.endDate ? new Date(data.endDate) : null,
      },
    });
  }

  static async adminUpdateBanner(id: string, data: any) {
    return prisma.banner.update({
      where: { id },
      data: {
        title: data.title,
        imageUrl: data.imageUrl,
        linkUrl: data.linkUrl,
        position: data.position,
        displayOrder: data.displayOrder ? Number(data.displayOrder) : undefined,
        isActive: data.isActive,
        startDate: data.startDate ? new Date(data.startDate) : null,
        endDate: data.endDate ? new Date(data.endDate) : null,
      },
    });
  }

  static async adminDeleteBanner(id: string) {
    return prisma.banner.delete({ where: { id } });
  }

  // 2. BLOG / POST SERVICE
  static async getPublicPosts(category?: string, search?: string) {
    const where: any = { isPublished: true };
    if (category) where.category = category;
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { excerpt: { contains: search, mode: 'insensitive' } },
      ];
    }

    return prisma.post.findMany({
      where,
      select: {
        id: true,
        title: true,
        slug: true,
        excerpt: true,
        thumbnailUrl: true,
        category: true,
        viewsCount: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  static async getPostBySlug(slug: string) {
    const post = await prisma.post.findUnique({
      where: { slug },
    });

    if (!post || !post.isPublished) {
      throw new AppError('Bài viết không tồn tại hoặc chưa được xuất bản', 404);
    }

    // Tăng lượt xem
    await prisma.post.update({
      where: { id: post.id },
      data: { viewsCount: { increment: 1 } },
    });

    return post;
  }

  static async adminGetAllPosts() {
    return prisma.post.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  static async adminCreatePost(data: any) {
    const slug = data.slug || slugify(data.title);

    const existing = await prisma.post.findUnique({ where: { slug } });
    if (existing) {
      throw new AppError('Slug bài viết đã tồn tại', 400);
    }

    return prisma.post.create({
      data: {
        title: data.title,
        slug,
        excerpt: data.excerpt,
        content: data.content,
        thumbnailUrl: data.thumbnailUrl,
        category: data.category || 'CARE_GUIDE',
        isPublished: data.isPublished ?? true,
      },
    });
  }

  static async adminUpdatePost(id: string, data: any) {
    let slug = data.slug;
    if (data.title && !data.slug) {
      slug = slugify(data.title);
    }

    return prisma.post.update({
      where: { id },
      data: {
        title: data.title,
        slug,
        excerpt: data.excerpt,
        content: data.content,
        thumbnailUrl: data.thumbnailUrl,
        category: data.category,
        isPublished: data.isPublished,
      },
    });
  }

  static async adminDeletePost(id: string) {
    return prisma.post.delete({ where: { id } });
  }
}

