import { prisma } from '../../config/prisma';
import { LightRequirement, WaterNeed, PlacementSpace, CareDifficulty } from '@prisma/client';

export interface UserProfileDto {
  user_id?: string;
  light_preference?: string;
  water_frequency?: string;
  target_space?: string;
  care_level?: string;
  primary_goal?: string;
  has_pet?: boolean;
}

export class RecommendationService {
  private static getMicroserviceUrl(): string {
    return process.env.RECOMMENDATION_SERVICE_URL || 'http://127.0.0.1:8002';
  }

  /**
   * Chuẩn bị toàn bộ sản phẩm cây cảnh và thuộc tính sinh học từ CSDL PostgreSQL
   */
  private static async getCatalogForAI() {
    const products = await prisma.product.findMany({
      where: {
        isActive: true,
        stockQuantity: { gt: 0 },
      },
      include: {
        attributes: true,
        category: { select: { id: true, name: true, slug: true } },
        images: { where: { isPrimary: true }, take: 1 },
      },
    });

    return products.map((p) => {
      const attr = p.attributes;
      return {
        id: p.id,
        name: p.name,
        slug: p.slug,
        price: Number(p.salePrice || p.originalPrice),
        originalPrice: Number(p.originalPrice),
        salePrice: p.salePrice ? Number(p.salePrice) : null,
        thumbnail: p.images?.[0]?.imageUrl || 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=500',
        categoryName: p.category?.name || 'Cây cảnh',
        // 17 Chiều Vector
        light_requirement: attr?.lightRequirement || LightRequirement.PARTIAL_SHADE,
        water_need: attr?.waterNeed || WaterNeed.MEDIUM,
        placement_space: attr?.placementSpace || PlacementSpace.DESK,
        care_difficulty: attr?.careDifficulty || CareDifficulty.EASY,
        is_air_purifying: attr?.isAirPurifying ?? true,
        is_pet_friendly: attr?.isPetFriendly ?? false,
      };
    });
  }

