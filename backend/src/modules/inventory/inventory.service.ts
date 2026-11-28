import { prisma } from '../../config/prisma';
import { AppError } from '../../middlewares/error.middleware';
import { InventoryTransactionType } from '@prisma/client';

export class InventoryService {
  static async getInventory(filters: { search?: string; status?: 'LOW_STOCK' | 'OUT_OF_STOCK' | 'IN_STOCK' }) {
    const where: any = {};

    if (filters.search) {
      where.OR = [
        { name: { contains: filters.search, mode: 'insensitive' } },
        { sku: { contains: filters.search, mode: 'insensitive' } },
      ];
    }

    if (filters.status === 'OUT_OF_STOCK') {
      where.stockQuantity = { lte: 0 };
    } else if (filters.status === 'LOW_STOCK') {
      where.stockQuantity = { gt: 0, lte: 5 };
    } else if (filters.status === 'IN_STOCK') {
      where.stockQuantity = { gt: 5 };
    }

    const products = await prisma.product.findMany({
      where,
      include: {
        category: { select: { id: true, name: true } },
        images: { where: { isPrimary: true }, take: 1 },
      },
      orderBy: { stockQuantity: 'asc' },
    });

    const [totalStock, lowStockCount, outOfStockCount] = await Promise.all([
      prisma.product.aggregate({ _sum: { stockQuantity: true } }),
      prisma.product.count({ where: { stockQuantity: { gt: 0, lte: 5 } } }),
      prisma.product.count({ where: { stockQuantity: { lte: 0 } } }),
    ]);

    return {
      products,
      summary: {
        totalStock: totalStock._sum.stockQuantity || 0,
        lowStockCount,
        outOfStockCount,
        totalItems: products.length,
      },
    };
  }

  static async adjustStock(data: {
    productId: string;
    quantityChange: number;
    transactionType: InventoryTransactionType;
    reason: string;
    createdBy?: string;
  }) {
    const product = await prisma.product.findUnique({
      where: { id: data.productId },
    });

    if (!product) {
      throw new AppError('Cây cảnh không tồn tại', 404);
    }

    const previousStock = product.stockQuantity;
    const newStock = previousStock + data.quantityChange;

    if (newStock < 0) {
      throw new AppError(`Số lượng điều chỉnh làm tồn kho bị âm (Hiện có: ${previousStock})`, 400);
    }

    return prisma.$transaction(async (tx) => {
      // 1. Cập nhật tồn kho sản phẩm
      const updatedProduct = await tx.product.update({
        where: { id: product.id },
        data: { stockQuantity: newStock },
      });

      // 2. Ghi log lịch sử biến động kho
      const transactionLog = await tx.inventoryTransaction.create({
        data: {
          productId: product.id,
          transactionType: data.transactionType,
          quantity: data.quantityChange,
          previousStock,
          newStock,
          reason: data.reason,
          createdBy: data.createdBy || 'Admin',
        },
      });

      return { product: updatedProduct, transactionLog };
    });
  }

  static async getTransactionHistory(productId?: string, limit = 50) {
    const where = productId ? { productId } : {};
    return prisma.inventoryTransaction.findMany({
      where,
      include: {
        product: { select: { id: true, name: true, sku: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
  }
}

