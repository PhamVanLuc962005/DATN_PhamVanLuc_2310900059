'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { 
  ArrowLeft, 
  Calendar, 
  Eye, 
  Clock, 
  Share2, 
  Bookmark, 
  Sparkles, 
  Leaf, 
  Droplets, 
  Sun,
  ShieldCheck
} from 'lucide-react';

interface PostDetail {
  id: string;
  title: string;
  slug: string;
  excerpt?: string;
  content: string;
  thumbnailUrl?: string;
  category: 'CARE_GUIDE' | 'DECOR_IDEA' | 'PLANT_HEALTH';
  viewsCount: number;
  createdAt: string;
}

export default function BlogPostDetailPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params?.slug as string;

  const [post, setPost] = useState<PostDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;

    const fetchPost = async () => {
      try {
        setLoading(true);
        const res = await fetch(`http://localhost:5000/api/cms/posts/${slug}`);
        const data = await res.json();
        if (data.success && data.data) {
          setPost(data.data);
        } else {
          // Fallback mock article if not found in db
          setPost({
            id: 'mock-1',
            title: 'Top 5 sai lầm phổ biến khi chăm sóc Cây Kim Tiền và cách khắc phục',
            slug,
            excerpt: 'Cây Kim Tiền là loại cây tài lộc dễ sống, nhưng nếu tưới quá nhiều nước hoặc để nơi nắng gắt, rễ cây sẽ nhanh chóng bị thối nhũn.',
            thumbnailUrl: 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=1200',
            category: 'CARE_GUIDE',
            viewsCount: 1450,
            createdAt: new Date().toISOString(),
            content: `
Cây Kim Tiền (Zamioculcas zamiifolia) là một trong những loài cây phong thủy phổ biến nhất tại các gia đình và văn phòng làm việc. Cây mang ý nghĩa tài lộc, thịnh vượng và có sức sống bền bỉ. Tuy nhiên, nhiều người trồng cây vẫn gặp phải tình trạng vàng lá, thối gốc sau một thời gian nuôi dưỡng. Dưới đây là 5 sai lầm phổ biến nhất và giải pháp từ chuyên gia Mộc Viên.

### 1. Tưới nước quá nhiều dẫn đến thối rễ củ
Kim Tiền là dòng cây mọng nước, thân và bộ rễ củ ngậm nước rất tốt. Thói quen tưới cây mỗi ngày chính là "kẻ thù số 1" khiến rễ bị ngập úng, vi khuẩn xâm nhập làm thối củ.
- **Giải pháp:** Chỉ tưới khi bề mặt đất khô hoàn toàn khoảng 2-3 đốt ngón tay (thường 7-10 ngày/lần đối với cây để phòng máy lạnh).

### 2. Đặt cây trực tiếp dưới ánh nắng gay gắt
Kim Tiền ưa thích ánh sáng tán xạ hoặc bóng râm bán phần. Khi đặt cây ngoài trời dưới ánh nắng trưa gắt, lá cây sẽ bị cháy xém, chuyển sang màu nâu khô ráp.
- **Giải pháp:** Đặt cây cạnh cửa sổ có rèm che, hoặc phòng có đèn huỳnh quang chiếu sáng từ 6-8 tiếng mỗi ngày.

### 3. Đất trồng thoát nước kém
Sử dụng đất thịt quá nặng, không có độ tơi xốp sẽ khiến nước đọng lại lâu ngày sau mỗi lần tưới.
- **Giải pháp:** Phối trộn đất trồng với đá Perlite, xơ dừa, trấu hun và phân trùn quế để tạo độ thoát nước và thông thoáng rễ tối ưu.

### 4. Bỏ quên việc lau bụi trên phiến lá
Lá cây đóng vai trò quang hợp và hấp thụ các chất độc hại trong không khí. Khi lá bám bụi dày đặc, quá trình quang hợp bị cản trở khiến cây suy yếu dần.
- **Giải pháp:** Dùng khăn bông mềm ẩm lau nhẹ bề mặt lá mỗi 2 tuần một lần để lá luôn bóng bẩy và xanh mướt.

### 5. Thay chậu quá lớn so với bầu rễ
Nhiều người nghĩ chậu càng to cây càng mau lớn. Thực tế chậu quá lớn chứa nhiều đất ẩm dư thừa, rễ cây chưa phát triển kịp sẽ dễ bị ngộp.
- **Giải pháp:** Chọn chậu có đường kính lớn hơn bầu rễ cũ từ 3 - 5 cm và có lỗ thoát nước thông suốt.
            `,
          });
        }
      } catch (err) {
        console.error('Lỗi khi tải chi tiết bài viết:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchPost();
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FBFDFB] flex flex-col justify-between">
        <Header />
        <div className="py-32 text-center text-slate-400">
          <div className="inline-block animate-spin w-8 h-8 border-3 border-emerald-600 border-t-transparent rounded-full mb-3"></div>
          <p className="text-sm">Đang mở cẩm nang chăm sóc...</p>
        </div>
        <Footer />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen bg-[#FBFDFB] flex flex-col justify-between">
        <Header />
        <div className="max-w-2xl mx-auto px-4 py-24 text-center">
          <h1 className="text-2xl font-bold text-slate-800">Bài viết không tồn tại</h1>
          <p className="mt-2 text-slate-500 text-sm">Có thể bài viết đã bị gỡ hoặc đường dẫn không chính xác.</p>
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 mt-6 px-6 py-2.5 bg-[#2D5A27] text-white rounded-xl text-sm font-semibold hover:bg-[#23461f]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Quay lại trang cẩm nang</span>
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FBFDFB] flex flex-col justify-between">
      <Header />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 w-full">
        {/* BREADCRUMB */}
        <div className="flex items-center gap-2 text-xs text-slate-500 mb-6">
          <Link href="/" className="hover:text-[#2D5A27]">Trang chủ</Link>
          <span>/</span>
          <Link href="/blog" className="hover:text-[#2D5A27]">Cẩm nang</Link>
          <span>/</span>
          <span className="text-slate-800 font-semibold truncate max-w-md">{post.title}</span>
        </div>

        {/* ARTICLE HEADER */}
        <div className="max-w-3xl mb-8">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-[#2D5A27] text-xs font-bold border border-emerald-200 mb-4">
            <Leaf className="w-3.5 h-3.5" />
            <span>{post.category === 'CARE_GUIDE' ? 'Cẩm nang chăm sóc' : post.category === 'DECOR_IDEA' ? 'Không gian xanh' : 'Trị sâu bệnh'}</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
            {post.title}
          </h1>

          <div className="flex flex-wrap items-center gap-6 mt-4 text-xs text-slate-500 pb-6 border-b border-slate-200">
            <span className="flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-slate-400" />
              {new Date(post.createdAt).toLocaleDateString('vi-VN', {
                day: '2-digit',
                month: 'long',
                year: 'numeric',
              })}
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-slate-400" />
              5 phút đọc
            </span>
            <span className="flex items-center gap-1.5">
              <Eye className="w-4 h-4 text-slate-400" />
              {post.viewsCount || 0} lượt đọc
            </span>
          </div>
        </div>

        {/* MAIN LAYOUT WITH SIDEBAR */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* ARTICLE BODY */}
          <article className="lg:col-span-8 bg-white p-6 sm:p-10 rounded-3xl border border-slate-200 shadow-xs space-y-6">
            {/* THUMBNAIL */}
            {post.thumbnailUrl && (
              <div className="relative h-72 sm:h-96 w-full rounded-2xl overflow-hidden mb-6 bg-slate-100">
                <img
                  src={post.thumbnailUrl}
                  alt={post.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            {/* EXCERPT CALLOUT */}
            {post.excerpt && (
              <div className="p-4 bg-emerald-50/70 rounded-2xl border-l-4 border-[#2D5A27] text-slate-700 text-sm italic font-medium leading-relaxed">
                "{post.excerpt}"
              </div>
            )}

            {/* CONTENT TYPOGRAPHY */}
            <div className="prose prose-slate max-w-none text-slate-700 text-sm sm:text-base leading-relaxed space-y-4">
              {post.content.split('\n\n').map((paragraph, idx) => {
                const trimmed = paragraph.trim();
                if (!trimmed) return null;

                if (trimmed.startsWith('### ')) {
                  return (
                    <h3 key={idx} className="text-lg sm:text-xl font-bold text-slate-900 mt-6 pt-2 border-b border-slate-100 pb-2">
                      {trimmed.replace('### ', '')}
                    </h3>
                  );
                }

                if (trimmed.startsWith('- ')) {
                  const items = trimmed.split('\n- ');
                  return (
                    <ul key={idx} className="list-disc pl-5 space-y-1.5 text-slate-700">
                      {items.map((item, i) => (
                        <li key={i}>{item.replace(/^- /, '')}</li>
                      ))}
                    </ul>
                  );
                }

                return (
                  <p key={idx} className="text-justify text-slate-700">
                    {trimmed}
                  </p>
                );
              })}
            </div>

            {/* FOOTER OF ARTICLE */}
            <div className="pt-8 border-t border-slate-100 flex flex-wrap justify-between items-center gap-4 text-xs">
              <Link
                href="/blog"
                className="inline-flex items-center gap-2 font-bold text-[#2D5A27] hover:underline"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Xem các bài viết cẩm nang khác</span>
              </Link>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(window.location.href);
                    alert('Đã sao chép liên kết bài viết!');
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Chia sẻ bài viết</span>
                </button>
              </div>
            </div>
          </article>

          {/* SIDEBAR WIDGETS */}
          <aside className="lg:col-span-4 space-y-6">
            {/* AI RECOMMENDATION PROMO */}
            <div className="bg-gradient-to-br from-[#2D5A27] to-emerald-800 text-white p-6 rounded-3xl shadow-lg">
              <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center mb-4">
                <Sparkles className="w-5 h-5 text-emerald-200 animate-pulse" />
              </div>
              <h3 className="text-lg font-bold">Chưa Biết Chọn Cây Gì?</h3>
              <p className="text-emerald-100 text-xs mt-2 leading-relaxed">
                Hệ thống AI Mộc Viên sẽ phân tích không gian sống và mức độ đón nắng của bạn để gợi ý cây cảnh phù hợp nhất.
              </p>
              <Link
                href="/#survey"
                className="inline-block mt-4 px-4 py-2.5 bg-white text-[#2D5A27] rounded-xl text-xs font-bold hover:bg-emerald-50 transition shadow"
              >
                Làm trắc nghiệm AI (2 phút) &rarr;
              </Link>
            </div>

            {/* QUICK CARE CHECKLIST */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
              <h4 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Quy Tắc Vàng Khi Chăm Cây</span>
              </h4>
              <ul className="space-y-3 text-xs text-slate-600">
                <li className="flex items-start gap-2.5">
                  <Droplets className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" />
                  <span>Thà thiếu nước còn hơn thừa nước làm úng rễ</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Sun className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
                  <span>Cây trong nhà cần 1-2 buổi tắm nắng sớm mỗi tuần</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Leaf className="w-4 h-4 text-[#2D5A27] flex-shrink-0 mt-0.5" />
                  <span>Lau sạch bụi bám trên mặt lá để cây quang hợp tối đa</span>
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </main>

      <Footer />
    </div>
  );
}

