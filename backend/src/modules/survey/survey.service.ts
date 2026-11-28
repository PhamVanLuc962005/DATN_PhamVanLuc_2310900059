import { prisma } from '../../config/prisma';
import { RecommendationService, UserProfileDto } from '../recommendations/recommendation.service';
import { LightRequirement, WaterNeed, PlacementSpace, CareDifficulty } from '@prisma/client';
import { AppError } from '../../middlewares/error.middleware';

export class SurveyService {
  /**
   * Lấy danh sách câu hỏi khảo sát & các phương án lựa chọn
   */
  static async getQuestions() {
    const questions = await prisma.surveyQuestion.findMany({
      where: { isActive: true },
      include: {
        options: { orderBy: { displayOrder: 'asc' } },
      },
      orderBy: { displayOrder: 'asc' },
    });

    if (questions.length > 0) {
      return questions;
    }

    // Dữ liệu mặc định 6 câu hỏi chuẩn khoa học nếu CSDL chưa seed
    return [
      {
        id: 'q1',
        questionText: 'Bạn dự định đặt chậu cây cảnh ở không gian nào?',
        targetField: 'space',
        options: [
          { id: 'opt1_1', optionText: 'Bàn làm việc / Bàn học nhỏ gọn', optionValue: 'DESK' },
          { id: 'opt1_2', optionText: 'Phòng khách / Kệ tivi / Góc sofa', optionValue: 'LIVING_ROOM' },
          { id: 'opt1_3', optionText: 'Ban công / Bệ cửa sổ nhiều nắng', optionValue: 'BALCONY' },
          { id: 'opt1_4', optionText: 'Phòng ngủ (Cần nhả oxy ban đêm)', optionValue: 'BEDROOM' },
        ],
      },
      {
        id: 'q2',
        questionText: 'Điều kiện ánh sáng tự nhiên tại vị trí đặt cây như thế nào?',
        targetField: 'light',
        options: [
          { id: 'opt2_1', optionText: 'Ánh sáng đèn huỳnh quang, ít nắng', optionValue: 'LOW_LIGHT' },
          { id: 'opt2_2', optionText: 'Ánh sáng dịu, bóng râm bán phần', optionValue: 'PARTIAL_SHADE' },
          { id: 'opt2_3', optionText: 'Sáng tự nhiên gián tiếp (cạnh cửa kính)', optionValue: 'BRIGHT_INDIRECT' },
          { id: 'opt2_4', optionText: 'Nắng chiếu trực tiếp trên 4 tiếng/ngày', optionValue: 'DIRECT_SUN' },
        ],
      },
      {
        id: 'q3',
        questionText: 'Bạn có thể dành thời gian tưới nước và chăm sóc cây như thế nào?',
        targetField: 'water',
        options: [
          { id: 'opt3_1', optionText: 'Bận rộn, chỉ tưới 1-2 tuần một lần', optionValue: 'LOW' },
          { id: 'opt3_2', optionText: 'Trung bình, tưới 2-3 ngày một lần', optionValue: 'MEDIUM' },
          { id: 'opt3_3', optionText: 'Thường xuyên, thích chăm sóc mỗi ngày', optionValue: 'HIGH' },
        ],
      },
      {
        id: 'q4',
        questionText: 'Mức độ kinh nghiệm chăm sóc cây cảnh của bạn?',
        targetField: 'care',
        options: [
          { id: 'opt4_1', optionText: 'Người mới bắt đầu, cần cây siêu dễ sống', optionValue: 'EASY' },
          { id: 'opt4_2', optionText: 'Đã có kinh nghiệm cơ bản, biết cắt tỉa', optionValue: 'MODERATE' },
          { id: 'opt4_3', optionText: 'Người yêu cây chuyên nghiệp, thích thử thách', optionValue: 'EXPERT' },
        ],
      },
      {
        id: 'q5',
        questionText: 'Mục đích chính bạn tìm kiếm cây cảnh đợt này là gì?',
        targetField: 'goal',
        options: [
          { id: 'opt5_1', optionText: 'Thanh lọc không khí, nhả oxy khử mùi', optionValue: 'AIR_PURIFYING' },
          { id: 'opt5_2', optionText: 'Phong thủy chiêu tài, hút vượng khí may mắn', optionValue: 'PHONG_THUY' },
          { id: 'opt5_3', optionText: 'Decor không gian xanh, thư giãn mắt', optionValue: 'DECORATION' },
          { id: 'opt5_4', optionText: 'Quà tặng tân gia / Khai trương ý nghĩa', optionValue: 'GIFT' },
        ],
      },
      {
        id: 'q6',
        questionText: 'Khoảng ngân sách dự kiến của bạn cho chậu cây cảnh?',
        targetField: 'budget',
        options: [
          { id: 'opt6_1', optionText: 'Tiết kiệm (Dưới 200.000₫)', optionValue: 'UNDER_200K' },
          { id: 'opt6_2', optionText: 'Phổ biến (Từ 200.000₫ - 450.000₫)', optionValue: '200K_450K' },
          { id: 'opt6_3', optionText: 'Cao cấp (Trên 450.000₫)', optionValue: 'OVER_450K' },
        ],
      },
    ];
  }

