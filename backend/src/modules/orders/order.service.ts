import { prisma } from '../../config/prisma';
import { AppError } from '../../middlewares/error.middleware';
import { CouponService } from '../coupons/coupon.service';
import { 
  OrderStatus, 
  PaymentMethod, 
  PaymentStatus, 
  InventoryTransactionType, 
  BehaviorEventType,
  NotificationType
} from '@prisma/client';
import { NotificationService } from '../notifications/notification.service';

export class OrderService {
  // Thông tin ngân hàng nhận thanh toán VietQR của Mộc Viên
  private static BANK_CONFIG = {
    bankId: 'MB', // MBBank
    accountNo: '0987654321',
    accountName: 'PHAM VAN LUC',
  };

  static generateOrderCode(): string {
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const randomHex = Math.floor(1000 + Math.random() * 9000).toString();
    return `MV-${dateStr}-${randomHex}`;
  }

  static getVietQrUrl(orderCode: string, amount: number): string {
    const encodedName = encodeURIComponent(this.BANK_CONFIG.accountName);
    return `https://img.vietqr.io/image/${this.BANK_CONFIG.bankId}-${this.BANK_CONFIG.accountNo}-compact2.png?amount=${amount}&addInfo=${orderCode}&accountName=${encodedName}`;
  }

  static async createOrder(userId: string, data: {
    recipientName: string;
    phoneNumber: string;
    shippingAddress: string;
    paymentMethod: PaymentMethod;
    couponCode?: string | null;
    note?: string | null;
  }) {
    // 1. Lấy giỏ hàng của người dùng
    const cart = await prisma.cart.findUnique({
      where: { userId },
      include: {
        items: {
          include: {
            product: {
              include: {
                images: { where: { isPrimary: true }, take: 1 },
              },
            },
          },
        },
      },
    });

    if (!cart || cart.items.length === 0) {
      throw new AppError('Giỏ hàng của bạn đang trống, không thể tạo đơn hàng', 400);
    }

    // 2. Sử dụng PostgreSQL Transaction để đảm bảo tính toàn vẹn (ACID)
    return prisma.$transaction(async (tx) => {
      let subtotalAmount = 0;
      const orderItemsData = [];

      // Kiểm tra từng sản phẩm: trạng thái và số lượng tồn kho
      for (const item of cart.items) {
        const product = await tx.product.findUnique({
          where: { id: item.productId },
        });

        if (!product || !product.isActive) {
          throw new AppError(`Cây cảnh "${item.product.name}" hiện đã ngừng kinh doanh`, 400);
        }

        if (product.stockQuantity < item.quantity) {
          throw new AppError(`Cây cảnh "${product.name}" không đủ số lượng tồn kho (Còn lại: ${product.stockQuantity})`, 400);
        }

        const unitPrice = Number(product.salePrice || product.originalPrice);
        const totalPrice = unitPrice * item.quantity;
        subtotalAmount += totalPrice;

        const primaryImg =
          item.product.images?.find((img: any) => img.isPrimary)?.imageUrl ||
          item.product.images?.[0]?.imageUrl ||
          '';

        orderItemsData.push({
          productId: product.id,
          productName: product.name,
          productImage: primaryImg,
          unitPrice,
          quantity: item.quantity,
          totalPrice,
        });

        // 3. Trừ kho tức thì và tăng số lượng đã bán
        await tx.product.update({
          where: { id: product.id },
          data: {
            stockQuantity: { decrement: item.quantity },
            soldQuantity: { increment: item.quantity },
          },
        });

        // 4. Ghi log biến động kho hàng
        await tx.inventoryTransaction.create({
          data: {
            productId: product.id,
            transactionType: InventoryTransactionType.SALE,
            quantity: -item.quantity,
            previousStock: product.stockQuantity,
            newStock: product.stockQuantity - item.quantity,
            reason: `Xuất kho bán hàng theo đơn`,
            createdBy: userId,
          },
        });
      }

      // 5. Xử lý Mã giảm giá (nếu có)
      let discountAmount = 0;
      let appliedCouponCode: string | null = null;

      if (data.couponCode) {
        try {
          const couponResult = await CouponService.validateCoupon(data.couponCode, subtotalAmount);
          discountAmount = couponResult.discountAmount;
          appliedCouponCode = couponResult.code;

          // Tăng số lượt sử dụng mã
          await tx.coupon.update({
            where: { code: appliedCouponCode },
            data: { usedCount: { increment: 1 } },
          });
        } catch (err: any) {
          throw new AppError(`Mã giảm giá không hợp lệ: ${err.message}`, 400);
        }
      }

      // 6. Tính phí ship (Miễn phí nếu đơn >= 500.000đ, ngược lại 30.000đ)
      const shippingFee = subtotalAmount >= 500000 ? 0 : 30000;
      const totalAmount = Math.max(0, subtotalAmount - discountAmount + shippingFee);
      const orderCode = this.generateOrderCode();

      // 7. Tạo bản ghi Đơn hàng chính
      const order = await tx.order.create({
        data: {
          orderCode,
          userId,
          recipientName: data.recipientName,
          phoneNumber: data.phoneNumber,
          shippingAddress: data.shippingAddress,
          paymentMethod: data.paymentMethod,
          paymentStatus: PaymentStatus.UNPAID,
          orderStatus: OrderStatus.PENDING,
          subtotalAmount,
          discountAmount,
          shippingFee,
          totalAmount,
          couponCode: appliedCouponCode,
          note: data.note || null,
          items: {
            create: orderItemsData,
          },
          history: {
            create: {
              status: OrderStatus.PENDING,
              note: 'Đơn hàng mới được tạo thành công trên hệ thống',
              createdBy: 'Customer',
            },
          },
        },
        include: {
          items: true,
          history: true,
        },
      });

      // 8. Xóa sạch các mục trong giỏ hàng sau khi đặt thành công
      await tx.cartItem.deleteMany({
        where: { cartId: cart.id },
      });

      // 9. Ghi nhận sự kiện hành vi mua hàng cho AI (Trọng số cao nhất: +5 điểm)
      for (const item of orderItemsData) {
        await tx.userBehaviorLog.create({
          data: {
            userId,
            eventType: BehaviorEventType.PURCHASE,
            productId: item.productId,
            metadata: {
              orderCode,
              unitPrice: item.unitPrice,
              quantity: item.quantity,
            },
          },
        });
      }

      return {
        ...order,
        vietQr: data.paymentMethod === PaymentMethod.BANK_TRANSFER ? {
          qrImageUrl: this.getVietQrUrl(order.orderCode, Number(order.totalAmount)),
          bankName: 'Ngân hàng Quân Đội (MBBank)',
          accountNo: this.BANK_CONFIG.accountNo,
          accountName: this.BANK_CONFIG.accountName,
          amount: Number(order.totalAmount),
          transferContent: order.orderCode,
        } : null,
      };
    });
  }

