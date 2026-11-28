'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ProductReviews from '@/components/ProductReviews';
import apiClient from '@/lib/api-client';
import { tracker } from '@/lib/tracker';
import { useWishlistStore } from '@/store/wishlist-store';
import { useCartStore } from '@/store/cart-store';
import { Product } from '@/types';
import { 
  Sun, 
  Droplet, 
  Home, 
  Sparkles, 
  Heart, 
  ShoppingCart, 
  ShieldCheck, 
  Truck, 
  RotateCcw, 
  ChevronRight, 
  Check, 
  Star,
  Info,
  BookOpen
} from 'lucide-react';

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params?.slug as string;

  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState<string>('');
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'desc' | 'care' | 'reviews'>('desc');

  const { toggleWishlist, isWishlisted } = useWishlistStore();
  const { addToCart } = useCartStore();

  useEffect(() => {
    async function loadProduct() {
      if (!slug) return;
      setLoading(true);
      try {
        const res: any = await apiClient.get(`/products/${slug}`);
        const prodData = res.data;
        setProduct(prodData);
        setSelectedImage(prodData.images?.[0]?.imageUrl || 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=600');
        tracker.trackViewProduct(prodData.id, prodData.name);

        // Load Item-to-Item similar plants using Cosine Similarity
        try {
          const simRes = await fetch(`http://localhost:5000/api/recommendations/similar/${prodData.id}?topN=4`);
          const simData = await simRes.json();
          if (simData.success && simData.data && simData.data.length > 0) {
            setRelatedProducts(simData.data);
          } else if (prodData.categoryId) {
            const relRes: any = await apiClient.get(`/products?category_id=${prodData.categoryId}&limit=4`);
            setRelatedProducts((relRes.data || []).filter((p: Product) => p.id !== prodData.id));
          }
        } catch (e) {
          if (prodData.categoryId) {
            const relRes: any = await apiClient.get(`/products?category_id=${prodData.categoryId}&limit=4`);
            setRelatedProducts((relRes.data || []).filter((p: Product) => p.id !== prodData.id));
          }
        }
      } catch (err) {
        console.error('Lỗi tải chi tiết cây cảnh:', err);
      } finally {
        setLoading(false);
      }
    }
    loadProduct();
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F9FBF8] flex flex-col">
        <Header />
        <div className="max-w-7xl mx-auto px-4 py-20 text-center flex-1">
          <div className="w-12 h-12 border-4 border-[#2D5A27] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-sm font-semibold text-slate-600">Đang nạp thông tin cây cảnh Mộc Viên...</p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-[#F9FBF8] flex flex-col">
        <Header />
        <div className="max-w-7xl mx-auto px-4 py-20 text-center flex-1 space-y-4">
          <h2 className="text-2xl font-bold text-slate-900">Không tìm thấy cây cảnh</h2>
          <p className="text-sm text-slate-500">Cây cảnh này có thể đã ngừng kinh doanh hoặc đường dẫn không đúng.</p>
          <Link
            href="/products"
            className="inline-block px-6 py-3 rounded-xl bg-[#2D5A27] text-white font-bold text-sm shadow hover:bg-emerald-800 transition"
          >
            Về danh mục cây cảnh
          </Link>
        </div>
      </div>
    );
  }

  const wishlisted = isWishlisted(product.id);
  const images = product.images && product.images.length > 0
    ? product.images.map((img) => img.imageUrl)
    : [selectedImage];

  return (
    <div className="min-h-screen flex flex-col bg-[#F9FBF8]">
      <Header />

      {/* BREADCRUMB */}
      <div className="bg-white border-b border-slate-100 py-3.5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center space-x-2 text-xs text-slate-500">
          <Link href="/" className="hover:text-[#2D5A27]">Trang chủ</Link>
          <ChevronRight className="w-3 h-3 text-slate-400" />
          <Link href="/products" className="hover:text-[#2D5A27]">Cây cảnh</Link>
          <ChevronRight className="w-3 h-3 text-slate-400" />
          <span className="font-semibold text-slate-800 truncate">{product.name}</span>
        </div>
      </div>

      {/* MAIN PRODUCT DETAIL */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 w-full space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* LEFT: IMAGE GALLERY */}
          <div className="lg:col-span-6 space-y-4">
            <div className="relative aspect-square w-full rounded-3xl overflow-hidden bg-slate-100 border border-slate-200 shadow-md">
              <Image
                src={selectedImage}
                alt={product.name}
                fill
                priority
                className="object-cover"
              />
              <button
                onClick={() => {
                  toggleWishlist(product);
                  tracker.trackAddToWishlist(product.id);
                }}
                className={`absolute top-4 right-4 p-3 rounded-full shadow-lg transition ${wishlisted ? 'bg-red-50 text-red-500' : 'bg-white/95 text-slate-400 hover:text-red-500'}`}
                title={wishlisted ? 'Bỏ yêu thích' : 'Thêm vào danh sách yêu thích'}
              >
                <Heart className={`w-5 h-5 ${wishlisted ? 'fill-red-500 text-red-500' : ''}`} />
              </button>
            </div>

            {/* THUMBNAILS */}
            {images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-2">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(img)}
                    className={`relative w-20 h-20 rounded-2xl overflow-hidden flex-shrink-0 border-2 transition ${selectedImage === img ? 'border-[#2D5A27] shadow' : 'border-transparent opacity-70 hover:opacity-100'}`}
                  >
                    <Image src={img} alt={`Thumb ${idx}`} fill className="object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* RIGHT: COMMERCIAL & ATTRIBUTES INFO */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <div className="inline-block text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200 mb-2">
                {product.category?.name || 'Cây Cảnh'}
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                {product.name}
              </h1>
              <div className="flex items-center space-x-4 mt-2 text-xs text-slate-500">
                <span>Mã SKU: <strong className="font-mono text-slate-700">{product.sku}</strong></span>
                <span>•</span>
                <span className="flex items-center text-amber-500">
                  <Star className="w-3.5 h-3.5 fill-amber-400 mr-1" />
                  <strong className="text-slate-800">5.0</strong> (12 đánh giá)
                </span>
                <span>•</span>
                <span className={`font-semibold ${product.stockQuantity > 0 ? 'text-emerald-700' : 'text-red-600'}`}>
                  {product.stockQuantity > 0 ? `Còn hàng (${product.stockQuantity} chậu)` : 'Tạm hết hàng'}
                </span>
              </div>
            </div>

            {/* PRICE */}
            <div className="p-4 bg-emerald-50/50 rounded-2xl border border-emerald-100 flex items-baseline space-x-3">
              <span className="text-3xl font-extrabold text-[#2D5A27]">
                {Number(product.salePrice || product.originalPrice).toLocaleString()} đ
              </span>
              {product.salePrice && (
                <>
                  <span className="text-base text-slate-400 line-through">
                    {Number(product.originalPrice).toLocaleString()} đ
                  </span>
                  <span className="text-xs bg-red-600 text-white font-bold px-2 py-0.5 rounded-md">
                    Tiết kiệm {Number(Number(product.originalPrice) - Number(product.salePrice)).toLocaleString()} đ
                  </span>
                </>
              )}
            </div>

            {/* SHORT DESC */}
            {product.shortDesc && (
              <p className="text-sm text-slate-600 leading-relaxed">
                {product.shortDesc}
              </p>
            )}

            {/* ECOLOGICAL ATTRIBUTES INFOGRAPHIC GRID */}
            {product.attributes && (
              <div className="space-y-3 pt-2">
                <div className="flex items-center space-x-1.5 text-xs font-bold uppercase tracking-wider text-slate-700">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  <span>Đặc Tính Sinh Thái & Môi Trường Sống</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {/* LIGHT */}
                  <div className="p-3 bg-amber-50/80 rounded-2xl border border-amber-200/80 text-center space-y-1">
                    <Sun className="w-5 h-5 mx-auto text-amber-600" />
                    <div className="text-[10px] uppercase font-bold text-amber-800">Ánh Sáng</div>
                    <div className="text-xs font-extrabold text-slate-800 truncate">{product.attributes.lightRequirement}</div>
                  </div>

                  {/* WATER */}
                  <div className="p-3 bg-blue-50/80 rounded-2xl border border-blue-200/80 text-center space-y-1">
                    <Droplet className="w-5 h-5 mx-auto text-blue-600" />
                    <div className="text-[10px] uppercase font-bold text-blue-800">Tưới Nước</div>
                    <div className="text-xs font-extrabold text-slate-800 truncate">{product.attributes.waterNeed}</div>
                  </div>

                  {/* SPACE */}
                  <div className="p-3 bg-emerald-50/80 rounded-2xl border border-emerald-200/80 text-center space-y-1">
                    <Home className="w-5 h-5 mx-auto text-emerald-600" />
                    <div className="text-[10px] uppercase font-bold text-emerald-800">Không Gian</div>
                    <div className="text-xs font-extrabold text-slate-800 truncate">{product.attributes.placementSpace}</div>
                  </div>

                  {/* CARE */}
                  <div className="p-3 bg-purple-50/80 rounded-2xl border border-purple-200/80 text-center space-y-1">
                    <div className="text-base leading-none">🪴</div>
                    <div className="text-[10px] uppercase font-bold text-purple-800">Độ Khó</div>
                    <div className="text-xs font-extrabold text-slate-800 truncate">{product.attributes.careDifficulty}</div>
                  </div>
                </div>

                {/* EXTRA BADGES */}
                <div className="flex flex-wrap gap-2 pt-1">
                  {product.attributes.isAirPurifying && (
                    <span className="text-xs bg-emerald-100 text-emerald-900 font-semibold px-3 py-1 rounded-full flex items-center space-x-1">
                      <Check className="w-3.5 h-3.5 text-emerald-700" />
                      <span>Thanh lọc không khí NASA</span>
                    </span>
                  )}
                  {product.attributes.isPetFriendly && (
                    <span className="text-xs bg-amber-100 text-amber-900 font-semibold px-3 py-1 rounded-full flex items-center space-x-1">
                      <Check className="w-3.5 h-3.5 text-amber-700" />
                      <span>An toàn cho thú cưng</span>
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* QUANTITY & ACTIONS */}
            <div className="pt-4 border-t border-slate-200 space-y-4">
              <div className="flex items-center space-x-4">
                <span className="text-xs font-bold text-slate-700">Số lượng:</span>
                <div className="flex items-center border border-slate-200 rounded-xl bg-white shadow-sm">
                  <button
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="px-3.5 py-2 text-slate-600 hover:text-black font-bold text-sm"
                  >
                    -
                  </button>
                  <span className="px-4 py-2 font-bold text-sm text-slate-900">{quantity}</span>
                  <button
                    onClick={() => setQuantity((q) => Math.min(product.stockQuantity, q + 1))}
                    className="px-3.5 py-2 text-slate-600 hover:text-black font-bold text-sm"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={() => {
                    addToCart(product.id, quantity);
                    tracker.trackAddToCart(product.id, quantity);
                  }}
                  className="flex-1 py-3.5 px-6 rounded-2xl bg-[#2D5A27] hover:bg-emerald-800 text-white font-bold text-sm shadow-lg shadow-emerald-900/10 flex items-center justify-center space-x-2 transition cursor-pointer"
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span>Thêm Vào Giỏ Hàng</span>
                </button>
                <button
                  onClick={async () => {
                    await addToCart(product.id, quantity);
                    tracker.trackAddToCart(product.id, quantity);
                    router.push('/cart');
                  }}
                  className="py-3.5 px-6 rounded-2xl bg-emerald-100 hover:bg-emerald-200 text-[#2D5A27] font-bold text-sm transition cursor-pointer"
                >
                  Mua Ngay
                </button>
              </div>
            </div>

            {/* GUARANTEE BOX */}
            <div className="grid grid-cols-2 gap-3 pt-3 text-xs text-slate-600">
              <div className="flex items-center space-x-2 p-2.5 rounded-xl bg-white border border-slate-200">
                <Truck className="w-4 h-4 text-emerald-700" />
                <span>Giao hàng đóng thùng an toàn</span>
              </div>
              <div className="flex items-center space-x-2 p-2.5 rounded-xl bg-white border border-slate-200">
                <ShieldCheck className="w-4 h-4 text-emerald-700" />
                <span>Bảo hành sống khỏe 30 ngày</span>
              </div>
            </div>
          </div>
        </div>

        {/* TABS DETAILS SECTION */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden p-6 sm:p-8 space-y-6">
          <div className="flex border-b border-slate-200 space-x-6 text-sm font-bold">
            <button
              onClick={() => setActiveTab('desc')}
              className={`pb-4 transition border-b-2 ${activeTab === 'desc' ? 'border-[#2D5A27] text-[#2D5A27]' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
            >
              Giới Thiệu & Ý Nghĩa
            </button>
            <button
              onClick={() => setActiveTab('care')}
              className={`pb-4 transition border-b-2 flex items-center space-x-1.5 ${activeTab === 'care' ? 'border-[#2D5A27] text-[#2D5A27]' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
            >
              <BookOpen className="w-4 h-4" />
              <span>Cẩm Nang Hướng Dẫn Chăm Sóc</span>
            </button>
            <button
              onClick={() => setActiveTab('reviews')}
              className={`pb-4 transition border-b-2 ${activeTab === 'reviews' ? 'border-[#2D5A27] text-[#2D5A27]' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
            >
              Đánh Giá Của Khách Hàng (12)
            </button>
          </div>

          {activeTab === 'desc' && (
            <div className="text-slate-700 text-sm leading-relaxed space-y-4 max-w-3xl">
              <p>{product.description || 'Chưa có mô tả chi tiết cho loại cây cảnh này.'}</p>
              <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100">
                <h4 className="font-bold text-[#2D5A27] mb-1">Môi trường sống lý tưởng:</h4>
                <p className="text-xs text-slate-600">{product.attributes?.environment || 'Thích hợp điều kiện khí hậu nhiệt đới gió mùa tại Việt Nam.'}</p>
              </div>
            </div>
          )}

          {activeTab === 'care' && (
            <div className="space-y-4 max-w-3xl text-sm text-slate-700">
              <div className="p-5 bg-amber-50/60 rounded-2xl border border-amber-200/80 space-y-2">
                <h4 className="font-bold text-amber-900 flex items-center space-x-2">
                  <Info className="w-4 h-4 text-amber-700" />
                  <span>Lịch Tưới & Ánh Sáng Định Kỳ:</span>
                </h4>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {product.attributes?.careInstructions || 'Tưới nước khi đất bề mặt khô 2cm. Định kỳ lau bụi mặt lá 1 lần/tuần để cây hấp thụ ánh sáng và quang hợp tốt nhất.'}
                </p>
                {product.attributes?.temperatureRange && (
                  <p className="text-xs text-slate-600 font-semibold pt-1">
                    Nhiệt độ tối ưu: {product.attributes.temperatureRange}
                  </p>
                )}
              </div>
            </div>
          )}

          {activeTab === 'reviews' && (
            <ProductReviews productId={product.id} />
          )}
        </div>

        {/* RELATED PLANTS SECTION (ITEM-TO-ITEM COSINE SIMILARITY) */}
        {relatedProducts.length > 0 && (
          <div className="space-y-6 pt-6 border-t border-slate-100">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Item-to-Item Cosine Similarity</span>
                </span>
                <h3 className="text-2xl font-bold text-slate-900 tracking-tight mt-1">
                  Cây Cảnh Có Đặc Tính Sinh Thái Tương Tự
                </h3>
                <p className="text-xs text-slate-500">
                  Đề xuất dựa trên sự tương đồng về nhu cầu ánh sáng, nước và không gian sống
                </p>
              </div>
              <Link href="/products" className="text-xs font-bold text-[#2D5A27] hover:underline">
                Xem tất cả cây cảnh &rarr;
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.map((relPlant: any) => {
                const img = relPlant.thumbnail || relPlant.images?.[0]?.imageUrl || 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=400';
                return (
                  <Link
                    key={relPlant.id}
                    href={`/products/${relPlant.slug}`}
                    className="bg-white rounded-3xl overflow-hidden border border-slate-200 shadow-xs hover:shadow-xl transition-all duration-300 group flex flex-col justify-between"
                  >
                    <div className="relative aspect-square overflow-hidden bg-slate-100">
                      <Image
                        src={img}
                        alt={relPlant.name}
                        fill
                        className="object-cover group-hover:scale-105 transition duration-500"
                      />
                      {relPlant.matchPercentage && (
                        <div className="absolute top-3 left-3 px-2.5 py-1 bg-[#2D5A27] text-white text-[11px] font-bold rounded-full shadow-md">
                          {relPlant.matchPercentage}% Tương đồng
                        </div>
                      )}
                    </div>
                    <div className="p-4 space-y-1">
                      <h4 className="font-bold text-slate-900 text-sm group-hover:text-[#2D5A27] transition line-clamp-1">
                        {relPlant.name}
                      </h4>
                      <div className="text-xs font-extrabold text-[#2D5A27]">
                        {Number(relPlant.salePrice || relPlant.price || relPlant.originalPrice).toLocaleString('vi-VN')}₫
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