  /**
   * Tiếp nhận câu trả lời bài khảo sát, chuẩn hóa vector và trả về kết quả gợi ý AI
   */
  static async submitSurvey(userId: string | undefined, answers: Record<string, string>) {
    const targetSpace = (answers.space || answers.target_space || 'DESK') as PlacementSpace;
    const lightPreference = (answers.light || answers.light_preference || 'PARTIAL_SHADE') as LightRequirement;
    const waterFrequency = (answers.water || answers.water_frequency || 'MEDIUM') as WaterNeed;
    const careLevel = (answers.care || answers.care_level || 'EASY') as CareDifficulty;
    const primaryGoal = answers.goal || answers.primary_goal || 'DECORATION';

    let budgetMin = 0;
    let budgetMax = 1000000;
    const budget = answers.budget || '';
    if (budget === 'UNDER_200K') {
      budgetMax = 200000;
    } else if (budget === '200K_450K') {
      budgetMin = 200000;
      budgetMax = 450000;
    } else if (budget === 'OVER_450K') {
      budgetMin = 450000;
      budgetMax = 5000000;
    }

    const profileDto: UserProfileDto = {
      user_id: userId,
      target_space: targetSpace,
      light_preference: lightPreference,
      water_frequency: waterFrequency,
      care_level: careLevel,
      primary_goal: primaryGoal,
    };

    if (userId) {
      await prisma.userPreferenceProfile.upsert({
        where: { userId },
        update: {
          targetSpace,
          lightPreference,
          waterFrequency,
          careLevel,
          primaryGoal,
          budgetMin,
          budgetMax,
          rawAnswers: answers,
        },
        create: {
          userId,
          targetSpace,
          lightPreference,
          waterFrequency,
          careLevel,
          primaryGoal,
          budgetMin,
          budgetMax,
          rawAnswers: answers,
        },
      });

      // Ghi log hành vi hoàn thành khảo sát (Lưu vào lịch sử Gu Cây)
      await prisma.userBehaviorLog.create({
        data: {
          userId,
          eventType: 'FILTER_APPLIED',
          source: 'ONBOARDING_SURVEY',
          metadata: {
            title: 'Khảo sát sở thích 6 câu hỏi',
            answers,
            profile: profileDto as any,
            completedAt: new Date().toISOString(),
          },
        },
      });
    }

    const recommendations = await RecommendationService.getRecommendationsForProfile(profileDto, 6);

    return {
      profile: profileDto,
      recommendations,
      algorithm: 'Scikit-Learn Cosine Similarity (Cold-Start Resolution)',
    };
  }

  /**
   * Lấy hồ sơ sở thích của User đang đăng nhập
   */
  static async getMyProfile(userId: string) {
    return prisma.userPreferenceProfile.findUnique({
      where: { userId },
    });
  }