  static async getMyOrders(userId: string, status?: OrderStatus) {
    const where: any = { userId };
    if (status) where.orderStatus = status;

    const orders = await prisma.order.findMany({
      where,
      include: {
        items: {
          include: {
            product: {
              include: {
                images: true,
              },
            },
          },
        },
        history: { orderBy: { createdAt: 'desc' } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return orders.map((order) => ({
      ...order,
      items: order.items.map((item) => {
        const prodImg =
          item.product?.images?.find((img) => img.isPrimary)?.imageUrl ||
          item.product?.images?.[0]?.imageUrl;
        return {
          ...item,
          productImage: item.productImage || prodImg || '',
        };
      }),
    }));
  }

  static async getOrderById(orderIdOrCode: string, userId?: string, isAdmin = false) {
    const isCode = orderIdOrCode.startsWith('MV-');
    const where: any = isCode ? { orderCode: orderIdOrCode } : { id: orderIdOrCode };
    
    if (!isAdmin && userId) {
      where.userId = userId;
    }

    const order = await prisma.order.findFirst({
      where,
      include: {
        items: {
          include: {
            product: {
              include: {
                images: true,
              },
            },
          },
        },
        history: { orderBy: { createdAt: 'asc' } },
        user: {
          select: { id: true, fullName: true, email: true, phoneNumber: true },
        },
      },
    });

    if (!order) {
      throw new AppError('Không tìm thấy thông tin đơn hàng', 404);
    }

    const mappedItems = order.items.map((item) => {
      const prodImg =
        item.product?.images?.find((img) => img.isPrimary)?.imageUrl ||
        item.product?.images?.[0]?.imageUrl;
      return {
        ...item,
        productImage: item.productImage || prodImg || '',
      };
    });

    return {
      ...order,
      items: mappedItems,
      vietQr: order.paymentMethod === PaymentMethod.BANK_TRANSFER ? {
        qrImageUrl: this.getVietQrUrl(order.orderCode, Number(order.totalAmount)),
        bankName: 'Ngân hàng Quân Đội (MBBank)',
        accountNo: this.BANK_CONFIG.accountNo,
        accountName: this.BANK_CONFIG.accountName,
        amount: Number(order.totalAmount),
        transferContent: order.orderCode,
      } : null,
    };
  }

  static async cancelOrder(userId: string, orderId: string, reason: string) {
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    });

    if (!order || order.userId !== userId) {
      throw new AppError('Đơn hàng không tồn tại', 404);
    }

    if (order.orderStatus !== OrderStatus.PENDING) {
      throw new AppError('Chỉ có thể hủy đơn hàng khi đơn còn ở trạng thái Chờ xác nhận', 400);
    }

    // Sử dụng transaction để hoàn lại số lượng tồn kho
    return prisma.$transaction(async (tx) => {
      for (const item of order.items) {
        const product = await tx.product.findUnique({ where: { id: item.productId } });
        if (product) {
          await tx.product.update({
            where: { id: product.id },
            data: {
              stockQuantity: { increment: item.quantity },
              soldQuantity: { decrement: item.quantity },
            },
          });

          await tx.inventoryTransaction.create({
            data: {
              productId: product.id,
              transactionType: InventoryTransactionType.CANCEL_RESTOCK,
              quantity: item.quantity,
              previousStock: product.stockQuantity,
              newStock: product.stockQuantity + item.quantity,
              reason: `Hoàn kho do khách hàng hủy đơn (${order.orderCode})`,
              createdBy: userId,
            },
          });
        }
      }

      return tx.order.update({
        where: { id: order.id },
        data: {
          orderStatus: OrderStatus.CANCELLED,
          cancelledAt: new Date(),
          cancelReason: reason,
          history: {
            create: {
              status: OrderStatus.CANCELLED,
              note: `Khách hàng yêu cầu hủy đơn. Lý do: ${reason}`,
              createdBy: 'Customer',
            },
          },
        },
        include: { items: true, history: true },
      });
    });
  }

  // ADMIN METHODS
  static async adminGetAllOrders(filters: { status?: OrderStatus; search?: string }) {
    const where: any = {};
    if (filters.status) where.orderStatus = filters.status;
    if (filters.search) {
      where.OR = [
        { orderCode: { contains: filters.search, mode: 'insensitive' } },
        { recipientName: { contains: filters.search, mode: 'insensitive' } },
        { phoneNumber: { contains: filters.search } },
      ];
    }

    const orders = await prisma.order.findMany({
      where,
      include: {
        items: {
          include: {
            product: {
              include: {
                images: true,
              },
            },
          },
        },
        user: { select: { fullName: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return orders.map((order) => ({
      ...order,
      items: order.items.map((item) => {
        const prodImg =
          item.product?.images?.find((img) => img.isPrimary)?.imageUrl ||
          item.product?.images?.[0]?.imageUrl;
        return {
          ...item,
          productImage: item.productImage || prodImg || '',
        };
      }),
    }));
  }

  static async adminUpdateStatus(orderId: string, status: OrderStatus, paymentStatus?: PaymentStatus, note?: string) {
    const order = await prisma.order.findUnique({ 
      where: { id: orderId },
      include: { items: true },
    });
    if (!order) throw new AppError('Đơn hàng không tồn tại', 404);

    // Nếu chuyển sang trạng thái HỦY và trước đó chưa hủy -> Hoàn lại tồn kho trong PostgreSQL Transaction
    if (status === OrderStatus.CANCELLED && order.orderStatus !== OrderStatus.CANCELLED) {
      return prisma.$transaction(async (tx) => {
        for (const item of order.items) {
          const product = await tx.product.findUnique({ where: { id: item.productId } });
          if (product) {
            await tx.product.update({
              where: { id: product.id },
              data: {
                stockQuantity: { increment: item.quantity },
                soldQuantity: { decrement: item.quantity },
              },
            });

            await tx.inventoryTransaction.create({
              data: {
                productId: product.id,
                transactionType: InventoryTransactionType.CANCEL_RESTOCK,
                quantity: item.quantity,
                previousStock: product.stockQuantity,
                newStock: product.stockQuantity + item.quantity,
                reason: `Hoàn kho do Quản trị viên hủy đơn (${order.orderCode})`,
                createdBy: 'Admin',
              },
            });
          }
        }

        const updatedOrder = await tx.order.update({
          where: { id: orderId },
          data: {
            orderStatus: OrderStatus.CANCELLED,
            cancelledAt: new Date(),
            cancelReason: note || 'Quản trị viên hủy đơn',
            paymentStatus: paymentStatus || order.paymentStatus,
            history: {
              create: {
                status: OrderStatus.CANCELLED,
                note: note || 'Quản trị viên hủy đơn hàng và hoàn lại số lượng tồn kho',
                createdBy: 'Admin',
              },
            },
          },
          include: { items: true, history: true },
        });

        // Gửi thông báo đơn hàng bị hủy
        if (order.userId) {
          NotificationService.create({
            userId: order.userId,
            type: NotificationType.ORDER_STATUS,
            title: `Đơn hàng #${order.orderCode} đã bị hủy`,
            message: `Đơn hàng #${order.orderCode} của bạn đã bị hủy. ${note ? `Lý do: ${note}` : ''}`,
            linkUrl: '/account/orders',
            metadata: { orderId: order.id, orderCode: order.orderCode, status: OrderStatus.CANCELLED },
          }).catch((e) => console.error('Lỗi gửi notification:', e));
        }

        return updatedOrder;
      });
    }

    const updated = await prisma.order.update({
      where: { id: orderId },
      data: {
        orderStatus: status,
        paymentStatus: paymentStatus || order.paymentStatus,
        paidAt: paymentStatus === PaymentStatus.PAID ? new Date() : order.paidAt,
        history: {
          create: {
            status,
            note: note || `Quản trị viên cập nhật trạng thái đơn sang ${status}`,
            createdBy: 'Admin',
          },
        },
      },
      include: { items: true, history: true },
    });

    // Gửi thông báo cập nhật trạng thái đơn hàng cho người dùng
    if (order.userId) {
      const statusTitles: Record<string, string> = {
        CONFIRMED: `Đơn hàng #${order.orderCode} đã được xác nhận`,
        SHIPPING: `Đơn hàng #${order.orderCode} đang được giao`,
        DELIVERED: `Đơn hàng #${order.orderCode} đã giao thành công`,
        CANCELLED: `Đơn hàng #${order.orderCode} đã bị hủy`,
      };

      const statusMessages: Record<string, string> = {
        CONFIRMED: `Mộc Viên đã duyệt đơn #${order.orderCode} và đang chọn những chậu cây khỏe đẹp nhất để đóng gói giao đến bạn.`,
        SHIPPING: `Đơn hàng #${order.orderCode} đang trên đường vận chuyển. Bạn vui lòng chú ý điện thoại nhé!`,
        DELIVERED: `Đơn hàng #${order.orderCode} đã giao thành công. Chúc bạn có một không gian xanh thật tươi mát và thư thái!`,
        CANCELLED: `Đơn hàng #${order.orderCode} đã bị hủy. ${note ? `Lý do: ${note}` : ''}`,
      };

      if (statusTitles[status]) {
        NotificationService.create({
          userId: order.userId,
          type: NotificationType.ORDER_STATUS,
          title: statusTitles[status],
          message: statusMessages[status] || `Đơn hàng #${order.orderCode} đã cập nhật trạng thái mới.`,
          linkUrl: '/account/orders',
          metadata: { orderId: order.id, orderCode: order.orderCode, status },
        }).catch((e) => console.error('Lỗi gửi notification:', e));
      }
    }

    return updated;
  }
}

