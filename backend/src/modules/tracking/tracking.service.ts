import { prisma } from '../../config/prisma';
import { BehaviorEventType } from '@prisma/client';

export class TrackingService {
  /**
   * Ghi nhận một sự kiện hành vi người dùng (Tracking Event)
   */
  static async logEvent(data: {
    userId?: string;
    sessionId?: string;
    eventType: BehaviorEventType;
    productId?: string;
    source?: string;
    metadata?: any;
  }) {
    return prisma.userBehaviorLog.create({
      data: {
        userId: data.userId || null,
        sessionId: data.sessionId || null,
        eventType: data.eventType,
        productId: data.productId || null,
        source: data.source || null,
        metadata: data.metadata || null,
      },
    });
  }

  /**
   * Lấy tóm tắt lịch sử tương tác hành vi của người dùng
   */
  static async getUserActivitySummary(userId: string) {
    const logs = await prisma.userBehaviorLog.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 50,
      include: {
        user: { select: { fullName: true, email: true } },
      },
    });

    const counts = {
      VIEW_PRODUCT: 0,
      SEARCH: 0,
      ADD_TO_WISHLIST: 0,
      ADD_TO_CART: 0,
      PURCHASE: 0,
      CLICK_RECOMMENDATION: 0,
    };

    logs.forEach((log) => {
      if (counts[log.eventType as keyof typeof counts] !== undefined) {
        counts[log.eventType as keyof typeof counts]++;
      }
    });

    return {
      recentLogs: logs,
      stats: counts,
    };
  }

  /**
   * Thống kê tổng hợp số lượng sự kiện & Tỷ lệ click gợi ý (CTR) cho Admin
   */
  static async adminGetTrackingMetrics() {
    const totalEvents = await prisma.userBehaviorLog.count();
    const eventCounts = await prisma.userBehaviorLog.groupBy({
      by: ['eventType'],
      _count: { id: true },
    });

    const eventMap: Record<string, number> = {};
    eventCounts.forEach((item) => {
      eventMap[item.eventType] = item._count.id;
    });

    // Tính CTR của hệ thống gợi ý AI: (Số lượt Click gợi ý / Tổng lượt xem) * 100
    const clickRec = eventMap['CLICK_RECOMMENDATION'] || 0;
    const views = eventMap['VIEW_PRODUCT'] || 1;
    const recommendationCtr = Number(((clickRec / views) * 100).toFixed(2));

    return {
      totalEvents,
      eventsByType: eventMap,
      recommendationCtr,
    };
  }
}

