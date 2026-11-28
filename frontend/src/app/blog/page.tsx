'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { 
  BookOpen, 
  Search, 
  Calendar, 
  Eye, 
  ArrowRight, 
  Sparkles, 
  Leaf, 
  Clock, 
  User 
} from 'lucide-react';

interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt?: string;
  thumbnailUrl?: string;
  category: 'CARE_GUIDE' | 'DECOR_IDEA' | 'PLANT_HEALTH';
  viewsCount: number;
  createdAt: string;
}

const DEFAULT_POSTS: BlogPost[] = [
  {
    id: 'post-1',
    title: 'Top 5 sai lầm phổ biến khi chăm sóc Cây Kim Tiền và cách khắc phục',
    slug: 'sai-lam-khi-cham-soc-cay-kim-tien',
    excerpt: 'Cây Kim Tiền là loại cây tài lộc dễ sống, nhưng nếu tưới quá nhiều nước hoặc để nơi nắng gắt, rễ cây sẽ nhanh chóng bị thối nhũn.',
    thumbnailUrl: 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=800',
    category: 'CARE_GUIDE',
    viewsCount: 1420,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'post-2',
    title: 'Bí quyết bố trí cây xanh phong thủy đón tài lộc cho bàn làm việc',
    slug: 'bo-tri-cay-xanh-phong-thuy-ban-lam-viec',
    excerpt: 'Vị trí đặt cây cảnh trên bàn làm việc không chỉ giúp thanh lọc không khí, giảm bức xạ máy tính mà còn kích hoạt cung tài lộc cho chủ nhân.',
    thumbnailUrl: 'https://images.unsplash.com/photo-1545241047-6083a3684587?w=800',
    category: 'DECOR_IDEA',
    viewsCount: 980,
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    id: 'post-3',
    title: 'Cách nhận biết và trị rệp sáp trắng dứt điểm cho cây cảnh nội thất',
    slug: 'tri-rep-sap-trang-cay-canh-noi-that',
    excerpt: 'Rệp sáp trắng là loài côn trùng gây hại phổ biến trên cây Trầu Bà, Kim Ngân. Hướng dẫn cách xử lý hữu cơ an toàn cho gia đình có trẻ nhỏ.',
    thumbnailUrl: 'https://images.unsplash.com/photo-1509423350716-97f9360b4e09?w=800',
    category: 'PLANT_HEALTH',
    viewsCount: 750,
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
  },
  {
    id: 'post-4',
    title: 'Hướng dẫn cắt tỉa và nhân giống cây Lưỡi Hổ đơn giản tại nhà',
    slug: 'nhan-giong-cay-luoi-ho-tai-nha',
    excerpt: 'Cây Lưỡi Hổ có thể nhân giống bằng phương pháp giâm lá hoặc tách bụi với tỉ lệ thành công lên đến 95%.',
    thumbnailUrl: 'https://images.unsplash.com/photo-1599685315640-9ce83d5a5223?w=800',
    category: 'CARE_GUIDE',
    viewsCount: 1120,
    createdAt: new Date(Date.now() - 86400000 * 7).toISOString(),
  },
];

