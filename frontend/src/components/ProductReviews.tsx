'use client';

import { useEffect, useState } from 'react';
import { 
  Star, 
  MessageSquare, 
  ThumbsUp, 
  ShieldCheck, 
  AlertCircle, 
  CheckCircle2, 
  Send,
  User
} from 'lucide-react';
import { useAuthStore } from '@/store/auth-store';

interface ReviewItem {
  id: string;
  rating: number;
  comment?: string;
  replyComment?: string;
  repliedAt?: string;
  repliedBy?: string;
  createdAt: string;
  user?: {
    fullName: string;
    avatarUrl?: string;
  };
}

interface ProductReviewsProps {
  productId: string;
}

export default function ProductReviews({ productId }: ProductReviewsProps) {
  const { user, token, isAuthenticated } = useAuthStore();
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [total, setTotal] = useState(0);
  const [averageRating, setAverageRating] = useState(5.0);
  const [ratingBreakdown, setRatingBreakdown] = useState<Record<number, number>>({
    5: 0, 4: 0, 3: 0, 2: 0, 1: 0,
  });
  const [loading, setLoading] = useState(true);

  // Form State
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      const res = await fetch(`http://localhost:5000/api/reviews/product/${productId}`);
      const data = await res.json();
      if (data.success && data.data) {
        setReviews(data.data.reviews || []);
        setTotal(data.data.total || 0);
        setAverageRating(data.data.averageRating || 5.0);
        if (data.data.ratingBreakdown) {
          setRatingBreakdown(data.data.ratingBreakdown);
        }
      }
    } catch (err) {
      console.error('Lỗi khi tải đánh giá sản phẩm:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (productId) fetchReviews();
  }, [productId]);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      setStatusMessage({ text: 'Vui lòng đăng nhập để gửi đánh giá cây cảnh', type: 'error' });
      return;
    }

    try {
      setSubmitting(true);
      const res = await fetch('http://localhost:5000/api/reviews', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token || localStorage.getItem('mocvien_access_token')}`,
        },
        body: JSON.stringify({
          productId,
          rating,
          comment: comment.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setStatusMessage({ text: 'Cảm ơn bạn! Đánh giá cây cảnh đã được gửi thành công.', type: 'success' });
        setComment('');
        fetchReviews();
      } else {
        setStatusMessage({ text: data.message || 'Không thể gửi đánh giá', type: 'error' });
      }
    } catch (err: any) {
      setStatusMessage({ text: err.message || 'Lỗi kết nối máy chủ', type: 'error' });
    } finally {
      setSubmitting(false);
      setTimeout(() => setStatusMessage(null), 5000);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl text-slate-800">
      {/* REVIEW RATING SUMMARY */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 bg-slate-50/70 p-6 rounded-3xl border border-slate-200/80 items-center">
        {/* SCORE */}
        <div className="md:col-span-4 text-center border-b md:border-b-0 md:border-r border-slate-200 pb-4 md:pb-0 md:pr-4">
          <div className="text-4xl sm:text-5xl font-black text-slate-900">{averageRating}</div>
          <div className="flex justify-center items-center gap-1 my-2">
            {[1, 2, 3, 4, 5].map((s) => (
              <Star
                key={s}
                className={`w-4 h-4 ${
                  s <= Math.round(averageRating)
                    ? 'text-amber-400 fill-amber-400'
                    : 'text-slate-300'
                }`}
              />
            ))}
          </div>
          <p className="text-xs text-slate-500 font-medium">{total} lượt đánh giá từ khách mua</p>
        </div>

        {/* PROGRESS BARS */}
        <div className="md:col-span-8 space-y-1.5 text-xs">
          {[5, 4, 3, 2, 1].map((star) => {
            const count = ratingBreakdown[star] || 0;
            const pct = total > 0 ? Math.round((count / total) * 100) : 0;
            return (
              <div key={star} className="flex items-center gap-3">
                <span className="w-10 font-bold text-slate-600 flex items-center gap-1 justify-end">
                  {star} <Star className="w-3 h-3 fill-amber-400 text-amber-400 inline" />
                </span>
                <div className="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-amber-400 rounded-full transition-all duration-500"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="w-12 text-right text-slate-400 font-mono text-[11px]">{count} ({pct}%)</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* SUBMISSION FORM */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
        <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-[#2D5A27]" />
          <span>Để Lại Đánh Giá Cho Cây Cảnh Này</span>
        </h4>

        {statusMessage && (
          <div className={`p-3.5 rounded-xl flex items-center gap-2 text-xs font-semibold ${
            statusMessage.type === 'success' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-rose-50 text-rose-800 border border-rose-200'
          }`}>
            {statusMessage.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
            <span>{statusMessage.text}</span>
          </div>
        )}

        <form onSubmit={handleSubmitReview} className="space-y-4 text-xs">
          {/* STAR SELECTOR */}
          <div>
            <label className="block font-bold text-slate-700 mb-1.5 uppercase tracking-wider text-[10px]">
              Chấm điểm sự hài lòng của bạn
            </label>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setRating(s)}
                  onMouseEnter={() => setHoverRating(s)}
                  onMouseLeave={() => setHoverRating(0)}
                  className="p-1 transition transform hover:scale-110 focus:outline-none"
                >
                  <Star
                    className={`w-6 h-6 ${
                      s <= (hoverRating || rating)
                        ? 'text-amber-400 fill-amber-400'
                        : 'text-slate-300'
                    }`}
                  />
                </button>
              ))}
              <span className="text-xs font-bold text-slate-700 ml-2">
                {rating === 5 && 'Tuyệt vời (5/5)'}
                {rating === 4 && 'Hài lòng (4/5)'}
                {rating === 3 && 'Bình thường (3/5)'}
                {rating === 2 && 'Chưa ưng ý (2/5)'}
                {rating === 1 && 'Kém (1/5)'}
              </span>
            </div>
          </div>

          {/* COMMENT TEXT */}
          <div>
            <label className="block font-bold text-slate-700 mb-1.5 uppercase tracking-wider text-[10px]">
              Chia sẻ cảm nhận thực tế (độ tươi của cây, đóng gói, tư vấn...)
            </label>
            <textarea
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Cây nhận được rất xanh tốt, rễ khỏe, chậu sứ trang nhã..."
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#2D5A27]"
            />
          </div>

          <div className="flex justify-between items-center pt-1">
            <span className="text-[11px] text-slate-400">
              {isAuthenticated ? `Đang gửi dưới tên: ${user?.fullName || 'Khách Mộc Viên'}` : 'Vui lòng đăng nhập trước khi gửi'}
            </span>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#2D5A27] text-white rounded-xl text-xs font-bold hover:bg-[#23461f] transition shadow"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{submitting ? 'Đang gửi...' : 'Gửi Nhận Xét'}</span>
            </button>
          </div>
        </form>
      </div>

      {/* REVIEWS LIST */}
      <div className="space-y-4">
        <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
          Tất cả nhận xét ({reviews.length})
        </h4>

        {loading ? (
          <div className="py-8 text-center text-slate-400 text-xs">Đang nạp đánh giá...</div>
        ) : reviews.length === 0 ? (
          <div className="p-8 bg-slate-50 rounded-2xl text-center text-slate-500 text-xs">
            <MessageSquare className="w-8 h-8 mx-auto text-slate-300 mb-2" />
            <p className="font-semibold">Chưa có đánh giá nào cho cây cảnh này.</p>
            <p className="text-[11px] text-slate-400 mt-0.5">Hãy là người đầu tiên trải nghiệm và chia sẻ nhé!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {reviews.map((rev) => (
              <div key={rev.id} className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="relative w-8 h-8 rounded-full overflow-hidden bg-emerald-100 flex items-center justify-center text-[#2D5A27] font-bold text-xs flex-shrink-0">
                      {rev.user?.avatarUrl ? (
                        <img src={rev.user.avatarUrl} alt={rev.user.fullName || 'Khách hàng'} className="w-full h-full object-cover" />
                      ) : (
                        <span>{rev.user?.fullName ? rev.user.fullName.charAt(0).toUpperCase() : 'K'}</span>
                      )}
                    </div>
                    <div>
                      <div className="font-bold text-slate-800 text-xs flex items-center gap-2">
                        <span>{rev.user?.fullName || 'Khách mua giấu tên'}</span>
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
                          <ShieldCheck className="w-3 h-3" /> Đã mua hàng
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {new Date(rev.createdAt).toLocaleDateString('vi-VN')}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={`w-3.5 h-3.5 ${
                          s <= rev.rating
                            ? 'text-amber-400 fill-amber-400'
                            : 'text-slate-200'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                {rev.comment && (
                  <p className="text-xs text-slate-700 leading-relaxed pl-10">
                    "{rev.comment}"
                  </p>
                )}

                {rev.replyComment && (
                  <div className="ml-10 mt-2 p-3 bg-emerald-50/80 border border-emerald-200/60 rounded-xl space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-bold text-[#2D5A27] flex items-center gap-1.5">
                        🌿 {rev.repliedBy || 'Chuyên gia Mộc Viên'} phản hồi:
                      </span>
                      {rev.repliedAt && (
                        <span className="text-slate-400 text-[10px]">
                          {new Date(rev.repliedAt).toLocaleDateString('vi-VN')}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed pl-0.5">
                      {rev.replyComment}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
