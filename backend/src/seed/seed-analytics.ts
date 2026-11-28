import dotenv from 'dotenv';
dotenv.config();

import { PrismaClient, Role, OrderStatus, PaymentMethod, PaymentStatus, BehaviorEventType } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Bắt đầu tạo dữ liệu thực nghiệm phân tích cho Mộc Viên (Tuần 8 Analytics Seed)...');

  // 1. Kiểm tra sản phẩm có sẵn
  const products = await prisma.product.findMany({
    take: 10,
    include: { images: true },
  });

  if (products.length === 0) {
    console.log('⚠️ Không tìm thấy sản phẩm. Vui lòng chạy npm run prisma:seed trước!');
    return;
  }

  // 2. Tạo 3 khách hàng mẫu bổ sung
  const passwordHash = await bcrypt.hash('User@123', 10);
  const sampleUsers = [
    { email: 'hoang.nguyen@gmail.com', fullName: 'Nguyễn Văn Hoàng', phone: '0901234567' },
    { email: 'lan.tran@gmail.com', fullName: 'Trần Thị Ngọc Lan', phone: '0938765432' },
    { email: 'tuan.le@gmail.com', fullName: 'Lê Anh Tuấn', phone: '0981122334' },
  ];

  const createdUsers = [];
  for (const u of sampleUsers) {
    const user = await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: {
        email: u.email,
        fullName: u.fullName,
        passwordHash,
        phoneNumber: u.phone,
        role: Role.CUSTOMER,
      },
    });
    createdUsers.push(user);
  }

  console.log(`✅ Đã chuẩn bị ${createdUsers.length} tài khoản khách hàng thực nghiệm`);

  // 3. Tạo các đơn hàng mẫu trải dài trong 20 ngày qua
  const now = new Date();
  const orderDataTemplates = [
    { daysAgo: 1, status: OrderStatus.DELIVERED, paymentStatus: PaymentStatus.PAID, qty: 2, prodIdx: 0, method: PaymentMethod.BANK_TRANSFER },
    { daysAgo: 2, status: OrderStatus.DELIVERED, paymentStatus: PaymentStatus.PAID, qty: 1, prodIdx: 1, method: PaymentMethod.COD },
    { daysAgo: 3, status: OrderStatus.DELIVERED, paymentStatus: PaymentStatus.PAID, qty: 3, prodIdx: 2, method: PaymentMethod.BANK_TRANSFER },
    { daysAgo: 4, status: OrderStatus.SHIPPING, paymentStatus: PaymentStatus.PAID, qty: 1, prodIdx: 3, method: PaymentMethod.BANK_TRANSFER },
    { daysAgo: 5, status: OrderStatus.DELIVERED, paymentStatus: PaymentStatus.PAID, qty: 2, prodIdx: 4, method: PaymentMethod.COD },
    { daysAgo: 7, status: OrderStatus.DELIVERED, paymentStatus: PaymentStatus.PAID, qty: 1, prodIdx: 0, method: PaymentMethod.BANK_TRANSFER },
    { daysAgo: 9, status: OrderStatus.DELIVERED, paymentStatus: PaymentStatus.PAID, qty: 2, prodIdx: 2, method: PaymentMethod.COD },
    { daysAgo: 11, status: OrderStatus.DELIVERED, paymentStatus: PaymentStatus.PAID, qty: 1, prodIdx: 5, method: PaymentMethod.BANK_TRANSFER },
    { daysAgo: 14, status: OrderStatus.DELIVERED, paymentStatus: PaymentStatus.PAID, qty: 2, prodIdx: 1, method: PaymentMethod.BANK_TRANSFER },
    { daysAgo: 16, status: OrderStatus.CONFIRMED, paymentStatus: PaymentStatus.PAID, qty: 1, prodIdx: 3, method: PaymentMethod.COD },
    { daysAgo: 18, status: OrderStatus.DELIVERED, paymentStatus: PaymentStatus.PAID, qty: 2, prodIdx: 0, method: PaymentMethod.BANK_TRANSFER },
    { daysAgo: 20, status: OrderStatus.PENDING, paymentStatus: PaymentStatus.UNPAID, qty: 1, prodIdx: 4, method: PaymentMethod.COD },
  ];

  for (let i = 0; i < orderDataTemplates.length; i++) {
    const tpl = orderDataTemplates[i];
    const orderDate = new Date(now);
    orderDate.setDate(orderDate.getDate() - tpl.daysAgo);
    orderDate.setHours(10 + (i % 8), (i * 17) % 60, 0, 0);

    const user = createdUsers[i % createdUsers.length];
    const prod = products[tpl.prodIdx % products.length];
    const unitPrice = Number(prod.salePrice || prod.originalPrice);
    const totalAmount = unitPrice * tpl.qty;
    const orderCode = `MV-EXP-${orderDate.toISOString().slice(0, 10).replace(/-/g, '')}-${1000 + i}`;

    const existingOrder = await prisma.order.findUnique({ where: { orderCode } });
    if (!existingOrder) {
      await prisma.order.create({
        data: {
          orderCode,
          userId: user.id,
          recipientName: user.fullName,
          phoneNumber: user.phoneNumber || '0901234567',
          shippingAddress: 'Số 12 Phố Cầu Giấy, Quận Cầu Giấy, Hà Nội',
          paymentMethod: tpl.method,
          paymentStatus: tpl.paymentStatus,
          orderStatus: tpl.status,
          subtotalAmount: totalAmount,
          discountAmount: 0,
          shippingFee: 0,
          totalAmount: totalAmount,
          createdAt: orderDate,
          items: {
            create: {
              productId: prod.id,
              productName: prod.name,
              productImage: prod.images[0]?.imageUrl || '',
              unitPrice: unitPrice,
              quantity: tpl.qty,
              totalPrice: totalAmount,
            },
          },
        },
      });

      // Tăng số lượng đã bán của sản phẩm
      await prisma.product.update({
        where: { id: prod.id },
        data: { soldQuantity: { increment: tpl.qty } },
      });
    }
  }

  console.log('✅ Đã tạo các đơn hàng thực nghiệm lịch sử');

  // 4. Tạo các log hành vi (User Behavior Logs) bao gồm CLICK_RECOMMENDATION để đo lường CTR
  const eventTypes: { type: BehaviorEventType; count: number; source?: string }[] = [
    { type: BehaviorEventType.VIEW_PRODUCT, count: 65, source: 'CATEGORY_FEED' },
    { type: BehaviorEventType.VIEW_PRODUCT, count: 45, source: 'SEARCH_PAGE' },
    { type: BehaviorEventType.CLICK_RECOMMENDATION, count: 48, source: 'HOME_RECOMMENDED' },
    { type: BehaviorEventType.CLICK_RECOMMENDATION, count: 32, source: 'DETAIL_SIMILAR' },
    { type: BehaviorEventType.CLICK_RECOMMENDATION, count: 20, source: 'CART_CROSS_SELL' },
    { type: BehaviorEventType.ADD_TO_CART, count: 42, source: 'HOME_RECOMMENDED' },
    { type: BehaviorEventType.ADD_TO_WISHLIST, count: 28, source: 'HOME_RECOMMENDED' },
    { type: BehaviorEventType.PURCHASE, count: 18, source: 'CHECKOUT_SUCCESS' },
    { type: BehaviorEventType.SEARCH, count: 35, source: 'HEADER_SEARCH' },
  ];

  for (const item of eventTypes) {
    for (let c = 0; c < item.count; c++) {
      const prod = products[(c * 3) % products.length];
      const user = createdUsers[c % createdUsers.length];
      const eventDate = new Date(now);
      eventDate.setDate(eventDate.getDate() - (c % 15));

      await prisma.userBehaviorLog.create({
        data: {
          userId: user.id,
          sessionId: `sess-demo-${(c % 7) + 1}`,
          eventType: item.type,
          productId: prod.id,
          source: item.source,
          createdAt: eventDate,
        },
      });
    }
  }

  console.log('✅ Đã khởi tạo các log hành vi phục vụ phân tích CTR và Phễu chuyển đổi AI');

  // 5. Cập nhật tồn kho thấp cho 2 cây cảnh để kiểm thử tính năng Cảnh báo kho (Low Stock Alert <= 5)
  if (products.length >= 2) {
    await prisma.product.update({
      where: { id: products[0].id },
      data: { stockQuantity: 3 },
    });
    await prisma.product.update({
      where: { id: products[1].id },
      data: { stockQuantity: 4 },
    });
    console.log('✅ Đã cập nhật 2 cây cảnh cảnh báo sắp hết hàng (tồn kho <= 5)');
  }

  // 6. Tạo lịch sử giao dịch kho hàng (Inventory Transactions)
  const invTransactions = [
    { prodIdx: 0, type: 'IMPORT', qty: 20, prev: 3, reason: 'Nhập bổ sung cây giống từ vườn ươm Mộc Viên' },
    { prodIdx: 1, type: 'SALE', qty: -2, prev: 6, reason: 'Xuất kho bán hàng cho đơn hoàn tất' },
    { prodIdx: 2, type: 'IMPORT', qty: 15, prev: 10, reason: 'Nhập lô cây cảnh phong thủy mới' },
    { prodIdx: 3, type: 'ADJUSTMENT', qty: -1, prev: 8, reason: 'Cân chỉnh kho: chậu cây bị hư hại trong quá trình tưới' },
    { prodIdx: 4, type: 'CANCEL_RESTOCK', qty: 1, prev: 5, reason: 'Hoàn kho do khách hàng thay đổi ý định' },
  ];

  for (const t of invTransactions) {
    const prod = products[t.prodIdx % products.length];
    await prisma.inventoryTransaction.create({
      data: {
        productId: prod.id,
        transactionType: t.type as any,
        quantity: t.qty,
        previousStock: t.prev,
        newStock: t.prev + t.qty,
        reason: t.reason,
        createdBy: 'Admin Mộc Viên',
      },
    });
  }
  console.log('✅ Đã tạo các lịch sử giao dịch kho hàng mẫu');

  // 7. Tạo đánh giá mẫu của khách hàng (Reviews)
  const sampleReviews = [
    { prodIdx: 0, rating: 5, comment: 'Cây Kim Tiền lá rất xanh mướt, đóng gói cẩn thận 3 lớp chống sốc, rất hài lòng!', userIdx: 0 },
    { prodIdx: 1, rating: 5, comment: 'Cây Lưỡi Hổ để bàn làm việc rất hợp, chịu điều hòa tốt cả tuần không cần tưới nhiều.', userIdx: 1 },
    { prodIdx: 2, rating: 4, comment: 'Cây tươi và đẹp đúng như hình chụp trên website, giao hàng nhanh trong ngày tại Hà Nội.', userIdx: 2 },
    { prodIdx: 3, rating: 5, comment: 'Hệ thống AI gợi ý chuẩn xác luôn, cây này để trong phòng ngủ lọc không khí rất dễ chịu.', userIdx: 0 },
  ];

  const deliveredOrders = await prisma.order.findMany({
    where: { orderStatus: OrderStatus.DELIVERED },
    take: sampleReviews.length,
  });

  for (let r = 0; r < sampleReviews.length; r++) {
    const rev = sampleReviews[r];
    const order = deliveredOrders[r % deliveredOrders.length];
    const prod = products[rev.prodIdx % products.length];
    const user = createdUsers[rev.userIdx % createdUsers.length];

    if (order) {
      const existingRev = await prisma.review.findFirst({
        where: { userId: user.id, productId: prod.id },
      });
      if (!existingRev) {
        await prisma.review.create({
          data: {
            productId: prod.id,
            userId: user.id,
            orderId: order.id,
            rating: rev.rating,
            comment: rev.comment,
            isVisible: true,
          },
        });
      }
    }
  }
  console.log('✅ Đã tạo các đánh giá nhận xét khách hàng (Reviews)');

  // 8. Tạo hồ sơ khảo sát gu cây cảnh (User Preference Profiles)
  for (let u = 0; u < createdUsers.length; u++) {
    const usr = createdUsers[u];
    await prisma.userPreferenceProfile.upsert({
      where: { userId: usr.id },
      update: {},
      create: {
        userId: usr.id,
        lightPreference: u % 2 === 0 ? 'PARTIAL_SHADE' : 'LOW_LIGHT',
        waterFrequency: 'LOW',
        targetSpace: u % 2 === 0 ? 'DESK' : 'LIVING_ROOM',
        careLevel: 'EASY',
        primaryGoal: 'Thanh lọc không khí & Giảm bức xạ máy tính',
        budgetMin: 150000,
        budgetMax: 500000,
      },
    });
  }
  console.log('✅ Đã tạo hồ sơ gu cây cảnh đã khảo sát (Profiles)');

  console.log('🎉 THỰC NGHIỆM DỮ LIỆU TUẦN 8 HOÀN TẤT THÀNH CÔNG!');
}

main()
  .catch((e) => {
    console.error('❌ Lỗi seed analytics:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

