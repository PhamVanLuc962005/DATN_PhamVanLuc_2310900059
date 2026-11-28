'use client';

import { useEffect, useState } from 'react';
import { 
  Star, 
  Eye, 
  EyeOff, 
  Search, 
  CheckCircle2, 
  AlertCircle, 
  ThumbsUp, 
  MessageSquare,
  Package,
  User,
  ShoppingBag,
  Filter,
  Send,
  X,
  Edit3,
  Sparkles
} from 'lucide-react';
import { useAuthStore } from '@/store/auth-store';

interface ReviewItem {
  id: string;
  rating: number;
  comment?: string;
  isVisible: boolean;
  replyComment?: string;
  repliedAt?: string;
  repliedBy?: string;
  createdAt: string;
  product?: { id: string; name: string; sku: string };
  user?: { id: string; fullName: string; email: string };
  order?: { orderCode: string };
}

export default function AdminReviewsPage() {
  const { token, user: currentUser } = useAuthStore();
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [starFilter, setStarFilter] = useState<number | 'ALL'>('ALL');
  const [visibilityFilter, setVisibilityFilter] = useState<'ALL' | 'VISIBLE' | 'HIDDEN'>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [togglingId, setTogglingId] = useState<string | null>(null);

  // Reply Modal State
  const [replyModalOpen, setReplyModalOpen] = useState(false);
  const [replyTarget, setReplyTarget] = useState<ReviewItem | null>(null);
  const [replyText, setReplyText] = useState('');
  const [adminDisplayName, setAdminDisplayName] = useState('Chuyên gia Mộc Viên');
  const [isSubmittingReply, setIsSubmittingReply] = useState(false);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      const res = await fetch('http://localhost:5000/api/reviews/admin/all', {
        headers: {
          'Authorization': `Bearer ${token || localStorage.getItem('mocvien_access_token')}`,
        },
      });
      const data = await res.json();
      if (data.success) {
        setReviews(data.data || []);
      }
    } catch (err) {
      console.error('Lỗi khi tải danh sách đánh giá:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [token]);

  const handleToggleVisibility = async (reviewId: string) => {
    try {
      setTogglingId(reviewId);
      const res = await fetch(`http://localhost:5000/api/reviews/admin/${reviewId}/visibility`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token || localStorage.getItem('mocvien_access_token')}`,
        },
      });
      const data = await res.json();
      if (data.success) {
        setReviews(prev => prev.map(r => r.id === reviewId ? { ...r, isVisible: !r.isVisible } : r));
      }
    } catch (err) {
      console.error('Lỗi khi đổi trạng thái hiển thị đánh giá:', err);
    } finally {
      setTogglingId(null);
    }
  };

  const handleOpenReplyModal = (rev: ReviewItem) => {
    setReplyTarget(rev);
    setReplyText(rev.replyComment || '');
    setAdminDisplayName(rev.repliedBy || currentUser?.fullName || 'Chuyên gia Mộc Viên');
    setReplyModalOpen(true);
  };

  const handleCloseReplyModal = () => {
    setReplyModalOpen(false);
    setReplyTarget(null);
    setReplyText('');
  };

  const handleSubmitReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyTarget) return;
    if (!replyText.trim()) {
      alert('Vui lòng nhập nội dung phản hồi');
      return;
    }

    try {
      setIsSubmittingReply(true);
      const res = await fetch(`http://localhost:5000/api/reviews/admin/${replyTarget.id}/reply`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token || localStorage.getItem('mocvien_access_token')}`,
        },
        body: JSON.stringify({
          replyComment: replyText.trim(),
          adminName: adminDisplayName.trim() || 'Chuyên gia Mộc Viên',
        }),
      });

      const data = await res.json();
      if (data.success) {
        alert('Đã phản hồi đánh giá và gửi thông báo đến khách hàng thành công!');
        setReviews(prev => prev.map(r => r.id === replyTarget.id ? {
          ...r,
          replyComment: replyText.trim(),
          repliedAt: new Date().toISOString(),
          repliedBy: adminDisplayName.trim() || 'Chuyên gia Mộc Viên',
        } : r));
        handleCloseReplyModal();
      } else {
        alert(data.message || 'Lỗi khi gửi phản hồi');
      }
    } catch (err) {
      console.error('Lỗi phản hồi:', err);
      alert('Lỗi kết nối máy chủ');
    } finally {
      setIsSubmittingReply(false);
    }
  };

  // Metrics
  const totalReviews = reviews.length;
  const avgRating = totalReviews > 0 
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews).toFixed(1)
    : '5.0';
  const positiveReviews = reviews.filter(r => r.rating >= 4).length;
  const hiddenCount = reviews.filter(r => !r.isVisible).length;
  const repliedCount = reviews.filter(r => !!r.replyComment).length;

  // Filtered
  const filteredReviews = reviews.filter(r => {
    if (starFilter !== 'ALL' && r.rating !== starFilter) return false;
    if (visibilityFilter === 'VISIBLE' && !r.isVisible) return false;
    if (visibilityFilter === 'HIDDEN' && r.isVisible) return false;
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      const prodName = r.product?.name?.toLowerCase() || '';
      const userName = r.user?.fullName?.toLowerCase() || '';
      const comment = r.comment?.toLowerCase() || '';
      const orderCode = r.order?.orderCode?.toLowerCase() || '';
      return prodName.includes(q) || userName.includes(q) || comment.includes(q) || orderCode.includes(q);
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* METRIC CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Tổng Đánh Giá</p>
            <p className="text-2xl font-bold text-slate-800 mt-1">{totalReviews}</p>
            <p className="text-[11px] text-emerald-600 mt-0.5">Đã phản hồi: {repliedCount}/{totalReviews}</p>
          </div>
          <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center text-[#2D5A27]">
            <MessageSquare className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Điểm Trung Bình</p>
            <div className="flex items-center gap-1.5 mt-1">
              <span className="text-2xl font-bold text-amber-500">{avgRating}</span>
              <div className="flex text-amber-400">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star key={s} className="w-4 h-4 fill-amber-400" />
                ))}
              </div>
            </div>
          </div>
          <div className="w-12 h-12 bg-amber-50 rounded-xl flex items-center justify-center text-amber-500">
            <Star className="w-6 h-6 fill-amber-500" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Đánh Giá Tích Cực (&ge;4★)</p>
            <p className="text-2xl font-bold text-[#2D5A27] mt-1">{positiveReviews}</p>
          </div>
          <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center text-[#2D5A27]">
            <ThumbsUp className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Đã Ẩn (Spam/Vi phạm)</p>
            <p className="text-2xl font-bold text-rose-600 mt-1">{hiddenCount}</p>
          </div>
          <div className="w-12 h-12 bg-rose-50 rounded-xl flex items-center justify-center text-rose-600">
            <EyeOff className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* FILTER CONTROLS */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row gap-4 justify-between items-center">
        {/* STAR RATING FILTERS */}
        <div className="flex flex-wrap items-center gap-1.5 w-full md:w-auto">
          <button
            onClick={() => setStarFilter('ALL')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
              starFilter === 'ALL' ? 'bg-[#2D5A27] text-white shadow-xs' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
            }`}
          >
            Tất cả
          </button>
          {[5, 4, 3, 2, 1].map((s) => (
            <button
              key={s}
              onClick={() => setStarFilter(s)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition flex items-center gap-1 cursor-pointer ${
                starFilter === s ? 'bg-amber-500 text-white shadow-xs' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              <span>{s}</span>
              <Star className="w-3.5 h-3.5 fill-current" />
            </button>
          ))}
        </div>

        {/* SEARCH & VISIBILITY FILTER */}
        <div className="flex items-center gap-3 w-full md:w-auto">
          <select
            value={visibilityFilter}
            onChange={(e) => setVisibilityFilter(e.target.value as any)}
            className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none"
          >
            <option value="ALL">Mọi trạng thái</option>
            <option value="VISIBLE">Đang hiển thị</option>
            <option value="HIDDEN">Đang ẩn</option>
          </select>

          <div className="relative flex-1 md:w-64">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Tìm theo cây, khách, nội dung..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#2D5A27]"
            />
          </div>
        </div>
      </div>

      {/* REVIEWS TABLE */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                <th className="py-4 px-6">Cây Cảnh</th>
                <th className="py-4 px-6">Khách Hàng & Đơn Mua</th>
                <th className="py-4 px-6">Đánh Giá</th>
                <th className="py-4 px-6">Nhận Xét & Phản Hồi</th>
                <th className="py-4 px-6">Ngày Đăng</th>
                <th className="py-4 px-6 text-center">Trạng Thái</th>
                <th className="py-4 px-6 text-right">Hành Động</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    <div className="inline-block animate-spin w-6 h-6 border-2 border-emerald-600 border-t-transparent rounded-full mb-2"></div>
                    <p>Đang tải dữ liệu đánh giá...</p>
                  </td>
                </tr>
              ) : filteredReviews.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    <MessageSquare className="w-10 h-10 mx-auto text-slate-300 mb-2" />
                    <p className="text-sm font-medium">Không tìm thấy đánh giá nào</p>
                  </td>
                </tr>
              ) : (
                filteredReviews.map((rev) => (
                  <tr key={rev.id} className="hover:bg-slate-50/60 transition">
                    <td className="py-4 px-6">
                      <div className="font-bold text-slate-800">{rev.product?.name || 'Cây cảnh'}</div>
                      <div className="font-mono text-[10px] text-slate-400">{rev.product?.sku}</div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="font-semibold text-slate-800">{rev.user?.fullName || 'Khách hàng'}</div>
                      <div className="text-[11px] text-slate-400">{rev.user?.email}</div>
                      {rev.order?.orderCode && (
                        <span className="inline-block mt-0.5 text-[10px] font-mono bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">
                          #{rev.order.orderCode}
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`w-3.5 h-3.5 ${
                              star <= rev.rating
                                ? 'text-amber-400 fill-amber-400'
                                : 'text-slate-200'
                            }`}
                          />
                        ))}
                      </div>
                    </td>
                    <td className="py-4 px-6 max-w-sm space-y-2">
                      <p className="text-slate-700 italic">"{rev.comment || 'Không có bình luận chữ'}"</p>
                      
                      {/* ĐÃ PHẢN HỒI */}
                      {rev.replyComment && (
                        <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200/70 text-[11px] space-y-1">
                          <div className="flex items-center justify-between text-emerald-800 font-bold">
                            <span>🌿 {rev.repliedBy || 'Chuyên gia Mộc Viên'}:</span>
                            {rev.repliedAt && (
                              <span className="text-slate-400 font-normal text-[10px]">
                                {new Date(rev.repliedAt).toLocaleDateString('vi-VN')}
                              </span>
                            )}
                          </div>
                          <p className="text-slate-600 font-normal">{rev.replyComment}</p>
                        </div>
                      )}
                    </td>
                    <td className="py-4 px-6 text-slate-500">
                      {new Date(rev.createdAt).toLocaleDateString('vi-VN')}
                    </td>
                    <td className="py-4 px-6 text-center">
                      {rev.isVisible ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">
                          <CheckCircle2 className="w-3 h-3" /> Hiển thị
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-800">
                          <EyeOff className="w-3 h-3" /> Đã ẩn
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {/* TRẢ LỜI / SỬA PHẢN HỒI */}
                        <button
                          onClick={() => handleOpenReplyModal(rev)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl font-semibold bg-emerald-50 text-[#2D5A27] hover:bg-emerald-100 border border-emerald-200 transition cursor-pointer"
                          title="Trả lời đánh giá"
                        >
                          {rev.replyComment ? <Edit3 className="w-3.5 h-3.5" /> : <MessageSquare className="w-3.5 h-3.5" />}
                          <span>{rev.replyComment ? 'Sửa trả lời' : 'Trả lời'}</span>
                        </button>

                        {/* ẨN / HIỆN */}
                        <button
                          onClick={() => handleToggleVisibility(rev.id)}
                          disabled={togglingId === rev.id}
                          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl font-semibold transition cursor-pointer ${
                            rev.isVisible
                              ? 'bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200'
                          }`}
                          title={rev.isVisible ? 'Ẩn đánh giá' : 'Hiện đánh giá'}
                        >
                          {rev.isVisible ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL TRẢ LỜI ĐÁNH GIÁ */}
      {replyModalOpen && replyTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full border border-slate-100 shadow-2xl p-6 sm:p-7 space-y-5">
            {/* MODAL HEADER */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-xl bg-emerald-50 text-[#2D5A27] flex items-center justify-center">
                  <MessageSquare className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-extrabold text-slate-900 text-base">Phản Hồi Đánh Giá Khách Hàng</h3>
                  <p className="text-[11px] text-slate-400">Trả lời thắc mắc, tư vấn chăm sóc cây và chăm sóc khách hàng</p>
                </div>
              </div>
              <button
                onClick={handleCloseReplyModal}
                className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* REVIEW SUMMARY CONTEXT */}
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-800">{replyTarget.user?.fullName || 'Khách hàng'}</span>
                <div className="flex items-center gap-0.5 text-amber-400">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star key={s} className={`w-3 h-3 ${s <= replyTarget.rating ? 'fill-amber-400' : 'text-slate-200'}`} />
                  ))}
                </div>
              </div>
              <p className="text-slate-500 text-[11px]">Cây: <strong className="text-slate-700">{replyTarget.product?.name}</strong></p>
              {replyTarget.comment && (
                <p className="text-slate-700 italic bg-white p-2 rounded-xl border border-slate-100">
                  "{replyTarget.comment}"
                </p>
              )}
            </div>

            {/* FORM */}
            <form onSubmit={handleSubmitReply} className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Danh xưng / Tên người phản hồi
                </label>
                <input
                  type="text"
                  value={adminDisplayName}
                  onChange={(e) => setAdminDisplayName(e.target.value)}
                  placeholder="Ví dụ: Chuyên gia Mộc Viên, Quản lý vườn..."
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2D5A27]"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Nội dung phản hồi *
                </label>
                <textarea
                  rows={4}
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Cảm ơn bạn đã tin tưởng Mộc Viên! Đối với cây này, bạn lưu ý tưới nước 2 lần/tuần và đặt nơi thoáng gió nhé..."
                  className="w-full p-3.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2D5A27]"
                  required
                />
              </div>

              <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200/60 text-[11px] text-amber-800 flex items-start gap-2">
                <Sparkles className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                <span>
                  Hệ thống sẽ <strong>tự động gửi thông báo trực tiếp</strong> tới tài khoản của khách hàng để họ nhận được câu trả lời này ngay lập tức.
                </span>
              </div>

              {/* ACTIONS */}
              <div className="flex items-center justify-end space-x-3 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={handleCloseReplyModal}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition cursor-pointer"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingReply}
                  className="px-5 py-2.5 text-xs font-bold text-white bg-[#2D5A27] hover:bg-emerald-800 rounded-xl shadow-xs transition flex items-center space-x-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{isSubmittingReply ? 'Đang gửi...' : 'Gửi phản hồi'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
