import { prisma } from '../../config/prisma';
import { AppError } from '../../middlewares/error.middleware';
import { BehaviorEventType } from '@prisma/client';

export class CartService {
  static async getCart(userId: string) {
    let cart = await prisma.cart.findUnique({
      where: { userId },
      include: {
        items: {
          include: {
            product: {
              include: {
                images: {
                  where: { isPrimary: true },
                  take: 1,
                },
                category: {
                  select: { id: true, name: true, slug: true },
                },
                attributes: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!cart) {
      cart = await prisma.cart.create({
        data: { userId },
        include: {
          items: {
            include: {
              product: {
                include: {
                  images: true,
                  category: true,
                  attributes: true,
                },
              },
            },
          },
        },
      });
    }

    // Tính toán tạm tính tổng tiền
    let subtotal = 0;
    const formattedItems = cart.items.map((item) => {
      const price = Number(item.product.salePrice || item.product.originalPrice);
      const itemTotal = price * item.quantity;
      subtotal += itemTotal;

      return {
        id: item.id,
        productId: item.productId,
        productName: item.product.name,
        slug: item.product.slug,
        sku: item.product.sku,
        imageUrl: item.product.images?.[0]?.imageUrl || '',
        originalPrice: Number(item.product.originalPrice),
        salePrice: item.product.salePrice ? Number(item.product.salePrice) : null,
        currentPrice: price,
        quantity: item.quantity,
        stockQuantity: item.product.stockQuantity,
        isActive: item.product.isActive,
        isOutOfStock: item.product.stockQuantity <= 0,
        itemTotal,
      };
    });

    return {
      cartId: cart.id,
      items: formattedItems,
      subtotal,
      totalQuantity: formattedItems.reduce((acc, curr) => acc + curr.quantity, 0),
    };
  }

  static async addToCart(userId: string, productId: string, quantity = 1) {
    if (quantity <= 0) {
      throw new AppError('Số lượng thêm vào giỏ phải lớn hơn 0', 400);
    }

    const product = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product || !product.isActive) {
      throw new AppError('Cây cảnh này không tồn tại hoặc đã ngừng kinh doanh', 404);
    }

    if (product.stockQuantity < quantity) {
      throw new AppError(`Hiện tại chỉ còn ${product.stockQuantity} chậu trong kho`, 400);
    }

    // Lấy hoặc tạo giỏ hàng
    let cart = await prisma.cart.findUnique({ where: { userId } });
    if (!cart) {
      cart = await prisma.cart.create({ data: { userId } });
    }

    // Kiểm tra sản phẩm đã có trong giỏ chưa
    const existingItem = await prisma.cartItem.findUnique({
      where: {
        cartId_productId: {
          cartId: cart.id,
          productId,
        },
      },
    });

    if (existingItem) {
      const newQty = existingItem.quantity + quantity;
      if (newQty > product.stockQuantity) {
        throw new AppError(`Số lượng vượt quá tồn kho (Hiện có: ${product.stockQuantity})`, 400);
      }

      await prisma.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity: newQty },
      });
    } else {
      await prisma.cartItem.create({
        data: {
          cartId: cart.id,
          productId,
          quantity,
        },
      });
    }

    // Ghi nhận sự kiện hành vi để làm dữ liệu gợi ý cho AI
    await prisma.userBehaviorLog.create({
      data: {
        userId,
        eventType: BehaviorEventType.ADD_TO_CART,
        productId,
        metadata: { quantity },
      },
    });

    return this.getCart(userId);
  }

  static async updateQuantity(userId: string, itemId: string, quantity: number) {
    const item = await prisma.cartItem.findUnique({
      where: { id: itemId },
      include: {
        cart: true,
        product: true,
      },
    });

    if (!item || item.cart.userId !== userId) {
      throw new AppError('Mục giỏ hàng không tồn tại', 404);
    }

    if (quantity <= 0) {
      await prisma.cartItem.delete({ where: { id: itemId } });
      return this.getCart(userId);
    }

    if (quantity > item.product.stockQuantity) {
      throw new AppError(`Chỉ còn ${item.product.stockQuantity} chậu trong kho`, 400);
    }

    await prisma.cartItem.update({
      where: { id: itemId },
      data: { quantity },
    });

    return this.getCart(userId);
  }

  static async removeItem(userId: string, itemId: string) {
    const item = await prisma.cartItem.findUnique({
      where: { id: itemId },
      include: { cart: true },
    });

    if (!item || item.cart.userId !== userId) {
      throw new AppError('Mục giỏ hàng không tồn tại', 404);
    }

    await prisma.cartItem.delete({ where: { id: itemId } });
    return this.getCart(userId);
  }

  static async clearCart(userId: string) {
    const cart = await prisma.cart.findUnique({ where: { userId } });
    if (cart) {
      await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
    }
    return { message: 'Đã làm sạch giỏ hàng' };
  }
}