  /**
   * Cập nhật / Sửa trực tiếp các tiêu chí trong hồ sơ Gu Cây
   */
  static async updateMyProfile(userId: string, data: any) {
    const updated = await prisma.userPreferenceProfile.upsert({
      where: { userId },
      update: {
        targetSpace: data.targetSpace || undefined,
        lightPreference: data.lightPreference || undefined,
        waterFrequency: data.waterFrequency || undefined,
        careLevel: data.careLevel || undefined,
        primaryGoal: data.primaryGoal || undefined,
        budgetMin: data.budgetMin !== undefined ? data.budgetMin : undefined,
        budgetMax: data.budgetMax !== undefined ? data.budgetMax : undefined,
        rawAnswers: data.rawAnswers || undefined,
      },
      create: {
        userId,
        targetSpace: data.targetSpace || 'DESK',
        lightPreference: data.lightPreference || 'PARTIAL_SHADE',
        waterFrequency: data.waterFrequency || 'MEDIUM',
        careLevel: data.careLevel || 'EASY',
        primaryGoal: data.primaryGoal || 'DECORATION',
        budgetMin: data.budgetMin || 0,
        budgetMax: data.budgetMax || 1000000,
        rawAnswers: data.rawAnswers || {},
      },
    });

    // Lưu vào lịch sử đổi gu
    await prisma.userBehaviorLog.create({
      data: {
        userId,
        eventType: 'FILTER_APPLIED',
        source: 'MANUAL_PROFILE_UPDATE',
        metadata: {
          title: 'Cập nhật trực tiếp tiêu chí Gu Cây',
          profile: updated,
          updatedAt: new Date().toISOString(),
        },
      },
    });

    return updated;
  }

  /**
   * Xóa hồ sơ Gu Cây hiện tại (Reset về mặc định)
   */
  static async deleteMyProfile(userId: string) {
    const existing = await prisma.userPreferenceProfile.findUnique({
      where: { userId },
    });

    if (existing) {
      await prisma.userPreferenceProfile.delete({
        where: { userId },
      });
    }

    // Ghi log hành vi reset gu
    await prisma.userBehaviorLog.create({
      data: {
        userId,
        eventType: 'FILTER_APPLIED',
        source: 'RESET_PROFILE',
        metadata: {
          title: 'Khôi phục Gu Cây về mặc định',
          resetAt: new Date().toISOString(),
        },
      },
    });

    return { message: 'Đã xóa hồ sơ gu cây thành công, hệ thống sẽ sử dụng tiêu chí mặc định' };
  }

  /**
   * Lấy danh sách lịch sử các lần chọn gu / khảo sát
   */
  static async getProfileHistory(userId: string) {
    const logs = await prisma.userBehaviorLog.findMany({
      where: {
        userId,
        eventType: 'FILTER_APPLIED',
        source: { in: ['ONBOARDING_SURVEY', 'MANUAL_PROFILE_UPDATE', 'GREEN_PROFILE_UPDATE', 'RESTORE_PROFILE'] },
      },
      orderBy: { createdAt: 'desc' },
      take: 15,
    });

    return logs.map((log) => ({
      id: log.id,
      source: log.source,
      createdAt: log.createdAt,
      metadata: log.metadata,
    }));
  }

  /**
   * Khôi phục gu cây từ một bản ghi trong lịch sử
   */
  static async restoreFromHistory(userId: string, historyId: string) {
    const log = await prisma.userBehaviorLog.findUnique({
      where: { id: historyId },
    });

    if (!log || log.userId !== userId) {
      throw new AppError('Bản ghi lịch sử không tồn tại', 404);
    }

    const meta: any = log.metadata || {};
    const profileData = meta.profile || meta.answers || {};

    const targetSpace = (profileData.targetSpace || profileData.space || 'DESK') as PlacementSpace;
    const lightPreference = (profileData.lightPreference || profileData.light || 'PARTIAL_SHADE') as LightRequirement;
    const waterFrequency = (profileData.waterFrequency || profileData.water || 'MEDIUM') as WaterNeed;
    const careLevel = (profileData.careLevel || profileData.care || 'EASY') as CareDifficulty;
    const primaryGoal = profileData.primaryGoal || profileData.goal || 'DECORATION';

    const restored = await prisma.userPreferenceProfile.upsert({
      where: { userId },
      update: {
        targetSpace,
        lightPreference,
        waterFrequency,
        careLevel,
        primaryGoal,
        rawAnswers: profileData,
      },
      create: {
        userId,
        targetSpace,
        lightPreference,
        waterFrequency,
        careLevel,
        primaryGoal,
        rawAnswers: profileData,
      },
    });

    // Ghi log khôi phục
    await prisma.userBehaviorLog.create({
      data: {
        userId,
        eventType: 'FILTER_APPLIED',
        source: 'RESTORE_PROFILE',
        metadata: {
          title: `Khôi phục từ lịch sử ngày ${new Date(log.createdAt).toLocaleDateString('vi-VN')}`,
          profile: restored,
          restoredAt: new Date().toISOString(),
        },
      },
    });

    return restored;
  }
}
