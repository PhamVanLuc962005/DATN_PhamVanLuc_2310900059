import dotenv from 'dotenv';
dotenv.config();

import { PrismaClient, Role, LightRequirement, WaterNeed, PlacementSpace, CareDifficulty, QuestionType } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Bắt đầu khởi tạo dữ liệu mẫu cho Mộc Viên...');

  // 1. TẠO TÀI KHOẢN ADMIN VÀ KHÁCH HÀNG MẪU
  const passwordHashAdmin = await bcrypt.hash('Admin@123', 10);
  const passwordHashUser = await bcrypt.hash('User@123', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@mocvien.vn' },
    update: {},
    create: {
      email: 'admin@mocvien.vn',
      fullName: 'Quản Trị Viên Mộc Viên',
      passwordHash: passwordHashAdmin,
      role: Role.ADMIN,
      phoneNumber: '0987654321',
    },
  });

  const customer = await prisma.user.upsert({
    where: { email: 'luc.pham@mocvien.vn' },
    update: {},
    create: {
      email: 'luc.pham@mocvien.vn',
      fullName: 'Phạm Văn Lực',
      passwordHash: passwordHashUser,
      role: Role.CUSTOMER,
      phoneNumber: '0912345678',
      addresses: {
        create: {
          recipientName: 'Phạm Văn Lực',
          phoneNumber: '0912345678',
          province: 'Hà Nội',
          district: 'Cầu Giấy',
          ward: 'Dịch Vọng',
          streetAddress: 'Số 123 Đường Cầu Giấy',
          isDefault: true,
        },
      },
    },
  });

  console.log('✅ Đã tạo tài khoản Admin và Khách hàng mẫu');

  // 2. TẠO CÁC DANH MỤC CÂY CẢNH
  const categoriesData = [
    { name: 'Cây để bàn & Văn phòng', slug: 'cay-de-ban-van-phong', description: 'Kích thước nhỏ gọn, ưa bóng râm, thanh lọc bức xạ máy tính' },
    { name: 'Cây lọc không khí', slug: 'cay-loc-khong-khi', description: 'Hấp thụ khí độc Benzen, Formaldehyde, tạo khí oxy ban đêm' },
    { name: 'Cây phong thủy tài lộc', slug: 'cay-phong-thuy-tai-loc', description: 'Mang lại sinh khí may mắn, tiền tài và thuận buồm xuôi gió' },
    { name: 'Sen đá & Xương rồng', slug: 'sen-da-xuong-rong', description: 'Sức sống kiên cường, ít cần tưới nước, thích hợp cho người bận rộn' },
    { name: 'Cây ban công & Sân vườn', slug: 'cay-ban-cong-san-vuon', description: 'Ưa nắng, hoa lá xum xuê, tô điểm góc ban công xanh mát' },
  ];

  const categoriesMap = new Map<string, string>();
  for (const cat of categoriesData) {
    const record = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    });
    categoriesMap.set(cat.slug, record.id);
  }

  console.log('✅ Đã tạo 5 danh mục cây cảnh chính');

  // 3. TẠO 10 CÂY CẢNH MẪU ĐẦY ĐỦ THUỘC TÍNH SINH HỌC
  const samplePlants = [
    {
      name: 'Cây Kim Tiền',
      slug: 'cay-kim-tien',
      sku: 'MV-PL-001',
      categorySlug: 'cay-phong-thuy-tai-loc',
      shortDesc: 'Biểu tượng của tài lộc, phát tài phát lộc, dễ chăm sóc.',
      description: 'Cây Kim Tiền có lá xanh mướt, dày dặn, thân mọng nước. Cây rất dễ trồng, phát triển tốt trong môi trường râm mát hoặc ánh sáng gián tiếp trong phòng làm việc.',
      originalPrice: 220000,
      salePrice: 195000,
      stockQuantity: 45,
      isFeatured: true,
      imageUrl: 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=600&auto=format&fit=crop&q=80',
      attr: {
        lightRequirement: LightRequirement.PARTIAL_SHADE,
        waterNeed: WaterNeed.LOW,
        placementSpace: PlacementSpace.DESK,
        careDifficulty: CareDifficulty.EASY,
        temperatureRange: '18 - 32 độ C',
        environment: 'Chịu điều hòa tốt, đất khô ráo',
        isPetFriendly: false,
        isAirPurifying: true,
        careInstructions: 'Tưới nước 7-10 ngày/lần khi đất khô kiệt. Tránh để cây ngập úng gốc.',
      },
    },
    {
      name: 'Cây Lưỡi Hổ Thái',
      slug: 'cay-luoi-ho-thai',
      sku: 'MV-PL-002',
      categorySlug: 'cay-loc-khong-khi',
      shortDesc: 'Vua lọc không khí, nhả oxy ban đêm, siêu dễ sống.',
      description: 'Lưỡi Hổ có khả năng quang hợp CAM nhả khí oxy vào ban đêm, hấp thụ độc tố và sóng điện từ cực tốt. Rất phù hợp đặt trong phòng ngủ.',
      originalPrice: 180000,
      salePrice: 155000,
      stockQuantity: 60,
      isFeatured: true,
      imageUrl: 'https://images.unsplash.com/photo-1599598425947-5202ed50953a?w=600&auto=format&fit=crop&q=80',
      attr: {
        lightRequirement: LightRequirement.LOW_LIGHT,
        waterNeed: WaterNeed.LOW,
        placementSpace: PlacementSpace.BEDROOM,
        careDifficulty: CareDifficulty.EASY,
        temperatureRange: '16 - 35 độ C',
        environment: 'Chịu bóng râm và chịu hạn cực kỳ tốt',
        isPetFriendly: false,
        isAirPurifying: true,
        careInstructions: 'Tưới 10-14 ngày/lần. Để đất khô hoàn toàn trước khi tưới lượt tiếp theo.',
      },
    },
    {
      name: 'Cây Trầu Bà Đế Vương Xanh',
      slug: 'cay-trau-ba-de-vuong-xanh',
      sku: 'MV-PL-003',
      categorySlug: 'cay-de-ban-van-phong',
      shortDesc: 'Vẻ đẹp uy quyền, thanh lọc bức xạ máy tính bàn làm việc.',
      description: 'Lá cây to tròn hình trái tim, mang lại cảm giác bình yên và sang trọng cho bàn giám đốc hoặc quầy tiếp tân.',
      originalPrice: 250000,
      salePrice: 220000,
      stockQuantity: 30,
      isFeatured: true,
      imageUrl: 'https://images.unsplash.com/photo-1596724817757-0a41e97d8b51?w=600&auto=format&fit=crop&q=80',
      attr: {
        lightRequirement: LightRequirement.PARTIAL_SHADE,
        waterNeed: WaterNeed.MEDIUM,
        placementSpace: PlacementSpace.DESK,
        careDifficulty: CareDifficulty.EASY,
        temperatureRange: '20 - 30 độ C',
        environment: 'Ưa ẩm nhẹ, chịu máy lạnh',
        isPetFriendly: false,
        isAirPurifying: true,
        careInstructions: 'Tưới 2 lần/tuần, giữ ẩm bề mặt đất, xịt khoáng nhẹ lên mặt lá.',
      },
    },
    {
      name: 'Cây Bàng Singapore Mini',
      slug: 'cay-bang-singapore-mini',
      sku: 'MV-PL-004',
      categorySlug: 'cay-de-ban-van-phong',
      shortDesc: 'Dáng đứng hiện đại phong cách Bắc Âu Scandinavian.',
      description: 'Lá to bản gân nổi bật, tạo điểm nhấn nghệ thuật cho phòng khách hoặc quán cafe.',
      originalPrice: 320000,
      salePrice: 285000,
      stockQuantity: 25,
      isFeatured: true,
      imageUrl: 'https://images.unsplash.com/photo-1545241047-6083a3684587?w=600&auto=format&fit=crop&q=80',
      attr: {
        lightRequirement: LightRequirement.BRIGHT_INDIRECT,
        waterNeed: WaterNeed.MEDIUM,
        placementSpace: PlacementSpace.LIVING_ROOM,
        careDifficulty: CareDifficulty.MODERATE,
        temperatureRange: '18 - 28 độ C',
        environment: 'Cần ánh sáng tán xạ, thoáng gió',
        isPetFriendly: true,
        isAirPurifying: true,
        careInstructions: 'Tưới khi lớp đất trên khô 2cm (khoảng 3 ngày/lần). Lau bụi mặt lá định kỳ.',
      },
    },
    {
      name: 'Cây Lan Ý (Peace Lily)',
      slug: 'cay-lan-y',
      sku: 'MV-PL-005',
      categorySlug: 'cay-loc-khong-khi',
      shortDesc: 'Hoa trắng tinh khôi, đứng đầu bảng thanh lọc khí độc của NASA.',
      description: 'Lan Ý có khả năng hấp thụ khí acetone, formaldehyde và sóng điện từ từ tivi, máy tính.',
      originalPrice: 190000,
      salePrice: 165000,
      stockQuantity: 40,
      isFeatured: false,
      imageUrl: 'https://images.unsplash.com/photo-1593691509543-c55fb32e7355?w=600&auto=format&fit=crop&q=80',
      attr: {
        lightRequirement: LightRequirement.LOW_LIGHT,
        waterNeed: WaterNeed.HIGH,
        placementSpace: PlacementSpace.LIVING_ROOM,
        careDifficulty: CareDifficulty.EASY,
        temperatureRange: '18 - 30 độ C',
        environment: 'Ưa ẩm râm mát, khi thiếu nước lá sẽ rũ xuống báo hiệu',
        isPetFriendly: false,
        isAirPurifying: true,
        careInstructions: 'Tưới 2-3 ngày/lần. Tránh ánh nắng gắt chiếu thẳng làm cháy mép lá.',
      },
    },
    {
      name: 'Sen Đá Kim Cương Dạ Quang',
      slug: 'sen-da-kim-cuong-da-quang',
      sku: 'MV-PL-006',
      categorySlug: 'sen-da-xuong-rong',
      shortDesc: 'Đầu lá trong suốt lấp lánh như viên ngọc pha lê.',
      description: 'Dòng sen đá Haworthia độc đáo, đầu lá mọng nước có vân trong suốt cho ánh sáng đi xuyên qua.',
      originalPrice: 120000,
      salePrice: 99000,
      stockQuantity: 80,
      isFeatured: true,
      imageUrl: 'https://images.unsplash.com/photo-1509423350716-97f9360b4e09?w=600&auto=format&fit=crop&q=80',
      attr: {
        lightRequirement: LightRequirement.PARTIAL_SHADE,
        waterNeed: WaterNeed.LOW,
        placementSpace: PlacementSpace.DESK,
        careDifficulty: CareDifficulty.EASY,
        temperatureRange: '15 - 28 độ C',
        environment: 'Thoáng mát, đất thoát nước thật nhanh',
        isPetFriendly: true,
        isAirPurifying: false,
        careInstructions: 'Tưới vào gốc 1 tuần/lần. Tuyệt đối không để đọng nước trên ngọn lá.',
      },
    },
    {
      name: 'Cây Hạnh Phúc 3 Tầng',
      slug: 'cay-hanh-phuc-3-tang',
      sku: 'MV-PL-007',
      categorySlug: 'cay-phong-thuy-tai-loc',
      shortDesc: 'Tán lá sum suê tượng trưng cho sự êm ấm, đoàn kết gia đình.',
      description: 'Lá xanh bóng hình răng cưa mềm mại, thích hợp trang trí góc sofa phòng khách hoặc sảnh tòa nhà.',
      originalPrice: 550000,
      salePrice: 490000,
      stockQuantity: 15,
      isFeatured: true,
      imageUrl: 'https://images.unsplash.com/photo-1604762524889-3e2fccbc2568?w=600&auto=format&fit=crop&q=80',
      attr: {
        lightRequirement: LightRequirement.BRIGHT_INDIRECT,
        waterNeed: WaterNeed.MEDIUM,
        placementSpace: PlacementSpace.LIVING_ROOM,
        careDifficulty: CareDifficulty.MODERATE,
        temperatureRange: '20 - 32 độ C',
        environment: 'Không gian rộng rãi, thoáng đãng',
        isPetFriendly: true,
        isAirPurifying: true,
        careInstructions: 'Tưới 2 lần/tuần đều quanh bầu đất. Đặt nơi có ánh sáng tán xạ tự nhiên.',
      },
    },
    {
      name: 'Cây Trúc Nhật Vàng (Ban Công)',
      slug: 'cay-truc-nhat-vang',
      sku: 'MV-PL-008',
      categorySlug: 'cay-ban-cong-san-vuon',
      shortDesc: 'Điểm đốm vàng lấp lánh trên nền lá xanh, thanh lọc khí ngoài trời.',
      description: 'Cây mọc thành bụi dày, chịu nắng gió tốt, là sự lựa chọn hoàn hảo cho tường rào ban công chung cư.',
      originalPrice: 280000,
      salePrice: 250000,
      stockQuantity: 35,
      isFeatured: false,
      imageUrl: 'https://images.unsplash.com/photo-1512428813834-c702c7702b78?w=600&auto=format&fit=crop&q=80',
      attr: {
        lightRequirement: LightRequirement.DIRECT_SUN,
        waterNeed: WaterNeed.HIGH,
        placementSpace: PlacementSpace.BALCONY,
        careDifficulty: CareDifficulty.EASY,
        temperatureRange: '18 - 38 độ C',
        environment: 'Nắng gió tự nhiên ban công',
        isPetFriendly: true,
        isAirPurifying: true,
        careInstructions: 'Tưới hàng ngày vào buổi sáng sớm hoặc chiều mát khi trồng ngoài trời.',
      },
    },
    {
      name: 'Cây Phú Quý',
      slug: 'cay-phu-quy',
      sku: 'MV-PL-009',
      categorySlug: 'cay-phong-thuy-tai-loc',
      shortDesc: 'Viền lá đỏ rực rỡ mang đến may mắn, vượng khí và phú quý.',
      description: 'Thuộc họ Ráy, lá viền đỏ nổi bật trên nền xanh. Có thể trồng trong đất hoặc thủy canh trang trí bàn tiệc.',
      originalPrice: 170000,
      salePrice: 145000,
      stockQuantity: 50,
      isFeatured: false,
      imageUrl: 'https://images.unsplash.com/photo-1501004318641-b39e6451bec6?w=600&auto=format&fit=crop&q=80',
      attr: {
        lightRequirement: LightRequirement.PARTIAL_SHADE,
        waterNeed: WaterNeed.MEDIUM,
        placementSpace: PlacementSpace.DESK,
        careDifficulty: CareDifficulty.EASY,
        temperatureRange: '18 - 30 độ C',
        environment: 'Thích hợp phòng máy lạnh, bàn lễ tân',
        isPetFriendly: false,
        isAirPurifying: true,
        careInstructions: 'Tưới 2 lần/tuần với chậu đất hoặc thay nước 1 tuần/lần nếu trồng thủy canh.',
      },
    },
    {
      name: 'Cây Hoa Nhài Nhật Ban Công',
      slug: 'cay-hoa-nhai-nhat',
      sku: 'MV-PL-010',
      categorySlug: 'cay-ban-cong-san-vuon',
      shortDesc: 'Hoa đổi màu từ tím sang trắng, hương thơm nồng nàn quyến rũ.',
      description: 'Cây thân gỗ nhỏ, hoa nở quanh năm, buổi sáng màu tím biếc, chiều chuyển sang màu trắng tinh thơm ngát.',
      originalPrice: 350000,
      salePrice: 310000,
      stockQuantity: 20,
      isFeatured: true,
      imageUrl: 'https://images.unsplash.com/photo-1528183429752-a97d0bf99b5a?w=600&auto=format&fit=crop&q=80',
      attr: {
        lightRequirement: LightRequirement.DIRECT_SUN,
        waterNeed: WaterNeed.HIGH,
        placementSpace: PlacementSpace.BALCONY,
        careDifficulty: CareDifficulty.MODERATE,
        temperatureRange: '20 - 36 độ C',
        environment: 'Ưa nắng trực tiếp, thoáng gió',
        isPetFriendly: true,
        isAirPurifying: false,
        careInstructions: 'Tưới đẫm nước 1 lần/ngày. Bón phân NPK định kỳ 1 tháng/lần để hoa nở sai.',
      },
    },
  ];

  for (const item of samplePlants) {
    const categoryId = categoriesMap.get(item.categorySlug);
    if (!categoryId) continue;

    const product = await prisma.product.upsert({
      where: { sku: item.sku },
      update: {},
      create: {
        categoryId,
        name: item.name,
        slug: item.slug,
        sku: item.sku,
        shortDesc: item.shortDesc,
        description: item.description,
        originalPrice: item.originalPrice,
        salePrice: item.salePrice,
        stockQuantity: item.stockQuantity,
        isFeatured: item.isFeatured,
        images: {
          create: {
            imageUrl: item.imageUrl,
            isPrimary: true,
            displayOrder: 0,
          },
        },
        attributes: {
          create: item.attr,
        },
      },
    });
  }

  console.log('✅ Đã tạo 10 cây cảnh mẫu kèm đầy đủ thuộc tính sinh thái');

  // 4. TẠO BỘ 6 CÂU HỎI KHẢO SÁT SỞ THÍCH CHO HỆ GỢI Ý AI
  const surveyQuestionsData = [
    {
      questionText: 'Bạn dự định đặt cây cảnh ở không gian nào?',
      targetField: 'placement_space',
      displayOrder: 1,
      options: [
        { optionText: 'Bàn làm việc / Góc văn phòng', optionValue: 'DESK', displayOrder: 1 },
        { optionText: 'Phòng khách / Kệ tivi', optionValue: 'LIVING_ROOM', displayOrder: 2 },
        { optionText: 'Ban công / Sân thượng', optionValue: 'BALCONY', displayOrder: 3 },
        { optionText: 'Phòng ngủ (an toàn ban đêm)', optionValue: 'BEDROOM', displayOrder: 4 },
        { optionText: 'Sân vườn ngoài trời', optionValue: 'OUTDOOR_GARDEN', displayOrder: 5 },
      ],
    },
    {
      questionText: 'Điều kiện ánh sáng tại vị trí đặt cây như thế nào?',
      targetField: 'light_requirement',
      displayOrder: 2,
      options: [
        { optionText: 'Ít nắng / Chỉ có ánh đèn huỳnh quang', optionValue: 'LOW_LIGHT', displayOrder: 1 },
        { optionText: 'Bán râm / Nắng nhẹ qua rèm cửa', optionValue: 'PARTIAL_SHADE', displayOrder: 2 },
        { optionText: 'Ánh sáng tán xạ tự nhiên mạnh', optionValue: 'BRIGHT_INDIRECT', displayOrder: 3 },
        { optionText: 'Nắng gắt chiếu trực tiếp nhiều giờ', optionValue: 'DIRECT_SUN', displayOrder: 4 },
      ],
    },
    {
      questionText: 'Bạn có thể dành bao nhiêu thời gian chăm sóc và tưới cây?',
      targetField: 'water_need',
      displayOrder: 3,
      options: [
        { optionText: 'Rất bận rộn (Chỉ tưới 1 lần/tuần hoặc cây tự sống)', optionValue: 'LOW', displayOrder: 1 },
        { optionText: 'Bình thường (Tưới 2-3 lần/tuần theo lịch)', optionValue: 'MEDIUM', displayOrder: 2 },
        { optionText: 'Rất thích chăm cây (Có thể tưới và xịt lá hàng ngày)', optionValue: 'HIGH', displayOrder: 3 },
      ],
    },
    {
      questionText: 'Kinh nghiệm trồng cây cảnh của bạn ở mức nào?',
      targetField: 'care_difficulty',
      displayOrder: 4,
      options: [
        { optionText: 'Người mới bắt đầu (Cần loại cây cực kỳ khó chết)', optionValue: 'EASY', displayOrder: 1 },
        { optionText: 'Đã từng trồng một vài cây thành công', optionValue: 'MODERATE', displayOrder: 2 },
        { optionText: 'Có kinh nghiệm, thích cây tạo hình cầu kỳ', optionValue: 'EXPERT', displayOrder: 3 },
      ],
    },
    {
      questionText: 'Mục đích lớn nhất khi bạn mua cây là gì?',
      targetField: 'primary_goal',
      displayOrder: 5,
      options: [
        { optionText: 'Thanh lọc không khí, giảm bức xạ máy tính', optionValue: 'AIR_PURIFYING', displayOrder: 1 },
        { optionText: 'Thu hút may mắn, phong thủy tài lộc', optionValue: 'FENG_SHUI', displayOrder: 2 },
        { optionText: 'Trang trí thẩm mỹ, tạo mảng xanh thư giãn', optionValue: 'DECORATION', displayOrder: 3 },
        { optionText: 'Làm quà tặng tân gia, sinh nhật', optionValue: 'GIFT', displayOrder: 4 },
      ],
    },
    {
      questionText: 'Khoảng ngân sách dự kiến của bạn cho mỗi chậu cây?',
      targetField: 'budget_range',
      displayOrder: 6,
      options: [
        { optionText: 'Dưới 200.000 VNĐ (Tiết kiệm/Học sinh sinh viên)', optionValue: 'UNDER_200K', displayOrder: 1 },
        { optionText: 'Từ 200.000 đến 500.000 VNĐ (Phổ thông)', optionValue: '200K_TO_500K', displayOrder: 2 },
        { optionText: 'Trên 500.000 VNĐ (Cây cao cấp/Dáng lớn)', optionValue: 'ABOVE_500K', displayOrder: 3 },
      ],
    },
  ];

  for (const q of surveyQuestionsData) {
    const createdQ = await prisma.surveyQuestion.create({
      data: {
        questionText: q.questionText,
        targetField: q.targetField,
        displayOrder: q.displayOrder,
        questionType: QuestionType.SINGLE_CHOICE,
        options: {
          create: q.options,
        },
      },
    });
  }

  console.log('✅ Đã tạo bộ 6 câu hỏi khảo sát sở thích AI kèm các phương án');

  // 5. TẠO CÁC MÃ GIẢM GIÁ MẪU
  const sampleCoupons = [
    {
      code: 'MOCVIEN10',
      description: 'Giảm 10% tối đa 50.000đ cho đơn từ 150.000đ',
      discountType: 'PERCENTAGE' as any,
      discountValue: 10,
      minOrderValue: 150000,
      maxDiscountAmount: 50000,
      usageLimit: 100,
      startDate: new Date('2026-01-01'),
      endDate: new Date('2027-12-31'),
      isActive: true,
    },
    {
      code: 'CHAOMOCVIEN',
      description: 'Giảm 50.000đ trực tiếp cho đơn từ 250.000đ',
      discountType: 'FIXED_AMOUNT' as any,
      discountValue: 50000,
      minOrderValue: 250000,
      maxDiscountAmount: null,
      usageLimit: 50,
      startDate: new Date('2026-01-01'),
      endDate: new Date('2027-12-31'),
      isActive: true,
    },
  ];

  for (const cp of sampleCoupons) {
    await prisma.coupon.upsert({
      where: { code: cp.code },
      update: {},
      create: cp,
    });
  }

  console.log('✅ Đã tạo các mã giảm giá mẫu (MOCVIEN10, CHAOMOCVIEN)');

  // 6. TẠO CÁC BÀI VIẾT CẨM NANG CHĂM SÓC (CMS POSTS)
  const samplePosts = [
    {
      title: 'Top 5 sai lầm phổ biến khi chăm sóc Cây Kim Tiền và cách khắc phục',
      slug: 'sai-lam-khi-cham-soc-cay-kim-tien',
      excerpt: 'Cây Kim Tiền là loại cây tài lộc dễ sống, nhưng nếu tưới quá nhiều nước hoặc để nơi nắng gắt, rễ cây sẽ nhanh chóng bị thối nhũn.',
      thumbnailUrl: 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=800',
      category: 'CARE_GUIDE',
      isPublished: true,
      viewsCount: 1420,
      content: `Cây Kim Tiền (Zamioculcas zamiifolia) là một trong những loài cây phong thủy phổ biến nhất tại các gia đình và văn phòng làm việc. Cây mang ý nghĩa tài lộc, thịnh vượng và có sức sống bền bỉ. Tuy nhiên, nhiều người trồng cây vẫn gặp phải tình trạng vàng lá, thối gốc sau một thời gian nuôi dưỡng. Dưới đây là 5 sai lầm phổ biến nhất và giải pháp từ chuyên gia Mộc Viên.

### 1. Tưới nước quá nhiều dẫn đến thối rễ củ
Kim Tiền là dòng cây mọng nước, thân và bộ rễ củ ngậm nước rất tốt. Thói quen tưới cây mỗi ngày chính là kẻ thù số 1 khiến rễ bị ngập úng, vi khuẩn xâm nhập làm thối củ.
- Giải pháp: Chỉ tưới khi bề mặt đất khô hoàn toàn khoảng 2-3 đốt ngón tay (thường 7-10 ngày/lần đối với cây để phòng máy lạnh).

### 2. Đặt cây trực tiếp dưới ánh nắng gay gắt
Kim Tiền ưa thích ánh sáng tán xạ hoặc bóng râm bán phần. Khi đặt cây ngoài trời dưới ánh nắng trưa gắt, lá cây sẽ bị cháy xém, chuyển sang màu nâu khô ráp.
- Giải pháp: Đặt cây cạnh cửa sổ có rèm che, hoặc phòng có đèn huỳnh quang chiếu sáng từ 6-8 tiếng mỗi ngày.

### 3. Đất trồng thoát nước kém
Sử dụng đất thịt quá nặng, không có độ tơi xốp sẽ khiến nước đọng lại lâu ngày sau mỗi lần tưới.
- Giải pháp: Phối trộn đất trồng với đá Perlite, xơ dừa, trấu hun và phân trùn quế để tạo độ thoát nước và thông thoáng rễ tối ưu.`,
    },
    {
      title: 'Bí quyết bố trí cây xanh phong thủy đón tài lộc cho bàn làm việc',
      slug: 'bo-tri-cay-xanh-phong-thuy-ban-lam-viec',
      excerpt: 'Vị trí đặt cây cảnh trên bàn làm việc không chỉ giúp thanh lọc không khí, giảm bức xạ máy tính mà còn kích hoạt cung tài lộc cho chủ nhân.',
      thumbnailUrl: 'https://images.unsplash.com/photo-1545241047-6083a3684587?w=800',
      category: 'DECOR_IDEA',
      isPublished: true,
      viewsCount: 980,
      content: `Vị trí đặt cây cảnh trên bàn làm việc không chỉ giúp thanh lọc không khí, giảm bức xạ máy tính mà còn kích hoạt cung tài lộc cho chủ nhân.

### 1. Góc Đông Nam - Cung Tài Lộc
Hướng Đông Nam thuộc hành Mộc, rất thích hợp đặt các loại cây lá xanh bóng như Kim Ngân, Kim Tiền, Trầu Bà Đế Vương để thúc đẩy vượng khí thăng tiến.

### 2. Tránh đặt cây có gai nhọn trước mặt
Các loại cây như Xương rồng gai nhọn nên đặt ở bệ cửa sổ xa bàn làm việc để hóa giải sát khí, tránh đặt ngay trước mặt dễ gây căng thẳng tâm lý.`,
    },
    {
      title: 'Cách nhận biết và trị rệp sáp trắng dứt điểm cho cây cảnh nội thất',
      slug: 'tri-rep-sap-trang-cay-canh-noi-that',
      excerpt: 'Rệp sáp trắng là loài côn trùng gây hại phổ biến trên cây Trầu Bà, Kim Ngân. Hướng dẫn cách xử lý hữu cơ an toàn cho gia đình có trẻ nhỏ.',
      thumbnailUrl: 'https://images.unsplash.com/photo-1509423350716-97f9360b4e09?w=800',
      category: 'PLANT_HEALTH',
      isPublished: true,
      viewsCount: 750,
      content: `Rệp sáp trắng là loài côn trùng gây hại phổ biến trên cây Trầu Bà, Kim Ngân. Chúng hút nhựa khiến lá non quăn queo và tiết ra chất mật tạo điều kiện cho nấm muội đen phát triển.

### Phương pháp xử lý hữu cơ an toàn
- Dùng cồn 70 độ thấm vào tăm bông và chấm trực tiếp lên các ổ rệp sáp.
- Phun dung dịch dầu Neem (Neem Oil) pha loãng với nước rửa chén hữu cơ 1 lần/tuần để phòng ngừa triệt để.`,
    },
  ];

  for (const post of samplePosts) {
    await prisma.post.upsert({
      where: { slug: post.slug },
      update: {},
      create: post,
    });
  }
  console.log('✅ Đã tạo 3 bài viết cẩm nang mẫu (CMS Posts)');

  // 7. TẠO CÁC BANNER QUẢNG CÁO TIẾP THỊ (CMS BANNERS)
  const sampleBanners = [
    {
      title: 'Đón Xuân Xanh - Ưu Đãi Cây Tài Lộc Lên Đến 30%',
      imageUrl: 'https://images.unsplash.com/photo-1463936575829-25148e1db1b8?w=1400',
      linkUrl: '/products',
      position: 'HOME_HERO',
      displayOrder: 1,
      isActive: true,
    },
    {
      title: 'Gợi Ý Cây Cảnh Theo Không Gian Bằng Trí Tuệ Nhân Tạo AI',
      imageUrl: 'https://images.unsplash.com/photo-1512428813834-c702c7702b78?w=1400',
      linkUrl: '/#survey',
      position: 'HOME_HERO',
      displayOrder: 2,
      isActive: true,
    },
  ];

  for (const b of sampleBanners) {
    const existing = await prisma.banner.findFirst({ where: { title: b.title } });
    if (!existing) {
      await prisma.banner.create({ data: b });
    }
  }
  console.log('✅ Đã tạo 2 banner quảng cáo tiếp thị (CMS Banners)');

  console.log('🎉 KHỞI TẠO DỮ LIỆU SEED MỘC VIÊN HOÀN TẤT THÀNH CÔNG!');
}

main()
  .catch((e) => {
    console.error('❌ Lỗi khi seed dữ liệu:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

