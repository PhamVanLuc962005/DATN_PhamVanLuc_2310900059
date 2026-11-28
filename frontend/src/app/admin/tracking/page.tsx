'use client';

import { useEffect, useState } from 'react';
import { 
  Sparkles, 
  TrendingUp, 
  MousePointerClick, 
  Eye, 
  ShoppingCart, 
  Heart, 
  Search, 
  CheckCircle2, 
  Activity, 
  Cpu, 
  Layers, 
  Zap, 
  BarChart3 
} from 'lucide-react';
import { useAuthStore } from '@/store/auth-store';

interface TrackingMetrics {
  totalEvents: number;
  eventsByType: Record<string, number>;
  recommendationCtr: number;
}

export default function AdminTrackingPage() {
  const { token } = useAuthStore();
  const [metrics, setMetrics] = useState<TrackingMetrics>({
    totalEvents: 0,
    eventsByType: {},
    recommendationCtr: 0,
  });
  const [loading, setLoading] = useState(true);

  const fetchMetrics = async () => {
    try {
      setLoading(true);
      const res = await fetch('http://localhost:5000/api/tracking/admin/metrics', {
        headers: {
          'Authorization': `Bearer ${token || localStorage.getItem('mocvien_access_token')}`,
        },
      });
      const data = await res.json();
      if (data.success && data.data) {
        setMetrics(data.data);
      }
    } catch (err) {
      console.error('Lỗi khi tải báo cáo tracking:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMetrics();
  }, [token]);

  const viewCount = metrics.eventsByType['VIEW_PRODUCT'] || 0;
  const clickRecCount = metrics.eventsByType['CLICK_RECOMMENDATION'] || 0;
  const cartCount = metrics.eventsByType['ADD_TO_CART'] || 0;
  const searchCount = metrics.eventsByType['SEARCH'] || 0;
  const wishlistCount = metrics.eventsByType['ADD_TO_WISHLIST'] || 0;
  const purchaseCount = metrics.eventsByType['PURCHASE'] || 0;

  return (
    <div className="space-y-8">
      {/* HEADER BANNER */}
      <div className="bg-gradient-to-r from-[#2D5A27] to-emerald-800 rounded-3xl p-6 sm:p-8 text-white shadow-lg relative overflow-hidden">
        <div className="relative z-10 max-w-3xl space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-emerald-200 text-xs font-bold backdrop-blur-md">
            <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
            <span>Phân Tích Đề Tài Tốt Nghiệp: AI Recommendation Engine</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Hiệu Quả Gợi Ý Cá Nhân Hóa & Tương Tác Hành Vi
          </h2>
          <p className="text-emerald-100 text-xs sm:text-sm leading-relaxed">
            Hệ thống tự động ghi nhận mọi sự kiện tương tác của người dùng theo thời gian thực (User Behavior Logs), làm đầu vào để cập nhật trọng số hồ sơ người dùng và đo lường tỷ lệ Click-Through-Rate (CTR) của khối gợi ý AI.
          </p>
        </div>
      </div>

      {/* METRIC CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Tổng Sự Kiện Log</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">{loading ? '...' : metrics.totalEvents}</p>
          </div>
          <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center text-[#2D5A27]">
            <Activity className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">CTR Gợi Ý AI</p>
            <p className="text-2xl font-bold text-emerald-600 mt-1">{loading ? '...' : `${metrics.recommendationCtr}%`}</p>
          </div>
          <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600">
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Click Khối Gợi Ý</p>
            <p className="text-2xl font-bold text-indigo-600 mt-1">{loading ? '...' : clickRecCount}</p>
          </div>
          <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600">
            <MousePointerClick className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Lượt Xem Cây Cảnh</p>
            <p className="text-2xl font-bold text-amber-600 mt-1">{loading ? '...' : viewCount}</p>
          </div>
          <div className="w-12 h-12 bg-amber-50 rounded-xl flex items-center justify-center text-amber-600">
            <Eye className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* EVENT BREAKDOWN TABLE & AI ARCHITECTURE */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* EVENT DISTRIBUTION TABLE */}
        <div className="lg:col-span-7 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[#2D5A27]" />
              <span>Phân Bổ Sự Kiện Hành Vi (Event Breakdown)</span>
            </h3>
            <span className="text-xs text-slate-400">Trực tiếp từ CSDL PostgreSQL</span>
          </div>

          <div className="space-y-3 text-xs">
            {[
              { label: 'Xem chi tiết cây cảnh (VIEW_PRODUCT)', count: viewCount, icon: Eye, color: 'bg-amber-500' },
              { label: 'Bấm vào đề xuất AI (CLICK_RECOMMENDATION)', count: clickRecCount, icon: MousePointerClick, color: 'bg-emerald-600' },
              { label: 'Tìm kiếm từ khóa (SEARCH)', count: searchCount, icon: Search, color: 'bg-blue-500' },
              { label: 'Thêm vào giỏ hàng (ADD_TO_CART)', count: cartCount, icon: ShoppingCart, color: 'bg-indigo-600' },
              { label: 'Thêm vào yêu thích (ADD_TO_WISHLIST)', count: wishlistCount, icon: Heart, color: 'bg-rose-500' },
              { label: 'Đặt hàng thành công (PURCHASE)', count: purchaseCount, icon: CheckCircle2, color: 'bg-purple-600' },
            ].map((ev, idx) => {
              const pct = metrics.totalEvents > 0 ? Math.round((ev.count / metrics.totalEvents) * 100) : 0;
              const Icon = ev.icon;
              return (
                <div key={idx} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-700 flex items-center gap-2">
                      <Icon className="w-4 h-4 text-slate-500" />
                      <span>{ev.label}</span>
                    </span>
                    <span className="font-mono font-bold text-slate-900">{ev.count} ({pct}%)</span>
                  </div>
                  <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${ev.color} rounded-full transition-all duration-500`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* AI ENGINE ARCHITECTURE DETAIL */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2 border-b border-slate-100 pb-3">
              <Cpu className="w-4 h-4 text-[#2D5A27]" />
              <span>Không Gian Vector Đặc Trưng (17 Chiều)</span>
            </h3>

            <div className="space-y-3 text-xs text-slate-600 leading-relaxed">
              <p>Mỗi cây cảnh và hồ sơ người dùng được chuẩn hóa thành 1 vector số học 17 chiều:</p>
              <ul className="space-y-2 pl-2">
                <li className="flex items-start gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-600 mt-1.5 flex-shrink-0"></span>
                  <span><b>Ánh sáng (4 chiều - One-Hot):</b> LOW_LIGHT, PARTIAL_SHADE, BRIGHT_INDIRECT, DIRECT_SUN</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-2 h-2 rounded-full bg-blue-600 mt-1.5 flex-shrink-0"></span>
                  <span><b>Nhu cầu nước (3 chiều - One-Hot):</b> LOW, MEDIUM, HIGH</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-2 h-2 rounded-full bg-purple-600 mt-1.5 flex-shrink-0"></span>
                  <span><b>Không gian đặt (5 chiều - One-Hot):</b> DESK, LIVING_ROOM, BALCONY, BEDROOM, OUTDOOR</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-2 h-2 rounded-full bg-amber-600 mt-1.5 flex-shrink-0"></span>
                  <span><b>Độ khó chăm sóc (3 chiều - One-Hot):</b> EASY, MODERATE, EXPERT</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-2 h-2 rounded-full bg-rose-600 mt-1.5 flex-shrink-0"></span>
                  <span><b>Đặc tính bổ trợ (2 chiều nhị phân):</b> Lọc không khí NASA, Thân thiện thú cưng</span>
                </li>
              </ul>
            </div>

            <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100 text-xs space-y-1">
              <div className="font-bold text-[#2D5A27]">Công Thức Tính Toán Cosine Similarity:</div>
              <div className="font-mono text-emerald-900 bg-white p-2 rounded-lg border border-emerald-200 text-center font-bold">
                cos(&theta;) = (u &bull; v) / (||u|| &times; ||v||)
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

