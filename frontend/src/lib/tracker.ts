/**
 * CLIENT-SIDE BEHAVIOR TRACKER ENGINE (MỘC VIÊN)
 * Tự động ghi nhận luồng sự kiện hành vi người dùng (view, search, cart, click recommendation)
 * phục vụ huấn luyện mô hình gợi ý AI Scikit-learn (Cosine Similarity).
 */

const getSessionId = (): string => {
  if (typeof window === 'undefined') return '';
  let sid = localStorage.getItem('mocvien_session_id');
  if (!sid) {
    sid = 'sid_' + Math.random().toString(36).substring(2, 11) + '_' + Date.now();
    localStorage.setItem('mocvien_session_id', sid);
  }
  return sid;
};

export const tracker = {
  async logEvent(
    eventType: 
      | 'VIEW_PRODUCT'
      | 'SEARCH'
      | 'FILTER_APPLIED'
      | 'ADD_TO_WISHLIST'
      | 'REMOVE_FROM_WISHLIST'
      | 'ADD_TO_CART'
      | 'PURCHASE'
      | 'CLICK_RECOMMENDATION',
    data: {
      productId?: string;
      source?: string;
      metadata?: any;
    } = {}
  ) {
    if (typeof window === 'undefined') return;

    try {
      const token = localStorage.getItem('mocvien_access_token');
      const sessionId = getSessionId();

      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      // Gửi ngầm không gây nghẽn UI
      fetch('http://localhost:5000/api/tracking/event', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          sessionId,
          eventType,
          productId: data.productId,
          source: data.source,
          metadata: data.metadata,
        }),
      }).catch((e) => {
        // Im lặng để không ảnh hưởng trải nghiệm khách hàng
      });
    } catch (err) {
      // Ignore
    }
  },

  trackViewProduct(productId: string, productName?: string) {
    this.logEvent('VIEW_PRODUCT', {
      productId,
      metadata: { productName, timestamp: Date.now() },
    });
  },

  trackSearch(query: string, filters?: any) {
    this.logEvent('SEARCH', {
      metadata: { query, filters },
    });
  },

  trackAddToCart(productId: string, quantity = 1) {
    this.logEvent('ADD_TO_CART', {
      productId,
      metadata: { quantity },
    });
  },

  trackAddToWishlist(productId: string) {
    this.logEvent('ADD_TO_WISHLIST', {
      productId,
    });
  },

  trackClickRecommendation(productId: string, score?: number, source = 'HOME_AI_FEED') {
    this.logEvent('CLICK_RECOMMENDATION', {
      productId,
      source,
      metadata: { score, clickedAt: Date.now() },
    });
  },
};