export default function BlogListPage() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const url = new URL('http://localhost:5000/api/cms/posts');
      if (activeCategory !== 'ALL') url.searchParams.set('category', activeCategory);
      if (searchQuery.trim()) url.searchParams.set('search', searchQuery.trim());

      const res = await fetch(url.toString());
      const data = await res.json();
      if (data.success && data.data && data.data.length > 0) {
        setPosts(data.data);
      } else {
        // Fallback to default posts
        setPosts(DEFAULT_POSTS);
      }
    } catch (err) {
      // Fallback
      setPosts(DEFAULT_POSTS);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, [activeCategory]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchPosts();
  };

  const getCategoryLabel = (cat: string) => {
    switch (cat) {
      case 'CARE_GUIDE':
        return 'Cẩm nang chăm sóc';
      case 'DECOR_IDEA':
        return 'Không gian xanh';
      case 'PLANT_HEALTH':
        return 'Trị sâu bệnh';
      default:
        return 'Kiến thức cây cảnh';
    }
  };

  return (
    <div className="min-h-screen bg-[#FBFDFB] flex flex-col justify-between">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 w-full">
        {/* HERO TITLE */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 text-[#2D5A27] text-xs font-bold border border-emerald-200 mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Góc Chia Sẻ Kiến Thức Xanh</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Cẩm Nang Chăm Sóc & Yêu Cây
          </h1>
          <p className="mt-3 text-slate-600 text-sm sm:text-base leading-relaxed">
            Khám phá những bí quyết trồng cây từ chuyên gia Mộc Viên: tưới nước chuẩn khoa học, đón ánh sáng hợp lý và cách khắc phục sâu bệnh tại nhà.
          </p>
        </div>

        {/* SEARCH & CATEGORY FILTER */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs mb-10 flex flex-col md:flex-row gap-4 justify-between items-center">
          {/* CATEGORIES */}
          <div className="flex flex-wrap gap-2 w-full md:w-auto">
            {[
              { key: 'ALL', label: 'Tất cả bài viết' },
              { key: 'CARE_GUIDE', label: 'Cẩm nang chăm sóc' },
              { key: 'DECOR_IDEA', label: 'Không gian xanh & Bố trí' },
              { key: 'PLANT_HEALTH', label: 'Sức khỏe & Sâu bệnh' },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveCategory(tab.key)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
                  activeCategory === tab.key
                    ? 'bg-[#2D5A27] text-white shadow-sm'
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* SEARCH */}
          <form onSubmit={handleSearch} className="flex gap-2 w-full md:w-80">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
              <input
                type="text"
                placeholder="Tìm bí quyết chăm cây..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#2D5A27]"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-semibold hover:bg-slate-800 transition"
            >
              Tìm
            </button>
          </form>
        </div>

        {/* POSTS GRID */}
        {loading ? (
          <div className="py-20 text-center text-slate-400">
            <div className="inline-block animate-spin w-8 h-8 border-3 border-emerald-600 border-t-transparent rounded-full mb-3"></div>
            <p className="text-sm">Đang tải cẩm nang cây cảnh...</p>
          </div>
        ) : posts.length === 0 ? (
          <div className="py-20 text-center text-slate-400">
            <BookOpen className="w-12 h-12 mx-auto text-slate-300 mb-3" />
            <p className="text-base font-semibold text-slate-700">Chưa tìm thấy bài viết phù hợp</p>
            <p className="text-xs text-slate-500 mt-1">Hãy thử tìm kiếm với từ khóa khác</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {posts.map((post) => (
              <article 
                key={post.id}
                className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between group"
              >
                <div>
                  {/* THUMBNAIL */}
                  <div className="relative h-52 w-full overflow-hidden bg-slate-100">
                    <img
                      src={post.thumbnailUrl || 'https://images.unsplash.com/photo-1545241047-6083a3684587?w=800'}
                      alt={post.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                    <div className="absolute top-4 left-4">
                      <span className="px-3 py-1 bg-white/95 backdrop-blur-md text-[#2D5A27] text-xs font-bold rounded-full shadow-xs border border-emerald-100">
                        {getCategoryLabel(post.category)}
                      </span>
                    </div>
                  </div>

                  {/* CONTENT */}
                  <div className="p-6">
                    <div className="flex items-center gap-4 text-[11px] text-slate-400 mb-2">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {new Date(post.createdAt).toLocaleDateString('vi-VN')}
                      </span>
                      <span className="flex items-center gap-1">
                        <Eye className="w-3.5 h-3.5" />
                        {post.viewsCount || 0} lượt xem
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        4 phút đọc
                      </span>
                    </div>

                    <h2 className="text-base font-bold text-slate-900 group-hover:text-[#2D5A27] transition line-clamp-2 leading-snug">
                      <Link href={`/blog/${post.slug}`}>
                        {post.title}
                      </Link>
                    </h2>

                    <p className="mt-2 text-xs text-slate-600 line-clamp-3 leading-relaxed">
                      {post.excerpt}
                    </p>
                  </div>
                </div>

                {/* CARD FOOTER */}
                <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 text-slate-500">
                    <div className="w-6 h-6 rounded-full bg-emerald-100 flex items-center justify-center text-[#2D5A27] font-bold text-[10px]">
                      MV
                    </div>
                    <span className="font-semibold text-slate-700">Mộc Viên Garden</span>
                  </div>

                  <Link
                    href={`/blog/${post.slug}`}
                    className="inline-flex items-center gap-1 font-bold text-[#2D5A27] hover:underline"
                  >
                    <span>Đọc tiếp</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

