'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import apiClient from '@/lib/api-client';
import { useWishlistStore } from '@/store/wishlist-store';
import { tracker } from '@/lib/tracker';
import { Product, Category } from '@/types';
import { 
  Search, 
  Filter, 
  Sun, 
  Droplet, 
  Home, 
  Heart, 
  Sparkles, 
  RotateCcw, 
  ChevronRight, 
  ChevronLeft,
  X
} from 'lucide-react';

export default function ProductsCatalogPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const { toggleWishlist, isWishlisted } = useWishlistStore();

  // Filters State
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedLight, setSelectedLight] = useState('');
  const [selectedWater, setSelectedWater] = useState('');
  const [selectedSpace, setSelectedSpace] = useState('');
  const [selectedCare, setSelectedCare] = useState('');
  const [priceRange, setPriceRange] = useState('');
  const [sort, setSort] = useState('latest');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  // Load Categories on mount
  useEffect(() => {
    async function loadCategories() {
      try {
        const res: any = await apiClient.get('/categories');
        setCategories(res.data || []);
      } catch (err) {
        console.error('Lỗi tải danh mục:', err);
      }
    }
    loadCategories();
  }, []);

  // Fetch Products whenever filters change
  useEffect(() => {
    async function fetchFilteredProducts() {
      setLoading(true);
      try {
        const params: any = {
          page,
          limit: 12,
          sort,
        };

        if (search) params.search = search;
        if (selectedCategory) params.category_id = selectedCategory;
        if (selectedLight) params.light = selectedLight;
        if (selectedWater) params.water = selectedWater;
        if (selectedSpace) params.space = selectedSpace;
        if (selectedCare) params.care = selectedCare;

        if (priceRange === 'under_200k') {
          params.max_price = 200000;
        } else if (priceRange === '200k_500k') {
          params.min_price = 200000;
          params.max_price = 500000;
        } else if (priceRange === 'above_500k') {
          params.min_price = 500000;
        }

        const res: any = await apiClient.get('/products', { params });
        setProducts(res.data || []);
        if (res.meta) {
          setTotalPages(res.meta.totalPages || 1);
          setTotalItems(res.meta.total || 0);
        }

        if (search.trim() || selectedSpace || selectedLight) {
          tracker.trackSearch(search, { selectedCategory, selectedSpace, selectedLight, selectedWater });
        }
      } catch (err) {
        console.error('Lỗi nạp cây cảnh:', err);
      } finally {
        setLoading(false);
      }
    }

    const timer = setTimeout(() => {
      fetchFilteredProducts();
    }, 200);

    return () => clearTimeout(timer);
  }, [search, selectedCategory, selectedLight, selectedWater, selectedSpace, selectedCare, priceRange, sort, page]);

  const handleResetFilters = () => {
    setSearch('');
    setSelectedCategory('');
    setSelectedLight('');
    setSelectedWater('');
    setSelectedSpace('');
    setSelectedCare('');
    setPriceRange('');
    setSort('latest');
    setPage(1);
  };

  const hasActiveFilters = Boolean(
    search || selectedCategory || selectedLight || selectedWater || selectedSpace || selectedCare || priceRange
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F9FBF8]">
      <Header />

      {/* HERO BANNER */}
      <section className="bg-gradient-to-r from-[#2D5A27] via-emerald-800 to-[#1d361b] py-12 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <div className="inline-flex items-center space-x-2 px-3 py-1 bg-white/10 text-emerald-200 text-xs rounded-full font-semibold backdrop-blur-sm">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Bộ Lọc Sinh Học Thông Minh</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Khám Phá Cây Cảnh Mộc Viên
          </h1>
          <p className="text-emerald-100 text-sm max-w-2xl">
            Tìm chậu cây phù hợp nhất theo đặc tính sinh học: mức độ ánh sáng, nhu cầu tưới nước, vị trí không gian sống và độ khó chăm sóc.
          </p>
        </div>
      </section>

      {/* MAIN CONTAINER */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* SIDEBAR FILTERS */}
          <aside className="lg:col-span-1 space-y-6">
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div className="flex items-center space-x-2 font-bold text-slate-900 text-base">
                  <Filter className="w-4 h-4 text-[#2D5A27]" />
                  <span>Bộ Lọc Tìm Kiếm</span>
                </div>
                {hasActiveFilters && (
                  <button
                    onClick={handleResetFilters}
                    className="text-xs text-red-600 hover:underline flex items-center space-x-1 font-semibold"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Xóa lọc</span>
                  </button>
                )}
              </div>

              {/* SEARCH INPUT */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                  Tìm theo tên cây
                </label>
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                    placeholder="vd: Kim Tiền, Lưỡi Hổ..."
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#2D5A27]"
                  />
                </div>
              </div>

              {/* CATEGORY FILTER */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                  Danh Mục Cây
                </label>
                <div className="space-y-1 max-h-48 overflow-y-auto pr-1">
                  <button
                    onClick={() => { setSelectedCategory(''); setPage(1); }}
                    className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-medium transition ${!selectedCategory ? 'bg-emerald-50 text-[#2D5A27] font-bold' : 'text-slate-600 hover:bg-slate-50'}`}
                  >
                    Tất cả danh mục
                  </button>
                  {categories.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => { setSelectedCategory(c.id); setPage(1); }}
                      className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-medium transition ${selectedCategory === c.id ? 'bg-emerald-50 text-[#2D5A27] font-bold' : 'text-slate-600 hover:bg-slate-50'}`}
                    >
                      {c.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* LIGHT REQUIREMENT */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2 flex items-center space-x-1">
                  <Sun className="w-3.5 h-3.5 text-amber-500" />
                  <span>Điều Kiện Ánh Sáng</span>
                </label>
                <div className="space-y-1">
                  {[
                    { label: 'Tất cả ánh sáng', val: '' },
                    { label: 'Bóng râm / Ít sáng', val: 'LOW_LIGHT' },
                    { label: 'Bán râm / Nắng nhẹ', val: 'PARTIAL_SHADE' },
                    { label: 'Ánh sáng tán xạ mạnh', val: 'BRIGHT_INDIRECT' },
                    { label: 'Nắng gắt trực tiếp', val: 'DIRECT_SUN' },
                  ].map((item) => (
                    <button
                      key={item.val}
                      onClick={() => { setSelectedLight(item.val); setPage(1); }}
                      className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-medium transition ${selectedLight === item.val ? 'bg-amber-50 text-amber-800 font-bold border border-amber-200' : 'text-slate-600 hover:bg-slate-50'}`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* WATER NEED */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2 flex items-center space-x-1">
                  <Droplet className="w-3.5 h-3.5 text-blue-500" />
                  <span>Nhu Cầu Nước Tưới</span>
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { label: 'Ít tưới', val: 'LOW' },
                    { label: 'Vừa phải', val: 'MEDIUM' },
                    { label: 'Tưới đều', val: 'HIGH' },
                  ].map((item) => (
                    <button
                      key={item.val}
                      onClick={() => { setSelectedWater(selectedWater === item.val ? '' : item.val); setPage(1); }}
                      className={`py-1.5 px-2 text-center rounded-lg text-xs font-semibold border transition ${selectedWater === item.val ? 'bg-blue-50 text-blue-800 border-blue-300' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* PLACEMENT SPACE */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2 flex items-center space-x-1">
                  <Home className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Không Gian Đặt Cây</span>
                </label>
                <div className="space-y-1">
                  {[
                    { label: 'Tất cả vị trí', val: '' },
                    { label: 'Bàn làm việc / Văn phòng', val: 'DESK' },
                    { label: 'Phòng khách', val: 'LIVING_ROOM' },
                    { label: 'Ban công / Sân thượng', val: 'BALCONY' },
                    { label: 'Phòng ngủ (Ban đêm)', val: 'BEDROOM' },
                    { label: 'Sân vườn ngoài trời', val: 'OUTDOOR_GARDEN' },
                  ].map((item) => (
                    <button
                      key={item.val}
                      onClick={() => { setSelectedSpace(item.val); setPage(1); }}
                      className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-medium transition ${selectedSpace === item.val ? 'bg-emerald-50 text-[#2D5A27] font-bold border border-emerald-200' : 'text-slate-600 hover:bg-slate-50'}`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* PRICE RANGE */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                  Khoảng Giá
                </label>
                <div className="space-y-1">
                  {[
                    { label: 'Tất cả mức giá', val: '' },
                    { label: 'Dưới 200.000 đ', val: 'under_200k' },
                    { label: '200.000 đ - 500.000 đ', val: '200k_500k' },
                    { label: 'Trên 500.000 đ', val: 'above_500k' },
                  ].map((item) => (
                    <button
                      key={item.val}
                      onClick={() => { setPriceRange(item.val); setPage(1); }}
                      className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-medium transition ${priceRange === item.val ? 'bg-slate-100 text-slate-900 font-bold' : 'text-slate-600 hover:bg-slate-50'}`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </aside>

          {/* MAIN CATALOG AREA */}
          <main className="lg:col-span-3 space-y-6">
            {/* TOOLBAR */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="text-xs font-semibold text-slate-600">
                Tìm thấy <span className="font-bold text-[#2D5A27]">{totalItems}</span> chậu cây cảnh phù hợp
              </div>

              <div className="flex items-center space-x-2 text-xs">
                <span className="text-slate-500 font-medium">Sắp xếp theo:</span>
                <select
                  value={sort}
                  onChange={(e) => { setSort(e.target.value); setPage(1); }}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-[#2D5A27] bg-white cursor-pointer"
                >
                  <option value="latest">Mới cập nhật</option>
                  <option value="popular">Bán chạy nhất</option>
                  <option value="price_asc">Giá: Thấp đến Cao</option>
                  <option value="price_desc">Giá: Cao đến Thấp</option>
                </select>
              </div>
            </div>

            {/* PRODUCT GRID */}
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="bg-white rounded-2xl p-4 border border-slate-200 animate-pulse space-y-4">
                    <div className="aspect-square bg-slate-200 rounded-xl" />
                    <div className="h-4 bg-slate-200 rounded w-3/4" />
                    <div className="h-3 bg-slate-200 rounded w-1/2" />
                    <div className="h-6 bg-slate-200 rounded w-1/3" />
                  </div>
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 shadow-sm space-y-4">
                <div className="w-16 h-16 bg-emerald-50 text-[#2D5A27] rounded-full flex items-center justify-center mx-auto text-2xl font-bold">
                  🪴
                </div>
                <h3 className="text-lg font-bold text-slate-900">Không tìm thấy cây cảnh phù hợp</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Thử xóa bớt các điều kiện lọc ánh sáng hoặc khoảng giá để khám phá nhiều giống cây khác của Mộc Viên nhé.
                </p>
                <button
                  onClick={handleResetFilters}
                  className="px-5 py-2.5 rounded-xl bg-[#2D5A27] hover:bg-emerald-800 text-white font-bold text-xs shadow transition"
                >
                  Xóa tất cả bộ lọc
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.map((plant) => {
                  const mainImage = plant.images?.[0]?.imageUrl || 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=600';
                  const wishlisted = isWishlisted(plant.id);

                  return (
                    <div 
                      key={plant.id}
                      className="bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-xl transition group flex flex-col justify-between"
                    >
                      <div>
                        {/* IMAGE & WISHLIST */}
                        <div className="relative aspect-square overflow-hidden bg-slate-100">
                          <Link href={`/products/${plant.slug}`} className="block relative w-full h-full cursor-pointer">
                            <Image
                              src={mainImage}
                              alt={plant.name}
                              fill
                              className="object-cover group-hover:scale-105 transition duration-500"
                            />
                          </Link>
                          {plant.salePrice && (
                            <span className="absolute top-3 left-3 bg-red-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-md shadow pointer-events-none">
                              Giảm giá
                            </span>
                          )}
                          <button
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              toggleWishlist(plant);
                            }}
                            className={`absolute top-3 right-3 p-2 rounded-full shadow transition z-10 ${wishlisted ? 'bg-red-50 text-red-500' : 'bg-white/90 text-slate-400 hover:text-red-500'}`}
                            title={wishlisted ? 'Bỏ yêu thích' : 'Thêm vào yêu thích'}
                          >
                            <Heart className={`w-4 h-4 ${wishlisted ? 'fill-red-500 text-red-500' : ''}`} />
                          </button>
                        </div>

                        {/* INFO - Bấm vào khoảng chữ để vào trang chi tiết */}
                        <Link href={`/products/${plant.slug}`} className="block p-4 space-y-2 group/link cursor-pointer">
                          <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                            {plant.category?.name}
                          </div>
                          <h3 className="font-bold text-slate-900 text-sm group-hover/link:text-[#2D5A27] group-hover:text-[#2D5A27] transition line-clamp-1">
                            {plant.name}
                          </h3>

                          {/* ATTRIBUTE TAGS */}
                          <div className="flex flex-wrap gap-1 pt-1">
                            {plant.attributes?.lightRequirement && (
                              <span className="text-[10px] bg-amber-50 text-amber-700 px-1.5 py-0.5 rounded border border-amber-200 flex items-center space-x-0.5">
                                <Sun className="w-2.5 h-2.5" />
                                <span>{plant.attributes.lightRequirement}</span>
                              </span>
                            )}
                            {plant.attributes?.waterNeed && (
                              <span className="text-[10px] bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded border border-blue-200 flex items-center space-x-0.5">
                                <Droplet className="w-2.5 h-2.5" />
                                <span>{plant.attributes.waterNeed}</span>
                              </span>
                            )}
                          </div>
                        </Link>
                      </div>

                      {/* PRICE & BUTTON */}
                      <div className="p-4 pt-0 border-t border-slate-100 mt-2 flex items-center justify-between">
                        <div>
                          <div className="text-sm font-extrabold text-[#2D5A27]">
                            {Number(plant.salePrice || plant.originalPrice).toLocaleString()} đ
                          </div>
                          {plant.salePrice && (
                            <div className="text-[11px] text-slate-400 line-through">
                              {Number(plant.originalPrice).toLocaleString()} đ
                            </div>
                          )}
                        </div>

                        <Link
                          href={`/products/${plant.slug}`}
                          className="px-3 py-1.5 rounded-lg bg-emerald-50 text-[#2D5A27] hover:bg-[#2D5A27] hover:text-white text-xs font-bold transition"
                        >
                          Xem chi tiết
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* PAGINATION */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center space-x-2 pt-6">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 transition"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-xs font-bold text-slate-700 px-4">
                  Trang {page} / {totalPages}
                </span>
                <button
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 transition"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </main>
        </div>
      </div>

      <Footer />
    </div>
  );
}

