'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useCartStore } from '@/store/cart-store';
import apiClient from '@/lib/api-client';
import { tracker } from '@/lib/tracker';
import { 
  ShoppingCart, 
  Trash2, 
  ArrowRight, 
  Tag, 
  ShieldCheck, 
  Truck, 
  CheckCircle2, 
  AlertCircle,
  Sparkles,
  Plus
} from 'lucide-react';

export default function CartPage() {
  const router = useRouter();
  const { items, subtotal, totalQuantity, fetchCart, updateQuantity, removeItem, clearCart, addToCart, isLoading } = useCartStore();

  const [crossSell, setCrossSell] = useState<any[]>([]);
  const [couponCode, setCouponCode] = useState('');
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponError, setCouponError] = useState('');
  const [couponSuccess, setCouponSuccess] = useState('');

  useEffect(() => {
    fetchCart();
  }, []);

  useEffect(() => {
    if (items.length > 0) {
      const productIds = items.map((i) => i.productId);
      fetch('http://localhost:5000/api/recommendations/cart-cross-sell', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productIds, topN: 3 }),
      })
        .then((r) => r.json())
        .then((d) => {
          if (d.success && d.data) setCrossSell(d.data);
        })
        .catch(() => {});
    } else {
      setCrossSell([]);
    }
  }, [items]);

  // Tính phí ship (Miễn phí nếu đơn >= 500k, ngược lại 30k)
  const shippingFee = subtotal >= 500000 || subtotal === 0 ? 0 : 30000;
  const finalTotal = Math.max(0, subtotal - couponDiscount + shippingFee);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCode.trim()) return;

    setCouponLoading(true);
    setCouponError('');
    setCouponSuccess('');

    try {
      const res: any = await apiClient.post('/coupons/validate', {
        code: couponCode.trim().toUpperCase(),
        subtotal,
      });

      const data = res.data;
      setCouponDiscount(data.discountAmount);
      setAppliedCoupon(data.code);
      setCouponSuccess(`Áp dụng thành công mã ${data.code}: Giảm ${data.discountAmount.toLocaleString()} đ`);
    } catch (err: any) {
      setCouponError(err.message || 'Mã giảm giá không hợp lệ hoặc không đủ điều kiện');
      setCouponDiscount(0);
      setAppliedCoupon(null);
    } finally {
      setCouponLoading(false);
    }
  };

  const handleProceedToCheckout = () => {
    // Lưu coupon vào sessionStorage để trang checkout tự động áp dụng
    if (appliedCoupon && typeof window !== 'undefined') {
      sessionStorage.setItem('mocvien_checkout_coupon', appliedCoupon);
    } else if (typeof window !== 'undefined') {
      sessionStorage.removeItem('mocvien_checkout_coupon');
    }
    router.push('/checkout');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F9FBF8]">
      <Header />

      {/* TOP BANNER */}
      <section className="bg-gradient-to-r from-[#2D5A27] via-emerald-800 to-[#1d361b] py-10 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-2">
          <div className="inline-flex items-center space-x-2 px-3 py-1 bg-white/10 text-emerald-200 text-xs rounded-full font-semibold backdrop-blur-sm">
            <ShoppingCart className="w-3.5 h-3.5" />
            <span>Giỏ Hàng Mua Sắm</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight">
            Giỏ Hàng Của Bạn
          </h1>
          <p className="text-emerald-100 text-xs sm:text-sm">
            Kiểm tra số lượng, áp dụng ưu đãi và tiến hành xác nhận đơn hàng cây cảnh.
          </p>
        </div>
      </section>

      {/* MAIN CONTENT */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 w-full">
        {items.length === 0 ? (
          <div className="bg-white rounded-3xl p-16 text-center border border-slate-200 shadow-sm max-w-lg mx-auto space-y-4 my-8">
            <div className="w-20 h-20 bg-emerald-50 text-[#2D5A27] rounded-full flex items-center justify-center mx-auto text-3xl font-bold">
              🪴
            </div>
            <h3 className="text-xl font-bold text-slate-900">Giỏ Hàng Của Bạn Đang Trống</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Bạn chưa thêm chậu cây nào vào giỏ hàng. Hãy khám phá ngay bộ sưu tập cây cảnh tuyển chọn của Mộc Viên nhé!
            </p>
            <Link
              href="/products"
              className="inline-flex items-center space-x-2 px-6 py-3 rounded-xl bg-[#2D5A27] hover:bg-emerald-800 text-white font-bold text-xs shadow-md transition"
            >
              <span>Khám Phá Cây Cảnh Ngay</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* ITEMS LIST */}
            <div className="lg:col-span-8 space-y-4">
              <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-5 border-b border-slate-100 flex items-center justify-between">
                  <h2 className="font-bold text-slate-900 text-base">
                    Danh Sách Cây Cảnh ({totalQuantity} chậu)
                  </h2>
                  <button
                    onClick={clearCart}
                    className="text-xs text-red-600 hover:underline font-semibold"
                  >
                    Xóa tất cả
                  </button>
                </div>

                <div className="divide-y divide-slate-100">
                  {items.map((item) => (
                    <div key={item.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/60 transition">
                      {/* PRODUCT INFO */}
                      <div className="flex items-center space-x-4">
                        <div className="relative w-20 h-20 rounded-2xl overflow-hidden bg-slate-100 flex-shrink-0 border border-slate-200">
                          <Image
                            src={item.imageUrl || 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=200'}
                            alt={item.productName}
                            fill
                            className="object-cover"
                          />
                        </div>
                        <div className="space-y-1">
                          <Link href={`/products/${item.slug}`} className="font-bold text-slate-900 text-sm hover:text-[#2D5A27] transition">
                            {item.productName}
                          </Link>
                          <div className="text-xs text-slate-400 font-mono">SKU: {item.sku}</div>
                          <div className="text-xs font-extrabold text-[#2D5A27]">
                            {item.currentPrice.toLocaleString()} đ
                          </div>
                        </div>
                      </div>

                      {/* QUANTITY & ACTIONS */}
                      <div className="flex items-center justify-between sm:justify-end space-x-6">
                        <div className="flex items-center border border-slate-200 rounded-xl bg-white shadow-sm">
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="px-3 py-1.5 text-slate-500 hover:text-black font-bold text-xs"
                          >
                            -
                          </button>
                          <span className="px-3 py-1.5 font-bold text-xs text-slate-800">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="px-3 py-1.5 text-slate-500 hover:text-black font-bold text-xs"
                          >
                            +
                          </button>
                        </div>

                        <div className="text-right">
                          <div className="text-sm font-extrabold text-slate-900">
                            {item.itemTotal.toLocaleString()} đ
                          </div>
                        </div>

                        <button
                          onClick={() => removeItem(item.id)}
                          className="p-2 text-slate-400 hover:text-red-600 rounded-lg transition"
                          title="Xóa mục này"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* SHIPPING POLICY CARD */}
              <div className="p-4 bg-emerald-50/70 rounded-2xl border border-emerald-100 flex items-center space-x-3 text-xs text-emerald-900">
                <Truck className="w-5 h-5 text-emerald-700 flex-shrink-0" />
                <div>
                  <strong>Chính sách giao hàng Mộc Viên:</strong> Miễn phí vận chuyển cho đơn hàng từ <strong>500.000 đ</strong> trở lên. Đóng thùng gỗ chống sốc an toàn.
                </div>
              </div>

              {/* AI CROSS-SELL COMPLEMENTARY PLANTS */}
              {crossSell.length > 0 && (
                <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-emerald-600 animate-pulse" />
                      <h4 className="font-bold text-slate-900 text-sm">Gợi Ý Kết Hợp Hoàn Hảo Cùng Giỏ Hàng</h4>
                    </div>
                    <span className="text-[10px] font-bold text-[#2D5A27] bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-100">
                      AI Cross-Sell
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {crossSell.map((prod) => (
                      <div key={prod.id} className="p-3 bg-slate-50/70 rounded-2xl border border-slate-100 flex flex-col justify-between space-y-2">
                        <div className="flex items-center gap-3">
                          <img src={prod.thumbnail} alt={prod.name} className="w-12 h-12 rounded-xl object-cover flex-shrink-0" />
                          <div className="min-w-0">
                            <h5 className="font-bold text-slate-800 text-xs truncate">{prod.name}</h5>
                            <p className="font-bold text-[#2D5A27] text-xs">{Number(prod.price).toLocaleString('vi-VN')}₫</p>
                          </div>
                        </div>
                        <button
                          onClick={() => {
                            addToCart(prod.id, 1);
                            tracker.trackAddToCart(prod.id, 1);
                          }}
                          className="w-full py-1.5 bg-[#2D5A27] hover:bg-[#23461f] text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1 transition"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Thêm vào đơn</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* ORDER SUMMARY */}
            <div className="lg:col-span-4 space-y-6">
              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-6">
                <h3 className="font-bold text-slate-900 text-base pb-3 border-b border-slate-100">
                  Tóm Tắt Đơn Hàng
                </h3>

                {/* COUPON INPUT */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2 flex items-center space-x-1">
                    <Tag className="w-3.5 h-3.5 text-emerald-700" />
                    <span>Mã Giảm Giá / Voucher</span>
                  </label>
                  <form onSubmit={handleApplyCoupon} className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Mã: MOCVIEN10, CHAOMOCVIEN"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                      className="flex-1 px-3.5 py-2 text-xs rounded-xl border border-slate-200 font-mono uppercase focus:outline-none focus:ring-2 focus:ring-[#2D5A27]"
                    />
                    <button
                      type="submit"
                      disabled={couponLoading}
                      className="px-4 py-2 bg-[#2D5A27] text-white font-bold text-xs rounded-xl hover:bg-emerald-800 transition disabled:opacity-50"
                    >
                      {couponLoading ? '...' : 'Áp dụng'}
                    </button>
                  </form>

                  {couponSuccess && (
                    <div className="mt-2 text-[11px] text-emerald-700 font-semibold flex items-center space-x-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{couponSuccess}</span>
                    </div>
                  )}

                  {couponError && (
                    <div className="mt-2 text-[11px] text-red-600 font-semibold flex items-center space-x-1">
                      <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                      <span>{couponError}</span>
                    </div>
                  )}
                </div>

                {/* PRICE BREAKDOWN */}
                <div className="space-y-3 text-xs pt-2 border-t border-slate-100">
                  <div className="flex justify-between text-slate-600">
                    <span>Tạm tính hàng:</span>
                    <span className="font-bold text-slate-800">{subtotal.toLocaleString()} đ</span>
                  </div>

                  {couponDiscount > 0 && (
                    <div className="flex justify-between text-emerald-700">
                      <span>Giảm giá ({appliedCoupon}):</span>
                      <span className="font-bold">-{couponDiscount.toLocaleString()} đ</span>
                    </div>
                  )}

                  <div className="flex justify-between text-slate-600">
                    <span>Phí vận chuyển:</span>
                    <span className="font-bold text-slate-800">
                      {shippingFee === 0 ? <span className="text-emerald-700 font-bold">Miễn phí</span> : `${shippingFee.toLocaleString()} đ`}
                    </span>
                  </div>

                  <div className="pt-3 border-t border-slate-200 flex justify-between items-baseline">
                    <span className="text-sm font-bold text-slate-900">Tổng thanh toán:</span>
                    <span className="text-2xl font-extrabold text-[#2D5A27]">
                      {finalTotal.toLocaleString()} đ
                    </span>
                  </div>
                </div>

                {/* CHECKOUT BUTTON */}
                <button
                  onClick={handleProceedToCheckout}
                  className="w-full py-4 rounded-2xl bg-[#2D5A27] hover:bg-emerald-800 text-white font-bold text-sm shadow-lg shadow-emerald-900/10 flex items-center justify-center space-x-2 transition cursor-pointer"
                >
                  <span>Tiến Hành Đặt Hàng</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <div className="text-center">
                  <Link href="/products" className="text-xs text-slate-500 hover:text-[#2D5A27] font-semibold hover:underline">
                    &larr; Tiếp tục chọn thêm cây cảnh
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

