'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useCartStore } from '@/store/cart-store';
import { useAuthStore } from '@/store/auth-store';
import apiClient from '@/lib/api-client';
import { 
  ShieldCheck, 
  MapPin, 
  CreditCard, 
  Banknote, 
  QrCode, 
  AlertCircle, 
  Truck, 
  ArrowRight,
  CheckCircle2
} from 'lucide-react';

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotal, fetchCart, clearCart } = useCartStore();
  const { user, isAuthenticated, fetchMe } = useAuthStore();

  const [recipientName, setRecipientName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'COD' | 'BANK_TRANSFER'>('BANK_TRANSFER');
  const [note, setNote] = useState('');
  
  const [couponCode, setCouponCode] = useState<string | null>(null);
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [addresses, setAddresses] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchMe();
    fetchCart();

    // Lấy coupon đã áp dụng từ trang giỏ hàng (nếu có)
    if (typeof window !== 'undefined') {
      const savedCoupon = sessionStorage.getItem('mocvien_checkout_coupon');
      if (savedCoupon) {
        setCouponCode(savedCoupon);
      }
    }

    // Nạp sổ địa chỉ nếu đã đăng nhập
    async function loadAddresses() {
      try {
        const res: any = await apiClient.get('/users/addresses');
        const list = res.data || [];
        setAddresses(list);
        const def = list.find((a: any) => a.isDefault) || list[0];
        if (def) {
          setRecipientName(def.recipientName);
          setPhoneNumber(def.phoneNumber);
          setShippingAddress(`${def.streetAddress}, ${def.ward}, ${def.district}, ${def.province}`);
        }
      } catch (err) {
        // Khách chưa có địa chỉ sẵn
      }
    }
    loadAddresses();
  }, []);

  // Tự động điền thông tin người dùng nếu form trống
  useEffect(() => {
    if (user) {
      if (!recipientName && user.fullName) setRecipientName(user.fullName);
      if (!phoneNumber && user.phoneNumber) setPhoneNumber(user.phoneNumber);
    }
  }, [user]);

  // Kiểm tra mã giảm giá với subtotal
  useEffect(() => {
    async function revalidateCoupon() {
      if (!couponCode || subtotal === 0) return;
      try {
        const res: any = await apiClient.post('/coupons/validate', {
          code: couponCode,
          subtotal,
        });
        setCouponDiscount(res.data?.discountAmount || 0);
      } catch (err) {
        setCouponDiscount(0);
      }
    }
    revalidateCoupon();
  }, [couponCode, subtotal]);

  const shippingFee = subtotal >= 500000 || subtotal === 0 ? 0 : 30000;
  const finalTotal = Math.max(0, subtotal - couponDiscount + shippingFee);

  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (items.length === 0) {
      setError('Giỏ hàng của bạn đang trống');
      return;
    }

    if (!recipientName.trim() || !phoneNumber.trim() || !shippingAddress.trim()) {
      setError('Vui lòng điền đầy đủ thông tin giao nhận hàng');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        recipientName,
        phoneNumber,
        shippingAddress,
        paymentMethod,
        couponCode: couponCode || null,
        note: note || null,
      };

      const res: any = await apiClient.post('/orders', payload);
      const createdOrder = res.data;

      // Xóa giỏ hàng trên giao diện và session coupon
      await fetchCart();
      if (typeof window !== 'undefined') {
        sessionStorage.removeItem('mocvien_checkout_coupon');
      }

      // Điều hướng đến trang Đặt hàng thành công
      router.push(`/checkout/success/${createdOrder.orderCode}`);
    } catch (err: any) {
      setError(err.message || 'Đặt hàng không thành công. Vui lòng thử lại');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F9FBF8]">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 w-full space-y-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Xác Nhận & Đặt Hàng Cây Cảnh
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Vui lòng kiểm tra kỹ địa chỉ nhận hàng và lựa chọn phương thức thanh toán phù hợp.
          </p>
        </div>

        {error && (
          <div className="flex items-center space-x-2 p-4 bg-red-50 text-red-700 text-sm rounded-2xl border border-red-200">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleCreateOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* LEFT: SHIPPING & PAYMENT */}
          <div className="lg:col-span-7 space-y-6">
            {/* 1. SHIPPING INFO */}
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center space-x-2 font-bold text-slate-900 text-base pb-3 border-b border-slate-100">
                <MapPin className="w-4 h-4 text-[#2D5A27]" />
                <span>1. Thông Tin Nhận Hàng</span>
              </div>

              {/* Sổ địa chỉ mẫu (nếu có) */}
              {addresses.length > 0 && (
                <div className="space-y-2">
                  <span className="text-xs font-bold uppercase text-slate-600">Chọn từ sổ địa chỉ:</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {addresses.map((addr) => (
                      <button
                        type="button"
                        key={addr.id}
                        onClick={() => {
                          setRecipientName(addr.recipientName);
                          setPhoneNumber(addr.phoneNumber);
                          setShippingAddress(`${addr.streetAddress}, ${addr.ward}, ${addr.district}, ${addr.province}`);
                        }}
                        className="text-left p-3 rounded-xl border border-slate-200 text-xs hover:border-[#2D5A27] hover:bg-emerald-50/50 transition"
                      >
                        <div className="font-bold text-slate-900">{addr.recipientName} ({addr.phoneNumber})</div>
                        <div className="text-slate-500 truncate">{addr.streetAddress}, {addr.ward}</div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Họ và tên người nhận *
                  </label>
                  <input
                    type="text"
                    required
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    placeholder="vd: Phạm Văn Lực"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2D5A27]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Số điện thoại liên hệ *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="vd: 0987654321"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2D5A27]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Địa chỉ giao hàng chi tiết (Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành) *
                </label>
                <textarea
                  rows={2}
                  required
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder="vd: Số 123 Cầu Giấy, Dịch Vọng, Cầu Giấy, Hà Nội"
                  className="w-full px-4 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2D5A27]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Ghi chú cho Shipper / Mộc Viên (Tùy chọn)
                </label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="vd: Giao giờ hành chính, gọi trước 15 phút..."
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2D5A27]"
                />
              </div>
            </div>

            {/* 2. PAYMENT METHOD SELECTION */}
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center space-x-2 font-bold text-slate-900 text-base pb-3 border-b border-slate-100">
                <CreditCard className="w-4 h-4 text-[#2D5A27]" />
                <span>2. Phương Thức Thanh Toán</span>
              </div>

              <div className="space-y-3">
                {/* OPTION: VIETQR BANK TRANSFER */}
                <label
                  onClick={() => setPaymentMethod('BANK_TRANSFER')}
                  className={`flex items-start space-x-4 p-4 rounded-2xl border-2 transition cursor-pointer ${paymentMethod === 'BANK_TRANSFER' ? 'border-[#2D5A27] bg-emerald-50/40 shadow-sm' : 'border-slate-200 hover:border-slate-300'}`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === 'BANK_TRANSFER'}
                    onChange={() => setPaymentMethod('BANK_TRANSFER')}
                    className="mt-1 text-[#2D5A27] focus:ring-[#2D5A27]"
                  />
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center space-x-2 font-bold text-slate-900 text-sm">
                      <QrCode className="w-4 h-4 text-emerald-700" />
                      <span>Chuyển Khoản Ngân Hàng (Quét mã VietQR Tự Động)</span>
                      <span className="text-[10px] bg-emerald-600 text-white font-bold px-2 py-0.5 rounded-full">Khuyên dùng</span>
                    </div>
                    <p className="text-xs text-slate-500">
                      Mã QR hiển thị ngay sau khi xác nhận đơn, tự động khớp số tiền và mã đơn. Xác nhận nhanh trong 5-10 phút.
                    </p>
                  </div>
                </label>

                {/* OPTION: COD */}
                <label
                  onClick={() => setPaymentMethod('COD')}
                  className={`flex items-start space-x-4 p-4 rounded-2xl border-2 transition cursor-pointer ${paymentMethod === 'COD' ? 'border-[#2D5A27] bg-emerald-50/40 shadow-sm' : 'border-slate-200 hover:border-slate-300'}`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === 'COD'}
                    onChange={() => setPaymentMethod('COD')}
                    className="mt-1 text-[#2D5A27] focus:ring-[#2D5A27]"
                  />
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center space-x-2 font-bold text-slate-900 text-sm">
                      <Banknote className="w-4 h-4 text-emerald-700" />
                      <span>Thanh Toán Tiền Mặt Khi Nhận Hàng (COD)</span>
                    </div>
                    <p className="text-xs text-slate-500">
                      Bạn thanh toán bằng tiền mặt cho nhân viên giao hàng sau khi kiểm tra cây cảnh còn nguyên vẹn.
                    </p>
                  </div>
                </label>
              </div>
            </div>
          </div>

          {/* RIGHT: ORDER SUMMARY */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
              <h3 className="font-bold text-slate-900 text-base pb-3 border-b border-slate-100">
                Đơn Hàng ({items.length} loại cây)
              </h3>

              {/* ITEMS REVIEW */}
              <div className="space-y-3 max-h-60 overflow-y-auto pr-1 divide-y divide-slate-100">
                {items.map((it) => (
                  <div key={it.id} className="pt-3 first:pt-0 flex items-center justify-between text-xs">
                    <div className="flex items-center space-x-3">
                      <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-slate-100 flex-shrink-0 border border-slate-200">
                        <Image src={it.imageUrl || 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=100'} alt={it.productName} fill className="object-cover" />
                      </div>
                      <div>
                        <div className="font-bold text-slate-900 line-clamp-1">{it.productName}</div>
                        <div className="text-slate-400">Số lượng: <strong>x{it.quantity}</strong></div>
                      </div>
                    </div>
                    <div className="font-extrabold text-slate-900 text-right">
                      {it.itemTotal.toLocaleString()} đ
                    </div>
                  </div>
                ))}
              </div>

              {/* PRICE CALCULATION */}
              <div className="space-y-3 text-xs pt-4 border-t border-slate-200">
                <div className="flex justify-between text-slate-600">
                  <span>Tạm tính:</span>
                  <span className="font-bold text-slate-800">{subtotal.toLocaleString()} đ</span>
                </div>

                {couponDiscount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Mã giảm giá ({couponCode}):</span>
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

              {/* SUBMIT BUTTON */}
              <button
                type="submit"
                disabled={loading || items.length === 0}
                className="w-full py-4 rounded-2xl bg-[#2D5A27] hover:bg-emerald-800 text-white font-bold text-sm shadow-xl shadow-emerald-900/10 flex items-center justify-center space-x-2 transition disabled:opacity-50 cursor-pointer"
              >
                <span>{loading ? 'Đang tạo giao dịch...' : 'Xác Nhận Đặt Hàng Ngay'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="p-3 bg-slate-50 rounded-xl text-[11px] text-slate-500 space-y-1">
                <div className="flex items-center space-x-1.5 font-bold text-slate-700">
                  <ShieldCheck className="w-4 h-4 text-emerald-700" />
                  <span>Bảo toàn giao dịch cơ sở dữ liệu (ACID Transaction)</span>
                </div>
                <p>Số lượng tồn kho được tự động cập nhật nguyên tử ngay khi bạn bấm xác nhận.</p>
              </div>
            </div>
          </div>
        </form>
      </main>

      <Footer />
    </div>
  );
}

