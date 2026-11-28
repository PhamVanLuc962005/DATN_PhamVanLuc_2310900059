'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import apiClient from '@/lib/api-client';
import { tracker } from '@/lib/tracker';
import { 
  CheckCircle2, 
  QrCode, 
  Copy, 
  Check, 
  Package, 
  ArrowRight, 
  AlertCircle, 
  Clock 
} from 'lucide-react';

export default function OrderSuccessPage() {
  const params = useParams();
  const orderCode = params?.orderCode as string;

  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  useEffect(() => {
    async function loadOrder() {
      if (!orderCode) return;
      try {
        const res: any = await apiClient.get(`/orders/${orderCode}`);
        setOrder(res.data);
        tracker.logEvent('PURCHASE', {
          metadata: { orderCode, totalAmount: res.data?.totalAmount },
        });
      } catch (err) {
        console.error('Lỗi tải đơn hàng:', err);
      } finally {
        setLoading(false);
      }
    }
    loadOrder();
  }, [orderCode]);

  const handleCopy = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F9FBF8] flex flex-col">
        <Header />
        <div className="max-w-4xl mx-auto px-4 py-20 text-center flex-1">
          <div className="w-12 h-12 border-4 border-[#2D5A27] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-sm font-semibold text-slate-600">Đang tải thông tin đơn hàng...</p>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-[#F9FBF8] flex flex-col">
        <Header />
        <div className="max-w-4xl mx-auto px-4 py-20 text-center flex-1 space-y-4">
          <h2 className="text-2xl font-bold text-slate-900">Không tìm thấy mã đơn hàng</h2>
          <Link href="/products" className="inline-block px-6 py-3 rounded-xl bg-[#2D5A27] text-white font-bold text-sm">
            Về trang sản phẩm
          </Link>
        </div>
      </div>
    );
  }

  const isBankTransfer = order.paymentMethod === 'BANK_TRANSFER';

  return (
    <div className="min-h-screen flex flex-col bg-[#F9FBF8]">
      <Header />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex-1 w-full space-y-8">
        {/* SUCCESS BANNER */}
        <div className="bg-white p-8 sm:p-10 rounded-3xl border border-slate-200 shadow-md text-center space-y-4">
          <div className="w-16 h-16 bg-emerald-100 text-[#2D5A27] rounded-full flex items-center justify-center mx-auto shadow-inner">
            <CheckCircle2 className="w-10 h-10" />
          </div>

          <div className="space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">Giao dịch thành công</span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Cảm Ơn Bạn Đã Đặt Cây Cảnh Tại Mộc Viên!
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
              Đơn hàng của bạn đã được tiếp nhận an toàn trong hệ thống cơ sở dữ liệu.
            </p>
          </div>

          <div className="inline-block bg-slate-50 px-5 py-2.5 rounded-2xl border border-slate-200 text-xs text-slate-700 font-mono font-bold">
            Mã đơn hàng: <span className="text-[#2D5A27] text-sm">{order.orderCode}</span>
          </div>
        </div>

        {/* VIETQR PAYMENT BOX (IF BANK TRANSFER) */}
        {isBankTransfer && order.vietQr && (
          <div className="bg-white p-6 sm:p-8 rounded-3xl border-2 border-emerald-500 shadow-xl space-y-6">
            <div className="flex items-center space-x-3 pb-4 border-b border-slate-100">
              <div className="p-2.5 bg-emerald-100 text-[#2D5A27] rounded-2xl">
                <QrCode className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-extrabold text-slate-900 text-base">Thanh Toán Bằng Mã VietQR Tự Động</h3>
                <p className="text-xs text-slate-500">Mở App Ngân hàng bất kỳ (Vietcombank, MB, Techcombank, VPBank, Momo...) để quét mã</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-8 items-center">
              {/* QR IMAGE */}
              <div className="sm:col-span-5 text-center">
                <div className="relative aspect-square max-w-[240px] mx-auto rounded-2xl overflow-hidden border-2 border-emerald-200 shadow-md bg-white p-2">
                  <Image
                    src={order.vietQr.qrImageUrl}
                    alt="VietQR Chuyển Khoản Mộc Viên"
                    fill
                    className="object-contain"
                  />
                </div>
                <span className="inline-block mt-2 text-[11px] font-semibold text-slate-400">
                  Quét mã QR để tự động điền số tiền & nội dung
                </span>
              </div>

              {/* TRANSFER DETAILS */}
              <div className="sm:col-span-7 space-y-3 text-xs">
                <div className="p-3 bg-slate-50 rounded-xl flex items-center justify-between border border-slate-200">
                  <span className="text-slate-500">Ngân hàng:</span>
                  <span className="font-bold text-slate-900">{order.vietQr.bankName}</span>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl flex items-center justify-between border border-slate-200">
                  <span className="text-slate-500">Số tài khoản:</span>
                  <div className="flex items-center space-x-2">
                    <span className="font-mono font-bold text-slate-900 text-sm">{order.vietQr.accountNo}</span>
                    <button
                      onClick={() => handleCopy(order.vietQr.accountNo, 'acc')}
                      className="text-slate-400 hover:text-[#2D5A27]"
                      title="Sao chép"
                    >
                      {copiedField === 'acc' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl flex items-center justify-between border border-slate-200">
                  <span className="text-slate-500">Chủ tài khoản:</span>
                  <span className="font-bold text-slate-900">{order.vietQr.accountName}</span>
                </div>

                <div className="p-3 bg-emerald-50 rounded-xl flex items-center justify-between border border-emerald-200">
                  <span className="text-slate-600 font-bold">Số tiền chuyển:</span>
                  <div className="flex items-center space-x-2">
                    <span className="font-extrabold text-[#2D5A27] text-base">{Number(order.totalAmount).toLocaleString()} đ</span>
                    <button
                      onClick={() => handleCopy(order.totalAmount.toString(), 'amount')}
                      className="text-slate-400 hover:text-[#2D5A27]"
                      title="Sao chép"
                    >
                      {copiedField === 'amount' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <div className="p-3 bg-amber-50 rounded-xl flex items-center justify-between border border-amber-200">
                  <span className="text-amber-900 font-bold">Nội dung chuyển khoản (bắt buộc):</span>
                  <div className="flex items-center space-x-2">
                    <span className="font-mono font-extrabold text-amber-900 text-sm">{order.orderCode}</span>
                    <button
                      onClick={() => handleCopy(order.orderCode, 'code')}
                      className="text-amber-700 hover:text-amber-900"
                      title="Sao chép"
                    >
                      {copiedField === 'code' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 text-[11px] text-slate-500 flex items-center space-x-2">
                  <Clock className="w-4 h-4 text-emerald-700 flex-shrink-0" />
                  <span>Sau khi bạn chuyển khoản, Quản trị viên Mộc Viên sẽ kiểm tra sao kê và xác nhận thanh toán trong 5 - 15 phút.</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ORDER DETAILS SUMMARY */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
          <h3 className="font-bold text-slate-900 text-base pb-3 border-b border-slate-100">
            Chi Tiết Đơn Hàng & Giao Nhận
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs text-slate-600">
            <div>
              <span className="text-slate-400 block mb-1">Người nhận:</span>
              <strong className="text-slate-800 text-sm">{order.recipientName}</strong>
              <div className="mt-0.5">{order.phoneNumber}</div>
            </div>
            <div>
              <span className="text-slate-400 block mb-1">Địa chỉ giao hàng:</span>
              <div className="text-slate-800 font-medium">{order.shippingAddress}</div>
            </div>
          </div>

          {/* ITEMS TABLE */}
          <div className="space-y-3 pt-3 border-t border-slate-100">
            {order.items?.map((it: any) => (
              <div key={it.id} className="flex items-center justify-between text-xs">
                <div className="flex items-center space-x-3">
                  <div className="relative w-10 h-10 rounded-xl overflow-hidden bg-slate-100 flex-shrink-0 border border-slate-200">
                    <Image src={it.productImage || 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=100'} alt={it.productName} fill className="object-cover" />
                  </div>
                  <div>
                    <span className="font-bold text-slate-900">{it.productName}</span>
                    <span className="text-slate-400 ml-2">x{it.quantity}</span>
                  </div>
                </div>
                <span className="font-extrabold text-slate-900">{Number(it.totalPrice).toLocaleString()} đ</span>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-between items-baseline text-sm">
            <span className="font-bold text-slate-700">Tổng thanh toán:</span>
            <span className="text-xl font-extrabold text-[#2D5A27]">{Number(order.totalAmount).toLocaleString()} đ</span>
          </div>
        </div>

        {/* BOTTOM NAVIGATION BUTTONS */}
        <div className="flex flex-col sm:flex-row justify-center items-center gap-4 pt-4">
          <Link
            href="/account/orders"
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#2D5A27] text-white font-bold text-xs shadow hover:bg-emerald-800 flex items-center justify-center space-x-2 transition"
          >
            <Package className="w-4 h-4" />
            <span>Xem Đơn Hàng Của Tôi</span>
          </Link>
          <Link
            href="/products"
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-white border border-slate-200 text-slate-700 font-bold text-xs hover:bg-slate-50 flex items-center justify-center space-x-2 transition"
          >
            <span>Tiếp Tục Mua Sắm</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}