  /**
   * MÔ HÌNH GỢI Ý NÂNG CAO HYBRID:
   * Kết hợp Khảo sát sở thích (60%) + Lịch sử hành vi có hàm suy giảm thời gian Time Decay (40%)
   * Loại bỏ các sản phẩm đã mua gần đây.
   */
  static async getHybridPersonalizedRecommendations(params: {
    userId?: string;
    sessionId?: string;
    topN?: number;
    alpha?: number;
  }) {
    const { userId, sessionId, topN = 6, alpha = 0.60 } = params;
    const catalog = await this.getCatalogForAI();
    if (catalog.length === 0) return [];

    let userProfileDto: UserProfileDto | null = null;
    let behaviorEvents: any[] = [];
    const excludeProductIds: string[] = [];

    // 1. Lấy hồ sơ khảo sát nếu có userId
    if (userId) {
      const profile = await prisma.userPreferenceProfile.findUnique({
        where: { userId },
      });
      if (profile) {
        userProfileDto = {
          user_id: userId,
          target_space: profile.targetSpace || undefined,
          light_preference: profile.lightPreference || undefined,
          water_frequency: profile.waterFrequency || undefined,
          care_level: profile.careLevel || undefined,
          primary_goal: profile.primaryGoal || undefined,
        };
      }
    }

    // 2. Lấy chuỗi sự kiện hành vi gần đây (userId hoặc sessionId)
    const whereClause: any = {};
    if (userId) {
      whereClause.OR = [{ userId }, ...(sessionId ? [{ sessionId }] : [])];
    } else if (sessionId) {
      whereClause.sessionId = sessionId;
    }

    if (userId || sessionId) {
      const logs = await prisma.userBehaviorLog.findMany({
        where: {
          ...whereClause,
          productId: { not: null },
        },
        orderBy: { createdAt: 'desc' },
        take: 40,
        select: {
          productId: true,
          eventType: true,
          createdAt: true,
        },
      });

      behaviorEvents = logs;

      // Danh sách các cây khách đã mua gần đây (PURCHASE) -> loại trừ khỏi gợi ý
      logs
        .filter((l) => l.eventType === 'PURCHASE' && l.productId)
        .forEach((l) => {
          if (l.productId) excludeProductIds.push(l.productId);
        });
    }

    // 3. Gọi sang Python FastAPI endpoint /api/recommend/hybrid
    const url = `${this.getMicroserviceUrl()}/api/recommend/hybrid`;
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(2000),
        body: JSON.stringify({
          user_profile: userProfileDto,
          behavior_events: behaviorEvents,
          catalog: catalog.map((p) => ({
            id: p.id,
            name: p.name,
            light_requirement: p.light_requirement,
            water_need: p.water_need,
            placement_space: p.placement_space,
            care_difficulty: p.care_difficulty,
            is_air_purifying: p.is_air_purifying,
            is_pet_friendly: p.is_pet_friendly,
            price: p.price,
          })),
          top_n: topN,
          exclude_product_ids: excludeProductIds,
          alpha,
        }),
      });

      if (!response.ok) {
        throw new Error(`Microservice Hybrid error with status ${response.status}`);
      }

      const aiResult = await response.json();
      const scoredItems: Array<{
        product_id: string;
        similarity_score: number;
        reason: string;
        recommendation_type?: string;
      }> = aiResult.data || [];

      const plantMap = new Map(catalog.map((p) => [p.id, p]));
      return scoredItems
        .map((item) => {
          const plant = plantMap.get(item.product_id);
          if (!plant) return null;
          return {
            ...plant,
            similarityScore: item.similarity_score,
            matchPercentage: Math.round(item.similarity_score * 100),
            recommendationReason: item.reason,
            recommendationType: item.recommendation_type || 'HYBRID',
            algorithm: 'Scikit-Learn Hybrid (Survey 60% + Behavior 40% with Time Decay)',
          };
        })
        .filter(Boolean);
    } catch (err) {
      console.warn('⚠️ Python AI Microservice offline, kích hoạt Fallback Hybrid Rule-Based:', err);
      return this.fallbackHybridRuleBased(catalog, userProfileDto, behaviorEvents, excludeProductIds, topN);
    }
  }

  /**
   * Gợi ý cây cảnh tương tự (Item-to-Item Cosine Similarity) cho trang chi tiết
   */
  static async getSimilarPlants(productId: string, topN = 4) {
    const catalog = await this.getCatalogForAI();
    const target = catalog.find((p) => p.id === productId);
    if (!target) return [];

    const url = `${this.getMicroserviceUrl()}/api/recommend/similar`;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(2000),
        body: JSON.stringify({
          target_plant: {
            id: target.id,
            name: target.name,
            light_requirement: target.light_requirement,
            water_need: target.water_need,
            placement_space: target.placement_space,
            care_difficulty: target.care_difficulty,
            is_air_purifying: target.is_air_purifying,
            is_pet_friendly: target.is_pet_friendly,
            price: target.price,
          },
          catalog: catalog.map((p) => ({
            id: p.id,
            name: p.name,
            light_requirement: p.light_requirement,
            water_need: p.water_need,
            placement_space: p.placement_space,
            care_difficulty: p.care_difficulty,
            is_air_purifying: p.is_air_purifying,
            is_pet_friendly: p.is_pet_friendly,
            price: p.price,
          })),
          top_n: topN,
        }),
      });

      if (!response.ok) throw new Error('AI Service error');

      const aiResult = await response.json();
      const scoredItems: Array<{ product_id: string; similarity_score: number; reason: string }> = aiResult.data || [];

      const plantMap = new Map(catalog.map((p) => [p.id, p]));
      return scoredItems
        .map((item) => {
          const plant = plantMap.get(item.product_id);
          if (!plant) return null;
          return {
            ...plant,
            similarityScore: item.similarity_score,
            matchPercentage: Math.round(item.similarity_score * 100),
            recommendationReason: item.reason,
          };
        })
        .filter(Boolean);
    } catch (err) {
      return catalog
        .filter((p) => p.id !== productId && p.placement_space === target.placement_space)
        .slice(0, topN)
        .map((p) => ({
          ...p,
          similarityScore: 0.88,
          matchPercentage: 88,
          recommendationReason: `Có đặc tính sinh trưởng và điều kiện ánh sáng tương tự ${target.name}.`,
        }));
    }
  }

  /**
   * Gợi ý mua kèm (Cross-sell) cho trang Giỏ hàng / Checkout
   */
  static async getCrossSellForCart(cartProductIds: string[], topN = 3) {
    const catalog = await this.getCatalogForAI();
    const cartSet = new Set(cartProductIds);
    const available = catalog.filter((p) => !cartSet.has(p.id));

    if (available.length === 0) return [];

    // Chọn các chậu cây có đặc tính bổ trợ (ví dụ cây lọc không khí, sen đá trang trí)
    return available
      .sort((a, b) => (b.is_air_purifying ? 1 : 0) - (a.is_air_purifying ? 1 : 0))
      .slice(0, topN)
      .map((p) => ({
        ...p,
        similarityScore: 0.92,
        matchPercentage: 92,
        recommendationReason: 'Cây phối hợp hoàn hảo cho không gian xanh của bạn.',
      }));
  }

  /**
   * Dành cho bài khảo sát Cold-Start
   */
  static async getRecommendationsForProfile(profile: UserProfileDto, topN = 6) {
    return this.getHybridPersonalizedRecommendations({
      userId: profile.user_id,
      topN,
      alpha: 1.0, // 100% Survey
    });
  }

  /**
   * Thuật toán Fallback Hybrid Rule-Based khi Microservice bận
   */
  private static fallbackHybridRuleBased(
    catalog: any[],
    profile: UserProfileDto | null,
    events: any[],
    excludeIds: string[],
    topN: number
  ) {
    const excludeSet = new Set(excludeIds);
    const valid = catalog.filter((p) => !excludeSet.has(p.id));

    // Thống kê ID cây xem nhiều nhất
    const viewCountMap: Record<string, number> = {};
    events.forEach((ev) => {
      const pid = ev.productId || ev.product_id;
      if (pid) viewCountMap[pid] = (viewCountMap[pid] || 0) + 1;
    });

    const scored = valid.map((p) => {
      let score = 0.55;
      const reasons: string[] = [];

      if (profile) {
        if (profile.target_space && p.placement_space === profile.target_space) {
          score += 0.25;
          reasons.push('đúng không gian bạn tìm kiếm');
        }
        if (profile.light_preference && p.light_requirement === profile.light_preference) {
          score += 0.15;
          reasons.push('hợp điều kiện ánh sáng');
        }
      }

      if (viewCountMap[p.id]) {
        score += 0.10;
        reasons.push('tương đồng với sản phẩm bạn quan tâm');
      }

      if (p.is_air_purifying) score += 0.05;

      const matchPct = Math.min(Math.round(score * 100), 99);
      return {
        ...p,
        similarityScore: Number(score.toFixed(2)),
        matchPercentage: matchPct,
        recommendationReason: reasons.length > 0 
          ? `Gợi ý phù hợp vì ${reasons.join(', ')}.`
          : 'Cây cảnh xanh tốt dễ nuôi dưỡng trong nhà.',
        recommendationType: 'HYBRID_FALLBACK',
        algorithm: 'Fallback Rule-Based Engine',
      };
    });

    scored.sort((a, b) => b.similarityScore - a.similarityScore);
    return scored.slice(0, topN);
  }
}
