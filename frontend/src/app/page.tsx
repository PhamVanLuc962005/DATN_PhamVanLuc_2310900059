'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import RecommendedPlants from '@/components/RecommendedPlants';
import apiClient from '@/lib/api-client';
import { useWishlistStore } from '@/store/wishlist-store';
import { 
  Sparkles, 
  Search, 
  ShoppingCart, 
  Heart, 
  Sun, 
  Droplet, 
  Home, 
  ShieldCheck, 
  Truck, 
  Clock 
} from 'lucide-react';

export default function HomePage() {
  const [featuredPlants, setFeaturedPlants] = useState<any[]>([]);
  const [loadingFeatured, setLoadingFeatured] = useState(true);
  const { toggleWishlist, isWishlisted } = useWishlistStore();

  useEffect(() => {
    async function loadFeaturedPlants() {
      setLoadingFeatured(true);
      try {
        // Lấy 4 cây cảnh được mua nhiều nhất (sắp xếp theo lượt bán: sort=popular)
        const res: any = await apiClient.get('/products', {
          params: { sort: 'popular', limit: 4, active: 'true' },
        });
        let plants = res.data || [];
        if (plants.length === 0) {
          const fallbackRes: any = await apiClient.get('/products', {
            params: { limit: 4, active: 'true' },
          });
          plants = fallbackRes.data || [];
        }
        setFeaturedPlants(plants.slice(0, 4));
      } catch (err) {
        console.error('Lỗi nạp danh sách cây cảnh nổi bật:', err);
      } finally {
        setLoadingFeatured(false);
      }
    }
    loadFeaturedPlants();
  }, []);

  const getLightLabel = (req?: string) => {
    switch (req) {
      case 'LOW_LIGHT': return 'Ưa râm';
      case 'PARTIAL_SHADE': return 'Bán râm';
      case 'BRIGHT_INDIRECT': return 'Tán xạ';
      case 'DIRECT_SUN': return 'Nắng gắt';
      default: return 'Bán râm';
    }
  };

  const getWaterLabel = (w?: string) => {
    switch (w) {
      case 'LOW': return '1 lần/tuần';
      case 'MEDIUM': return '2-3 lần/tuần';
      case 'HIGH': return 'Hàng ngày';
      default: return '1 lần/tuần';
    }
  };

  const getSpaceLabel = (s?: string) => {
    switch (s) {
      case 'DESK': return 'Bàn làm việc';
      case 'LIVING_ROOM': return 'Phòng khách';
      case 'BALCONY': return 'Ban công';
      case 'BEDROOM': return 'Phòng ngủ';
      case 'OUTDOOR_GARDEN': return 'Sân vườn';
      default: return 'Nội thất';
    }
  };

  const getTag = (plant: any) => {
    if (plant.soldQuantity && plant.soldQuantity > 0) return `Đã bán ${plant.soldQuantity}`;
    if (plant.isFeatured) return 'Bán chạy';
    if (plant.salePrice) return 'Giảm giá';
    if (plant.attributes?.isAirPurifying) return 'Lọc khí';
    if (plant.category?.name) return plant.category.name;
    return 'Bán chạy';
  };

  const categories = [
    { name: 'Cây để bàn & Văn phòng', count: '12 loại', icon: '🪴', desc: 'Thanh lọc bức xạ máy tính' },
    { name: 'Cây lọc không khí', count: '8 loại', icon: '🍃', desc: 'Nhả oxy ban đêm theo chuẩn NASA' },
    { name: 'Cây phong thủy tài lộc', count: '15 loại', icon: '🎋', desc: 'Chiêu tài, kích hoạt vượng khí' },
    { name: 'Sen đá & Xương rồng', count: '20 loại', icon: '🌵', desc: 'Sức sống dẻo dai, dễ trồng' },
    { name: 'Cây ban công đón nắng', count: '10 loại', icon: '🌸', desc: 'Tô điểm sắc xanh tươi tắn' },
  ];

  return (
    <div className="flex flex-col min-h-screen">
      {/* 1. TOP HEADER BANNER */}
      <Header />

      {/* 2. HERO SECTION */}
      <section className="relative bg-gradient-to-b from-emerald-50/60 via-white to-transparent py-16 sm:py-24 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center space-x-2 px-3 py-1.5 bg-emerald-100/80 text-[#2D5A27] rounded-full text-xs font-semibold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Hệ Thống Gợi Ý Cá Nhân Hóa Cây Cảnh</span>
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-tight">
                Mang Sinh Khí Xanh <br className="hidden sm:inline" />
                <span className="text-[#2D5A27]">Vào Không Gian Sống</span> Của Bạn
              </h1>
              <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto lg:mx-0">
                Mộc Viên không chỉ bán cây cảnh. Chúng tôi ứng dụng Trí tuệ Nhân tạo để phân tích điều kiện ánh sáng, không gian và thời gian chăm sóc để đề xuất chậu cây hoàn hảo nhất cho bạn.
              </p>
              
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
                <a 
                  href="#survey" 
                  className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-[#2D5A27] hover:bg-emerald-800 text-white font-medium flex items-center justify-center space-x-2 shadow-md shadow-emerald-900/10 transition"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Làm khảo sát sở thích (1 phút)</span>
                </a>
                <Link 
                  href="/products" 
                  className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-white border border-slate-200 text-slate-800 font-medium hover:bg-slate-50 flex items-center justify-center space-x-2 transition"
                >
                  <span>Khám phá bộ sưu tập</span>
                </Link>
              </div>

              {/* STATS */}
              <div className="grid grid-cols-3 gap-6 pt-8 border-t border-slate-200/80 max-w-lg mx-auto lg:mx-0">
                <div>
                  <div className="text-2xl font-bold text-[#2D5A27]">50+</div>
                  <div className="text-xs text-slate-500">Giống cây tuyển chọn</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-[#2D5A27]">98%</div>
                  <div className="text-xs text-slate-500">Độ chuẩn xác AI</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-[#2D5A27]">100%</div>
                  <div className="text-xs text-slate-500">Bảo hành sống 30 ngày</div>
                </div>
              </div>
            </div>

            {/* HERO IMAGE */}
            <div className="lg:col-span-5 relative">
              <div className="relative mx-auto max-w-md w-full aspect-square rounded-3xl overflow-hidden shadow-2xl border-4 border-white bg-slate-100">
                <Image 
                  src="https://images.unsplash.com/photo-1463936575829-25148e1db1b8?w=800&auto=format&fit=crop&q=80" 
                  alt="Cây cảnh Mộc Viên"
                  fill
                  className="object-cover"
                />
              </div>
              {/* FLOATING CARD */}
              <div className="absolute -bottom-6 -left-6 bg-white p-4 rounded-2xl shadow-xl border border-emerald-100 flex items-center space-x-3 max-w-xs">
                <div className="p-2.5 bg-emerald-100 text-[#2D5A27] rounded-xl font-bold text-xl">
                  🪴
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900">Gợi ý dành riêng</div>
                  <div className="text-[11px] text-slate-500">Hợp bàn văn phòng & ít cần tưới</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. CATEGORIES LIST */}
      <section id="catalog" className="py-16 bg-white border-y border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">Bộ Sưu Tập</span>
              <h2 className="text-3xl font-bold text-slate-900 tracking-tight mt-1">Danh Mục Cây Cảnh Theo Nhu Cầu</h2>
            </div>
            <Link href="#catalog" className="text-sm font-semibold text-[#2D5A27] hover:underline mt-2 md:mt-0">
              Xem tất cả danh mục &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {categories.map((cat, idx) => (
              <Link 
                key={idx} 
                href="/products"
                className="p-5 rounded-2xl bg-[#F9FBF8] border border-emerald-100 hover:border-emerald-300 hover:shadow-md transition cursor-pointer group block"
              >
                <div className="text-3xl mb-3">{cat.icon}</div>
                <h3 className="font-bold text-slate-900 text-sm group-hover:text-[#2D5A27] transition">{cat.name}</h3>
                <p className="text-xs text-slate-500 mt-1 line-clamp-1">{cat.desc}</p>
                <span className="inline-block mt-3 text-[11px] font-medium text-emerald-700">{cat.count}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4. FEATURED PRODUCTS */}
      <section className="py-16 bg-[#F9FBF8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">Tuyển Chọn Nổi Bật</span>
            <h2 className="text-3xl font-bold text-slate-900 tracking-tight mt-1">Cây Cảnh Được Ưa Chuộng Nhất</h2>
            <p className="text-sm text-slate-500 mt-2">Dễ chăm sóc, sinh trưởng khỏe mạnh và mang lại ý nghĩa tốt lành cho không gian sống.</p>
          </div>

          {/* PRODUCT CARDS: DYNAMIC DATA FROM API */}
          {loadingFeatured ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm animate-pulse space-y-4">
                  <div className="aspect-square bg-slate-100 rounded-xl" />
                  <div className="h-4 bg-slate-100 rounded w-3/4" />
                  <div className="flex gap-2">
                    <div className="h-4 bg-slate-100 rounded w-1/3" />
                    <div className="h-4 bg-slate-100 rounded w-1/3" />
                  </div>
                  <div className="h-6 bg-slate-100 rounded w-1/2 pt-2" />
                </div>
              ))}
            </div>
          ) : featuredPlants.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-2xl border border-slate-200">
              <p className="text-slate-500 text-sm">Chưa có cây cảnh nổi bật nào.</p>
              <Link href="/products" className="inline-block mt-3 text-xs font-bold text-[#2D5A27] hover:underline">
                Xem tất cả cây cảnh &rarr;
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredPlants.map((plant) => {
                const mainImage = plant.images?.[0]?.imageUrl || 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=500&auto=format&fit=crop&q=80';
                const wishlisted = isWishlisted(plant.id);
                const tag = getTag(plant);

                return (
                  <div 
                    key={plant.id} 
                    className="bg-white rounded-2xl overflow-hidden border border-slate-200/80 shadow-sm hover:shadow-lg transition group flex flex-col justify-between"
                  >
                    <div>
                      {/* IMAGE - Bấm vào ảnh để vào trang chi tiết */}
                      <div className="relative aspect-square overflow-hidden bg-slate-100">
                        <Link href={`/products/${plant.slug}`} className="block relative w-full h-full cursor-pointer">
                          <Image 
                            src={mainImage} 
                            alt={plant.name} 
                            fill 
                            className="object-cover group-hover:scale-105 transition duration-500" 
                          />
                        </Link>
                        <span className={`absolute top-3 left-3 text-white text-[11px] font-semibold px-2.5 py-1 rounded-full shadow pointer-events-none ${plant.salePrice ? 'bg-red-600' : 'bg-[#2D5A27]'}`}>
                          {tag}
                        </span>
                        <button 
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            toggleWishlist(plant);
                          }}
                          className={`absolute top-3 right-3 p-2 rounded-full shadow transition z-10 cursor-pointer ${
                            wishlisted 
                              ? 'bg-rose-50 text-rose-500' 
                              : 'bg-white/90 hover:bg-white text-slate-600 hover:text-red-500'
                          }`}
                          title={wishlisted ? 'Bỏ yêu thích' : 'Yêu thích'}
                        >
                          <Heart className={`w-4 h-4 ${wishlisted ? 'fill-rose-500 text-rose-500' : ''}`} />
                        </button>
                      </div>

                      {/* DETAILS - Bấm vào phần chữ để vào trang chi tiết */}
                      <Link href={`/products/${plant.slug}`} className="block p-5 group/link cursor-pointer">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 mb-1">
                          {plant.category?.name || 'Cây Cảnh Mộc Viên'}
                        </div>
                        <h3 className="font-bold text-slate-900 text-base group-hover/link:text-[#2D5A27] group-hover:text-[#2D5A27] transition line-clamp-1">
                          {plant.name}
                        </h3>
                        
                        {/* ATTRIBUTES BADGES */}
                        <div className="flex flex-wrap gap-1.5 mt-3">
                          <span className="inline-flex items-center space-x-1 text-[11px] bg-amber-50 text-amber-700 px-2 py-0.5 rounded-md border border-amber-200">
                            <Sun className="w-3 h-3" />
                            <span>{getLightLabel(plant.attributes?.lightRequirement)}</span>
                          </span>
                          <span className="inline-flex items-center space-x-1 text-[11px] bg-blue-50 text-blue-700 px-2 py-0.5 rounded-md border border-blue-200">
                            <Droplet className="w-3 h-3" />
                            <span>{getWaterLabel(plant.attributes?.waterNeed)}</span>
                          </span>
                          <span className="inline-flex items-center space-x-1 text-[11px] bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-md border border-emerald-200">
                            <Home className="w-3 h-3" />
                            <span>{getSpaceLabel(plant.attributes?.placementSpace)}</span>
                          </span>
                        </div>
                      </Link>
                    </div>

                    <div className="p-5 pt-0">
                      <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                        <div>
                          <div className="text-base font-extrabold text-[#2D5A27]">
                            {Number(plant.salePrice || plant.originalPrice).toLocaleString('vi-VN')} đ
                          </div>
                          {plant.salePrice && (
                            <div className="text-xs text-slate-400 line-through">
                              {Number(plant.originalPrice).toLocaleString('vi-VN')} đ
                            </div>
                          )}
                        </div>
                        <Link 
                          href={`/products/${plant.slug}`}
                          className="px-3.5 py-2 rounded-xl bg-emerald-50 text-[#2D5A27] hover:bg-[#2D5A27] hover:text-white font-medium text-xs transition"
                        >
                          Xem chi tiết
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* 5. AI SURVEY HIGHLIGHT BANNER */}
      <section id="survey" className="py-16 bg-[#2D5A27] text-white relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-4">
              <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-emerald-800 text-emerald-200 text-xs font-semibold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>Trải Nghiệm Đột Phá Với AI Scikit-Learn</span>
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                Bạn Chưa Biết Chọn Cây Cảnh Nào Phù Hợp?
              </h2>
              <p className="text-emerald-100 text-base max-w-2xl">
                Chỉ cần 6 câu hỏi ngắn về không gian đặt cây, hướng đón nắng và mức độ bận rộn của bạn. Hệ gợi ý Cosine Similarity độc quyền của Mộc Viên sẽ tìm ra giống cây sinh trưởng tốt nhất cho riêng bạn.
              </p>
            </div>
            <div className="lg:col-span-4 text-center lg:text-right">
              <Link 
                href="/survey" 
                className="inline-block px-8 py-4 bg-white text-[#2D5A27] hover:bg-emerald-50 font-bold rounded-2xl shadow-xl hover:shadow-2xl transition duration-300 transform hover:-translate-y-0.5"
              >
                Bắt Đầu Khảo Sát Ngay &rarr;
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5.1. DYNAMIC AI RECOMMENDATIONS FEED */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <RecommendedPlants 
          autoFetchUserFeed={true} 
          title="Đề Xuất Dành Cho Bạn Theo Thuật Toán AI"
          subtitle="Tính toán độ tương đồng dựa trên không gian sống, điều kiện ánh sáng và hành vi tương tác"
          source="HOME_RECOMMENDED_FEED"
        />
      </div>

      {/* 6. BLOG HIGHLIGHTS */}
      <section className="py-16 bg-slate-50 border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 uppercase tracking-wider mb-2">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Kiến Thức Cây Cảnh & Bố Trí Không Gian</span>
              </div>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Cẩm Nang Yêu Cây Cùng Mộc Viên
              </h3>
            </div>
            <Link 
              href="/blog" 
              className="text-xs font-bold text-[#2D5A27] hover:underline flex items-center gap-1"
            >
              <span>Xem tất cả bài viết</span>
              <span>&rarr;</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                title: 'Top 5 sai lầm phổ biến khi chăm sóc Cây Kim Tiền và cách khắc phục',
                slug: 'sai-lam-khi-cham-soc-cay-kim-tien',
                category: 'Cẩm nang chăm sóc',
                readTime: '4 phút',
                img: 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=600',
              },
              {
                title: 'Bí quyết bố trí cây xanh phong thủy đón tài lộc cho bàn làm việc',
                slug: 'bo-tri-cay-xanh-phong-thuy-ban-lam-viec',
                category: 'Không gian xanh',
                readTime: '5 phút',
                img: 'https://images.unsplash.com/photo-1545241047-6083a3684587?w=600',
              },
              {
                title: 'Cách nhận biết và trị rệp sáp trắng dứt điểm cho cây cảnh nội thất',
                slug: 'tri-rep-sap-trang-cay-canh-noi-that',
                category: 'Trị sâu bệnh',
                readTime: '3 phút',
                img: 'https://images.unsplash.com/photo-1509423350716-97f9360b4e09?w=600',
              },
            ].map((art, idx) => (
              <Link 
                key={idx} 
                href={`/blog/${art.slug}`}
                className="bg-white rounded-2xl overflow-hidden border border-slate-200/80 shadow-xs hover:shadow-md transition group flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-44 w-full overflow-hidden bg-slate-100">
                    <img src={art.img} alt={art.title} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                    <span className="absolute top-3 left-3 px-2.5 py-1 bg-white/90 backdrop-blur-xs text-[#2D5A27] text-[10px] font-bold rounded-full">
                      {art.category}
                    </span>
                  </div>
                  <div className="p-5">
                    <h4 className="font-bold text-slate-800 text-sm group-hover:text-[#2D5A27] transition line-clamp-2 leading-snug">
                      {art.title}
                    </h4>
                  </div>
                </div>
                <div className="px-5 pb-4 pt-1 text-[11px] text-slate-400 flex justify-between items-center">
                  <span>{art.readTime} đọc</span>
                  <span className="text-[#2D5A27] font-semibold group-hover:underline">Đọc ngay &rarr;</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 7. TRUST BADGES */}
      <section className="py-12 bg-white border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center md:text-left">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-emerald-50 text-[#2D5A27] rounded-2xl">
                <Truck className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 text-sm">Giao Cây Toàn Quốc An Toàn</h4>
                <p className="text-xs text-slate-500 mt-0.5">Đóng thùng chuyên dụng, chống dập lá 100%</p>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <div className="p-3 bg-emerald-50 text-[#2D5A27] rounded-2xl">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 text-sm">Bảo Hành Sống Khỏe 30 Ngày</h4>
                <p className="text-xs text-slate-500 mt-0.5">1 đổi 1 nếu cây có hiện tượng héo úng rễ</p>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <div className="p-3 bg-emerald-50 text-[#2D5A27] rounded-2xl">
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 text-sm">Hỗ Trợ Chăm Sóc Trọn Đời</h4>
                <p className="text-xs text-slate-500 mt-0.5">Tư vấn bệnh cây, lịch bón phân qua Zalo/Email</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. FOOTER */}
      <Footer />
    </div>
  );
}

