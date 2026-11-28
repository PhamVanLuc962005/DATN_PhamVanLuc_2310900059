'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { 
  Sparkles, 
  ShoppingCart, 
  Heart, 
  ChevronRight, 
  Check, 
  Info,
  Droplets,
  Sun,
  Home
} from 'lucide-react';
import { useCartStore } from '@/store/cart-store';
import { useWishlistStore } from '@/store/wishlist-store';
import { tracker } from '@/lib/tracker';
import apiClient from '@/lib/api-client';

export interface RecommendedPlantItem {
  id: string;
  name: string;
  slug: string;
  price: number;
  originalPrice?: number;
  salePrice?: number | null;
  thumbnail: string;
  categoryName?: string;
  matchPercentage: number;
  similarityScore: number;
  recommendationReason: string;
  placement_space?: string;
  light_requirement?: string;
  water_need?: string;
}

interface RecommendedPlantsProps {
  plants?: RecommendedPlantItem[];
  title?: string;
  subtitle?: string;
  autoFetchUserFeed?: boolean;
  source?: string;
}

export default function RecommendedPlants({
  plants: initialPlants,
  title = 'Gợi Ý Dành Riêng Cho Không Gian Của Bạn',
  subtitle = 'Ứng dụng thuật toán Cosine Similarity phân tích 17 đặc trưng sinh học và sở thích của bạn',
  autoFetchUserFeed = false,
  source = 'HOME_AI_FEED',
}: RecommendedPlantsProps) {
  const [plants, setPlants] = useState<RecommendedPlantItem[]>(initialPlants || []);
  const [loading, setLoading] = useState(false);
  const [addedIds, setAddedIds] = useState<Record<string, boolean>>({});

  const { addToCart } = useCartStore();
  const { toggleWishlist, isWishlisted } = useWishlistStore();

  useEffect(() => {
    if (initialPlants && initialPlants.length > 0) {
      setPlants(initialPlants);
      return;
    }

    if (autoFetchUserFeed) {
      const loadFeed = async () => {
        try {
          setLoading(true);
          const token = typeof window !== 'undefined' ? localStorage.getItem('mocvien_access_token') : null;
          let res: any;
          if (token) {
            res = await apiClient.get('/recommendations/my-feed', { params: { topN: 6 } });
          } else {
            res = await apiClient.post('/recommendations/profile', {
              profile: { target_space: 'DESK', light_preference: 'PARTIAL_SHADE', care_level: 'EASY' },
              topN: 6,
            });
          }

          if (res?.data) {
            setPlants(res.data);
          }
        } catch (err) {
          console.error('Lỗi khi tải gợi ý cây cảnh:', err);
        } finally {
          setLoading(false);
        }
      };

      loadFeed();
    }
  }, [initialPlants, autoFetchUserFeed]);

  const handleCardClick = (plant: RecommendedPlantItem) => {
    tracker.trackClickRecommendation(plant.id, plant.similarityScore, source);
  };

  const handleAddToCart = async (e: React.MouseEvent, plant: RecommendedPlantItem) => {
    e.preventDefault();
    e.stopPropagation();
    await addToCart(plant.id, 1);
    tracker.trackAddToCart(plant.id, 1);
    setAddedIds((prev) => ({ ...prev, [plant.id]: true }));
    setTimeout(() => {
      setAddedIds((prev) => ({ ...prev, [plant.id]: false }));
    }, 2000);
  };

  if (!loading && plants.length === 0) {
    return null;
  }

  return (
    <section className="py-12 bg-gradient-to-b from-white via-[#F5FAF4] to-white rounded-3xl border border-emerald-100/70 p-6 sm:p-10 my-8 shadow-xs">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* SECTION HEADER */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-emerald-100 pb-6">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100/80 text-[#2D5A27] text-xs font-bold uppercase tracking-wider mb-2">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600 animate-pulse" />
              <span>Gợi Ý Thông Minh AI (Scikit-Learn)</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {title}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl leading-relaxed">
              {subtitle}
            </p>
          </div>

          <Link
            href="/survey"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-emerald-200 text-[#2D5A27] hover:bg-emerald-50 text-xs font-bold transition shadow-xs whitespace-nowrap self-start md:self-auto"
          >
            <span>Tùy chỉnh khảo sát gu cây</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {/* LOADING STATE */}
        {loading ? (
          <div className="py-16 text-center text-slate-400">
            <div className="inline-block animate-spin w-8 h-8 border-3 border-emerald-600 border-t-transparent rounded-full mb-3"></div>
            <p className="text-xs font-semibold text-slate-600">Đang kích hoạt ma trận Cosine Similarity để đề xuất...</p>
          </div>
        ) : (
          /* PLANT CARDS GRID */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {plants.map((plant) => {
              const wishlisted = isWishlisted(plant.id);
              const isAdded = !!addedIds[plant.id];

              return (
                <div
                  key={plant.id}
                  onClick={() => handleCardClick(plant)}
                  className="bg-white rounded-3xl border border-emerald-100/90 overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between group relative"
                >
                  {/* TOP BADGE: MATCH PERCENTAGE */}
                  <div className="relative h-60 w-full overflow-hidden bg-slate-100">
                    <Link href={`/products/${plant.slug}`} className="block relative w-full h-full cursor-pointer">
                      <img
                        src={plant.thumbnail || 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=500'}
                        alt={plant.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                      />
                    </Link>

                    {/* MATCH PERCENTAGE PILL */}
                    <div className="absolute top-3 left-3 flex items-center gap-1.5 px-3 py-1 bg-[#2D5A27] text-white text-xs font-black rounded-full shadow-md border border-emerald-500/30 pointer-events-none">
                      <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
                      <span>{plant.matchPercentage || 95}% Phù Hợp</span>
                    </div>

                    {/* WISHLIST BUTTON */}
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        toggleWishlist(plant as any);
                        tracker.trackAddToWishlist(plant.id);
                      }}
                      className="absolute top-3 right-3 p-2 bg-white/90 backdrop-blur-md rounded-full shadow-md hover:bg-white text-slate-400 hover:text-red-500 transition z-10"
                    >
                      <Heart className={`w-4 h-4 ${wishlisted ? 'fill-red-500 text-red-500' : ''}`} />
                    </button>
                  </div>

                  {/* BODY INFO - Bấm vào khoảng chữ để vào trang chi tiết */}
                  <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                    <Link href={`/products/${plant.slug}`} className="block space-y-2 cursor-pointer group/link">
                      <div className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider">
                        {plant.categoryName || 'Cây Cảnh'}
                      </div>
                      <h3 className="font-bold text-slate-900 text-base group-hover/link:text-[#2D5A27] group-hover:text-[#2D5A27] transition line-clamp-1 mt-0.5">
                        {plant.name}
                      </h3>

                      {/* AI RECOMMENDATION REASON PILL */}
                      <div className="mt-2.5 p-2.5 bg-emerald-50/80 rounded-xl border border-emerald-100 text-[11px] text-[#2D5A27] font-medium leading-relaxed flex items-start gap-1.5">
                        <Info className="w-3.5 h-3.5 flex-shrink-0 mt-0.5 text-emerald-600" />
                        <span>{plant.recommendationReason}</span>
                      </div>
                    </Link>

                    {/* PRICE & ADD TO CART ACTION */}
                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                      <div>
                        <div className="text-base font-black text-slate-900">
                          {Number(plant.price).toLocaleString('vi-VN')} đ
                        </div>
                        {plant.originalPrice && plant.originalPrice > plant.price && (
                          <div className="text-[10px] text-slate-400 line-through">
                            {Number(plant.originalPrice).toLocaleString('vi-VN')} đ
                          </div>
                        )}
                      </div>

                      <div className="flex gap-2">
                        <Link
                          href={`/products/${plant.slug}`}
                          className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition"
                        >
                          Chi tiết
                        </Link>

                        <button
                          onClick={(e) => handleAddToCart(e, plant)}
                          disabled={isAdded}
                          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition shadow-sm ${
                            isAdded
                              ? 'bg-emerald-600 text-white'
                              : 'bg-[#2D5A27] text-white hover:bg-[#23461f]'
                          }`}
                        >
                          {isAdded ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>Đã thêm</span>
                            </>
                          ) : (
                            <>
                              <ShoppingCart className="w-3.5 h-3.5" />
                              <span>Chọn mua</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
