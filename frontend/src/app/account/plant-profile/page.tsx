'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import RecommendedPlants from '@/components/RecommendedPlants';
import { 
  Sparkles, 
  Home, 
  Sun, 
  Droplets, 
  Leaf, 
  Compass, 
  Clock, 
  RotateCcw, 
  Trash2, 
  Edit3, 
  CheckCircle2, 
  AlertCircle, 
  ArrowRight,
  Plus,
  Save,
  DollarSign,
  Target,
  History
} from 'lucide-react';
import apiClient from '@/lib/api-client';

interface UserPreference {
  id?: string;
  targetSpace?: string;
  lightPreference?: string;
  waterFrequency?: string;
  careLevel?: string;
  primaryGoal?: string;
  budgetMin?: number;
  budgetMax?: number;
  updatedAt?: string;
}

interface HistoryItem {
  id: string;
  source: string;
  createdAt: string;
  metadata?: any;
}

export default function PlantProfilePage() {
  const [profile, setProfile] = useState<UserPreference | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusMessage, setStatusMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // Edit Modal State
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    targetSpace: 'DESK',
    lightPreference: 'PARTIAL_SHADE',
    waterFrequency: 'MEDIUM',
    careLevel: 'EASY',
    primaryGoal: 'DECORATION',
    budget: '200K_450K',
  });
  const [saving, setSaving] = useState(false);

  const fetchProfileAndHistory = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('mocvien_access_token');
      if (!token) return;

      // 1. Lấy hồ sơ gu cây hiện tại
      const profileRes: any = await apiClient.get('/survey/my-profile');
      if (profileRes.data) {
        setProfile(profileRes.data);
        setEditForm({
          targetSpace: profileRes.data.targetSpace || 'DESK',
          lightPreference: profileRes.data.lightPreference || 'PARTIAL_SHADE',
          waterFrequency: profileRes.data.waterFrequency || 'MEDIUM',
          careLevel: profileRes.data.careLevel || 'EASY',
          primaryGoal: profileRes.data.primaryGoal || 'DECORATION',
          budget: profileRes.data.budgetMax > 450000 ? 'OVER_450K' : profileRes.data.budgetMax <= 200000 ? 'UNDER_200K' : '200K_450K',
        });
      } else {
        setProfile(null);
      }

      // 2. Lấy lịch sử chọn gu
      const historyRes: any = await apiClient.get('/survey/history');
      if (historyRes.data) {
        setHistory(historyRes.data);
      }
    } catch (err) {
      console.error('Lỗi khi tải hồ sơ gu cây:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfileAndHistory();
  }, []);

  // LƯU CẬP NHẬT TRỰC TIẾP GU CÂY (SỬA)
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      let budgetMin = 0;
      let budgetMax = 1000000;
      if (editForm.budget === 'UNDER_200K') budgetMax = 200000;
      else if (editForm.budget === '200K_450K') { budgetMin = 200000; budgetMax = 450000; }
      else if (editForm.budget === 'OVER_450K') { budgetMin = 450000; budgetMax = 5000000; }

      const res: any = await apiClient.put('/survey/my-profile', {
        ...editForm,
        budgetMin,
        budgetMax,
      });

      if (res.success) {
        setStatusMessage({ text: 'Cập nhật tiêu chí Gu Cây thành công! AI đã tính toán lại gợi ý.', type: 'success' });
        setIsEditing(false);
        await fetchProfileAndHistory();
      }
    } catch (err: any) {
      setStatusMessage({ text: 'Lỗi khi cập nhật tiêu chí gu cây', type: 'error' });
    } finally {
      setSaving(false);
      setTimeout(() => setStatusMessage(null), 4000);
    }
  };

  // XÓA HỒ SƠ GU CÂY (RESET)
  const handleDeleteProfile = async () => {
    if (!confirm('Bạn có chắc muốn xóa hồ sơ Gu Cây hiện tại? Hệ thống sẽ quay về tiêu chí gợi ý mặc định.')) return;
    try {
      const res: any = await apiClient.delete('/survey/my-profile');
      if (res.success) {
        setStatusMessage({ text: 'Đã xóa hồ sơ Gu Cây thành công', type: 'success' });
        await fetchProfileAndHistory();
      }
    } catch (err) {
      alert('Lỗi khi xóa hồ sơ gu cây');
    }
  };

  // KHÔI PHỤC GU CÂY TỪ LỊCH SỬ
  const handleRestore = async (historyId: string) => {
    try {
      const res: any = await apiClient.post(`/survey/restore/${historyId}`, {});
      if (res.success) {
        setStatusMessage({ text: 'Đã khôi phục Gu Cây từ lịch sử thành công!', type: 'success' });
        await fetchProfileAndHistory();
      }
    } catch (err) {
      alert('Không thể khôi phục từ lịch sử này');
    }
  };

  // HÀM CHUYỂN ĐỔI NHÃN TIẾNG VIỆT
  const getSpaceLabel = (s?: string) => {
    switch (s) {
      case 'DESK': return 'Bàn làm việc / Bàn học';
      case 'LIVING_ROOM': return 'Phòng khách / Góc sofa';
      case 'BALCONY': return 'Ban công / Bệ cửa sổ';
      case 'BEDROOM': return 'Phòng ngủ (Ban đêm)';
      default: return 'Chưa thiết lập';
    }
  };

  const getLightLabel = (l?: string) => {
    switch (l) {
      case 'LOW_LIGHT': return 'Bóng râm / Đèn huỳnh quang';
      case 'PARTIAL_SHADE': return 'Bóng râm bán phần / Nắng nhẹ';
      case 'BRIGHT_INDIRECT': return 'Ánh sáng tán xạ mạnh (cạnh kính)';
      case 'DIRECT_SUN': return 'Nắng gắt trực tiếp (>4h)';
      default: return 'Chưa thiết lập';
    }
  };

  const getWaterLabel = (w?: string) => {
    switch (w) {
      case 'LOW': return 'Ít tưới (1 - 2 tuần/lần)';
      case 'MEDIUM': return 'Vừa phải (2 - 3 ngày/lần)';
      case 'HIGH': return 'Thường xuyên (Mỗi ngày)';
      default: return 'Chưa thiết lập';
    }
  };

  const getCareLabel = (c?: string) => {
    switch (c) {
      case 'EASY': return 'Dễ trồng cho người mới bắt đầu';
      case 'MODERATE': return 'Cần kinh nghiệm cơ bản, biết cắt tỉa';
      case 'EXPERT': return 'Chuyên nghiệp, thích thử thách chăm sóc';
      default: return 'Cơ bản';
    }
  };

  const getGoalLabel = (g?: string) => {
    switch (g) {
      case 'AIR_PURIFYING': return 'Thanh lọc khí độc, nhả oxy (NASA)';
      case 'PHONG_THUY': return 'Phong thủy chiêu tài, kích vượng khí';
      case 'DECORATION': return 'Trang trí góc xanh, thư giãn mắt';
      case 'GIFT': return 'Quà biếu tặng tân gia / khai trương';
      default: return 'Trang trí không gian sống';
    }
  };

  return (
    <div className="min-h-screen bg-[#FBFDFB] flex flex-col justify-between">
      <Header />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 w-full space-y-8">
        {/* TOP HEADER */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200/80 pb-6">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100/80 text-[#2D5A27] text-xs font-bold uppercase tracking-wider mb-2">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600 animate-pulse" />
              <span>Cá Nhân Hóa Trí Tuệ Nhân Tạo AI</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Hồ Sơ Gu Cây Cảnh & Lịch Sử AI
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Hệ thống mã hóa 17 chiều sinh thái giúp gợi ý cây cảnh chuẩn xác với vị trí và thói quen chăm sóc của bạn
            </p>
          </div>

          <div className="flex items-center gap-2.5 self-start md:self-auto">
            <Link
              href="/survey"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-[#2D5A27] text-white text-xs font-bold hover:bg-[#23461f] transition shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>Làm Khảo Sát AI Mới</span>
            </Link>

            <Link
              href="/account/profile"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold transition"
            >
              <span>Về Trang Tài Khoản</span>
            </Link>
          </div>
        </div>

        {/* NOTIFICATION MESSAGE */}
        {statusMessage && (
          <div className={`p-4 rounded-2xl flex items-center gap-2.5 text-xs font-semibold shadow-xs ${
            statusMessage.type === 'success' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-rose-50 text-rose-800 border border-rose-200'
          }`}>
            {statusMessage.type === 'success' ? <CheckCircle2 className="w-4 h-4 flex-shrink-0" /> : <AlertCircle className="w-4 h-4 flex-shrink-0" />}
            <span>{statusMessage.text}</span>
          </div>
        )}

        {/* SECTION 1: ACTIVE GU CÂY PROFILE */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-emerald-100 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-5">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100/80 text-[#2D5A27] flex items-center justify-center font-bold text-xl">
                🪴
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-bold text-slate-900">
                  Hồ Sơ Gu Cây Cảnh Đang Kích Hoạt
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  {profile?.updatedAt ? `Cập nhật lần cuối: ${new Date(profile.updatedAt).toLocaleDateString('vi-VN')} lúc ${new Date(profile.updatedAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}` : 'Chưa có dữ liệu'}
                </p>
              </div>
            </div>

            {profile && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsEditing(!isEditing)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-[#2D5A27] font-bold text-xs transition"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>{isEditing ? 'Đóng chỉnh sửa' : 'Chỉnh sửa tiêu chí'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleDeleteProfile}
                  className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition"
                  title="Xóa hồ sơ gu cây (Reset)"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {!profile ? (
            <div className="py-12 text-center space-y-4">
              <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto text-2xl">
                🧭
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-base">Bạn chưa thiết lập Gu Cây Cảnh</h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto mt-1 leading-relaxed">
                  Chỉ cần 1 phút trả lời 6 câu hỏi ngắn, AI Mộc Viên sẽ phân tích hướng nắng, thời gian rảnh và không gian phòng để luôn gợi ý chậu cây hoàn hảo nhất cho bạn.
                </p>
              </div>
              <Link
                href="/survey"
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#2D5A27] text-white font-bold text-xs rounded-xl shadow-md hover:bg-[#23461f] transition"
              >
                <span>Bắt đầu khảo sát Gu Cây ngay</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : isEditing ? (
            /* FORM SỬA TRỰC TIẾP CÁC TIÊU CHÍ */
            <form onSubmit={handleSaveProfile} className="space-y-5 text-xs bg-emerald-50/40 p-6 rounded-2xl border border-emerald-100">
              <div className="font-bold text-slate-900 text-sm flex items-center gap-2 text-[#2D5A27]">
                <Edit3 className="w-4 h-4" />
                <span>Chỉnh Sửa Nhanh Các Tiêu Chí Gu Cây</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {/* 1. KHÔNG GIAN */}
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Vị trí đặt cây</label>
                  <select
                    value={editForm.targetSpace}
                    onChange={(e) => setEditForm({ ...editForm, targetSpace: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white font-semibold text-xs focus:ring-2 focus:ring-[#2D5A27]"
                  >
                    <option value="DESK">Bàn làm việc / Bàn học</option>
                    <option value="LIVING_ROOM">Phòng khách / Góc sofa</option>
                    <option value="BALCONY">Ban công / Bệ cửa sổ</option>
                    <option value="BEDROOM">Phòng ngủ (Ban đêm)</option>
                  </select>
                </div>

                {/* 2. ÁNH SÁNG */}
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Điều kiện ánh sáng</label>
                  <select
                    value={editForm.lightPreference}
                    onChange={(e) => setEditForm({ ...editForm, lightPreference: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white font-semibold text-xs focus:ring-2 focus:ring-[#2D5A27]"
                  >
                    <option value="LOW_LIGHT">Bóng râm / Đèn huỳnh quang</option>
                    <option value="PARTIAL_SHADE">Bóng râm bán phần / Nắng nhẹ</option>
                    <option value="BRIGHT_INDIRECT">Sáng tự nhiên gián tiếp (cạnh kính)</option>
                    <option value="DIRECT_SUN">Nắng gắt trực tiếp (trên 4h)</option>
                  </select>
                </div>

                {/* 3. TƯỚI NƯỚC */}
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Nhu cầu tưới nước</label>
                  <select
                    value={editForm.waterFrequency}
                    onChange={(e) => setEditForm({ ...editForm, waterFrequency: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white font-semibold text-xs focus:ring-2 focus:ring-[#2D5A27]"
                  >
                    <option value="LOW">Ít tưới (1 - 2 tuần/lần)</option>
                    <option value="MEDIUM">Vừa phải (2 - 3 ngày/lần)</option>
                    <option value="HIGH">Thường xuyên (Mỗi ngày)</option>
                  </select>
                </div>

                {/* 4. ĐỘ KHÓ CHĂM SÓC */}
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Mức độ kinh nghiệm</label>
                  <select
                    value={editForm.careLevel}
                    onChange={(e) => setEditForm({ ...editForm, careLevel: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white font-semibold text-xs focus:ring-2 focus:ring-[#2D5A27]"
                  >
                    <option value="EASY">Dễ trồng cho người mới</option>
                    <option value="MODERATE">Đã có kinh nghiệm cơ bản</option>
                    <option value="EXPERT">Chuyên nghiệp, thích chăm sóc kỹ</option>
                  </select>
                </div>

                {/* 5. MỤC TIÊU */}
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Mục tiêu chính</label>
                  <select
                    value={editForm.primaryGoal}
                    onChange={(e) => setEditForm({ ...editForm, primaryGoal: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white font-semibold text-xs focus:ring-2 focus:ring-[#2D5A27]"
                  >
                    <option value="AIR_PURIFYING">Thanh lọc khí độc, nhả oxy (NASA)</option>
                    <option value="PHONG_THUY">Phong thủy tài lộc may mắn</option>
                    <option value="DECORATION">Trang trí không gian xanh thư giãn</option>
                    <option value="GIFT">Quà biếu tặng tân gia / khai trương</option>
                  </select>
                </div>

                {/* 6. NGÂN SÁCH */}
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Khoảng ngân sách</label>
                  <select
                    value={editForm.budget}
                    onChange={(e) => setEditForm({ ...editForm, budget: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white font-semibold text-xs focus:ring-2 focus:ring-[#2D5A27]"
                  >
                    <option value="UNDER_200K">Tiết kiệm (Dưới 200.000₫)</option>
                    <option value="200K_450K">Phổ biến (200.000₫ - 450.000₫)</option>
                    <option value="OVER_450K">Cao cấp (Trên 450.000₫)</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl font-bold hover:bg-white transition"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 px-5 py-2 bg-[#2D5A27] text-white rounded-xl font-bold hover:bg-[#23461f] transition shadow"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{saving ? 'Đang lưu...' : 'Lưu & Cập Nhật Gợi Ý AI'}</span>
                </button>
              </div>
            </form>
          ) : (
            /* HIỂN THỊ CÁC THẺ TIÊU CHÍ */
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* KHÔNG GIAN */}
              <div className="p-4 rounded-2xl bg-emerald-50/50 border border-emerald-100 flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-white text-emerald-700 shadow-xs">
                  <Home className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-[10px] uppercase font-bold text-slate-400">Không Gian Đặt Cây</div>
                  <div className="text-xs font-bold text-slate-800 mt-0.5">{getSpaceLabel(profile.targetSpace)}</div>
                </div>
              </div>

              {/* ÁNH SÁNG */}
              <div className="p-4 rounded-2xl bg-amber-50/50 border border-amber-100 flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-white text-amber-600 shadow-xs">
                  <Sun className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-[10px] uppercase font-bold text-slate-400">Ánh Sáng Tự Nhiên</div>
                  <div className="text-xs font-bold text-slate-800 mt-0.5">{getLightLabel(profile.lightPreference)}</div>
                </div>
              </div>

              {/* TƯỚI NƯỚC */}
              <div className="p-4 rounded-2xl bg-blue-50/50 border border-blue-100 flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-white text-blue-600 shadow-xs">
                  <Droplets className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-[10px] uppercase font-bold text-slate-400">Nhu Cầu Nước Tưới</div>
                  <div className="text-xs font-bold text-slate-800 mt-0.5">{getWaterLabel(profile.waterFrequency)}</div>
                </div>
              </div>

              {/* MỨC ĐỘ CHĂM SÓC */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-white text-slate-700 shadow-xs">
                  <Leaf className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-[10px] uppercase font-bold text-slate-400">Kinh Nghiệm Chăm Sóc</div>
                  <div className="text-xs font-bold text-slate-800 mt-0.5">{getCareLabel(profile.careLevel)}</div>
                </div>
              </div>

              {/* MỤC TIÊU */}
              <div className="p-4 rounded-2xl bg-purple-50/50 border border-purple-100 flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-white text-purple-600 shadow-xs">
                  <Target className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-[10px] uppercase font-bold text-slate-400">Mục Tiêu Ưu Tiên</div>
                  <div className="text-xs font-bold text-slate-800 mt-0.5">{getGoalLabel(profile.primaryGoal)}</div>
                </div>
              </div>

              {/* NGÂN SÁCH */}
              <div className="p-4 rounded-2xl bg-emerald-50/50 border border-emerald-100 flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-white text-emerald-600 shadow-xs">
                  <DollarSign className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-[10px] uppercase font-bold text-slate-400">Ngân Sách Dự Kiến</div>
                  <div className="text-xs font-bold text-slate-800 mt-0.5">
                    {profile.budgetMax ? `Tối đa ${Number(profile.budgetMax).toLocaleString('vi-VN')}₫` : 'Linh hoạt'}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* SECTION 2: LỊCH SỬ CHỌN GU & KHÔI PHỤC (HISTORY) */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2.5">
              <History className="w-5 h-5 text-[#2D5A27]" />
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                Lịch Sử Các Lần Chọn Gu Cây
              </h2>
            </div>
            <span className="text-xs text-slate-400 font-medium">
              Lưu giữ {history.length} mốc khảo sát gần nhất
            </span>
          </div>

          {history.length === 0 ? (
            <div className="py-6 text-center text-slate-400 text-xs">
              Chưa có lịch sử thay đổi gu cây. Sau khi bạn làm khảo sát hoặc chỉnh sửa, các mốc thời gian sẽ hiển thị tại đây.
            </div>
          ) : (
            <div className="space-y-3">
              {history.map((item) => {
                const meta = item.metadata || {};
                const p = meta.profile || meta.answers || {};
                return (
                  <div
                    key={item.id}
                    className="p-4 rounded-2xl border border-slate-200/80 bg-slate-50/60 hover:bg-white hover:border-emerald-200 hover:shadow-xs transition flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900">
                          {meta.title || (item.source === 'ONBOARDING_SURVEY' ? 'Khảo sát sở thích 6 câu hỏi' : 'Cập nhật tiêu chí Gu Cây')}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {new Date(item.createdAt).toLocaleDateString('vi-VN')} lúc {new Date(item.createdAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-1.5 pt-0.5 text-[11px] text-slate-600">
                        {p.targetSpace && (
                          <span className="px-2 py-0.5 bg-white rounded-md border border-slate-200">
                            📍 {getSpaceLabel(p.targetSpace)}
                          </span>
                        )}
                        {p.lightPreference && (
                          <span className="px-2 py-0.5 bg-white rounded-md border border-slate-200">
                            ☀️ {getLightLabel(p.lightPreference)}
                          </span>
                        )}
                        {p.waterFrequency && (
                          <span className="px-2 py-0.5 bg-white rounded-md border border-slate-200">
                            💧 {getWaterLabel(p.waterFrequency)}
                          </span>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRestore(item.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 hover:border-emerald-300 text-[#2D5A27] font-bold text-xs transition shadow-2xs self-start sm:self-auto"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Khôi phục gu này</span>
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* SECTION 3: CÂY CẢNH GỢI Ý TƯƠNG THÍCH THEO GU HIỆN TẠI */}
        <div className="space-y-3">
          <RecommendedPlants
            autoFetchUserFeed={true}
            title="Cây Cảnh Tương Thích Nhất Với Gu Của Bạn"
            subtitle="Mô hình AI Scikit-Learn Cosine Similarity cập nhật theo thời gian thực dựa trên các tiêu chí bạn đã chọn ở trên"
            source="GREEN_PROFILE_FEED"
          />
        </div>
      </main>

      <Footer />
    </div>
  );
}
