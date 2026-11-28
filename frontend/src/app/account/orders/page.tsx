'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import apiClient from '@/lib/api-client';
import { useCartStore } from '@/store/cart-store';
import { 
  Package, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  Truck, 
  ArrowRight, 
  QrCode, 
  RotateCcw, 
  ShoppingBag,
  Eye,
  X,
  MapPin,
  Phone,
  User,
  Calendar,
  CreditCard,
  FileText
} from 'lucide-react';

const DEFAULT_PLANT_IMG = 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=300&auto=format&fit=crop&q=80';
const FALLBACK_SVG = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 100 100'><rect width='100' height='100' fill='%23F0FDF4'/><text x='50%' y='55%' dominant-baseline='middle' text-anchor='middle' font-size='38'>🪴</text></svg>";

function PlantOrderItemImage({ src, alt }: { src?: string; alt: string }) {
  const [imgSrc, setImgSrc] = useState(src || DEFAULT_PLANT_IMG);

  useEffect(() => {
    setImgSrc(src || DEFAULT_PLANT_IMG);
  }, [src]);

  return (
    <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-emerald-50/60 flex-shrink-0 border border-slate-200 shadow-2xs">
      <img
        src={imgSrc}
        alt={alt}
        onError={() => setImgSrc(FALLBACK_SVG)}
        className="w-full h-full object-cover transition duration-300"
      />
    </div>
  );
}

export default function CustomerOrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);
  const { addToCart } = useCartStore();

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const url = statusFilter ? `/orders/my-orders?status=${statusFilter}` : '/orders/my-orders';
      const res: any = await apiClient.get(url);
      setOrders(res.data || []);
    } catch (err) {
      console.error('Lỗi tải danh sách đơn:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [statusFilter]);

  const handleCancelOrder = async (orderId: string) => {
    const reason = prompt('Vui lòng nhập lý do hủy đơn hàng:');
    if (!reason || !reason.trim()) return;

    try {
      await apiClient.put(`/orders/${orderId}/cancel`, { reason });
      alert('Đã hủy đơn hàng thành công');
      fetchOrders();
    } catch (err: any) {
      alert(err.message || 'Lỗi khi hủy đơn hàng');
    }
  };

  const handleReorder = async (order: any) => {
    try {
      for (const item of order.items) {
        await addToCart(item.productId, item.quantity);
      }
      alert('Đã thêm các cây cảnh vào giỏ hàng');
    } catch (err) {
      //
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PENDING':
        return <span className="bg-amber-100 text-amber-800 text-xs font-bold px-2.5 py-1 rounded-full flex items-center space-x-1"><Clock className="w-3 h-3" /><span>Chờ xác nhận</span></span>;
      case 'CONFIRMED':
        return <span className="bg-blue-100 text-blue-800 text-xs font-bold px-2.5 py-1 rounded-full flex items-center space-x-1"><CheckCircle2 className="w-3 h-3" /><span>Đã duyệt</span></span>;
      case 'SHIPPING':
        return <span className="bg-purple-100 text-purple-800 text-xs font-bold px-2.5 py-1 rounded-full flex items-center space-x-1"><Truck className="w-3 h-3" /><span>Đang giao hàng</span></span>;
      case 'DELIVERED':
        return <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-2.5 py-1 rounded-full flex items-center space-x-1"><CheckCircle2 className="w-3 h-3" /><span>Đã hoàn thành</span></span>;
      case 'CANCELLED':
        return <span className="bg-red-100 text-red-800 text-xs font-bold px-2.5 py-1 rounded-full flex items-center space-x-1"><XCircle className="w-3 h-3" /><span>Đã hủy</span></span>;
      default:
        return <span className="bg-slate-100 text-slate-800 text-xs font-bold px-2.5 py-1 rounded-full">{status}</span>;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F9FBF8]">
      <Header />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 w-full space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Đơn Hàng Của Tôi
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Theo dõi tiến trình xử lý, lịch sử thanh toán và trạng thái vận chuyển của các chậu cây cảnh.
          </p>
        </div>

        {/* STATUS TABS */}
        <div className="flex gap-2 overflow-x-auto pb-2 border-b border-slate-200">
          {[
            { label: 'Tất cả đơn', val: '' },
            { label: 'Chờ xác nhận', val: 'PENDING' },
            { label: 'Đang giao hàng', val: 'SHIPPING' },
            { label: 'Đã hoàn thành', val: 'DELIVERED' },
            { label: 'Đã hủy', val: 'CANCELLED' },
          ].map((tab) => (
            <button
              key={tab.val}
              onClick={() => setStatusFilter(tab.val)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition flex-shrink-0 ${statusFilter === tab.val ? 'bg-[#2D5A27] text-white shadow' : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'}`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* ORDERS LIST */}
        {loading ? (
          <div className="py-20 text-center text-slate-400 text-sm">
            Đang tải danh sách đơn hàng...
          </div>
        ) : orders.length === 0 ? (
          <div className="bg-white rounded-3xl p-16 text-center border border-slate-200 shadow-sm max-w-md mx-auto space-y-4 my-8">
            <div className="w-16 h-16 bg-emerald-50 text-[#2D5A27] rounded-full flex items-center justify-center mx-auto text-2xl font-bold">
              📦
            </div>
            <h3 className="text-lg font-bold text-slate-900">Không có đơn hàng nào</h3>
            <p className="text-xs text-slate-500">
              Bạn chưa có đơn hàng nào trong danh mục này.
            </p>
            <Link
              href="/products"
              className="inline-block px-5 py-2.5 rounded-xl bg-[#2D5A27] text-white font-bold text-xs shadow"
            >
              Xem danh mục cây cảnh
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((ord) => (
              <div key={ord.id} className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden p-6 space-y-4">
                {/* ORDER HEADER */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-2">
                  <div className="flex items-center space-x-3">
                    <span className="font-mono font-bold text-slate-900 text-sm">{ord.orderCode}</span>
                    <span className="text-xs text-slate-400">
                      • {new Date(ord.createdAt).toLocaleDateString('vi-VN')} {new Date(ord.createdAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>

                  <div className="flex items-center space-x-2">
                    {getStatusBadge(ord.orderStatus)}
                    <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${ord.paymentStatus === 'PAID' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                      {ord.paymentStatus === 'PAID' ? 'Đã thanh toán' : 'Chưa thanh toán'}
                    </span>
                  </div>
                </div>

                {/* ITEMS LIST */}
                <div className="space-y-3 divide-y divide-slate-100">
                  {ord.items?.map((it: any) => (
                    <div key={it.id} className="pt-3 first:pt-0 flex items-center justify-between text-xs">
                      <div className="flex items-center space-x-3">
                        <PlantOrderItemImage src={it.productImage} alt={it.productName} />
                        <div>
                          <div className="font-bold text-slate-900">{it.productName}</div>
                          <div className="text-slate-400">Số lượng: <strong>x{it.quantity}</strong></div>
                        </div>
                      </div>
                      <div className="font-extrabold text-slate-800">
                        {Number(it.totalPrice).toLocaleString()} đ
                      </div>
                    </div>
                  ))}
                </div>

                {/* ORDER FOOTER & ACTIONS */}
                <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="text-xs text-slate-500">
                    Địa chỉ nhận: <strong className="text-slate-700">{ord.shippingAddress}</strong>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end space-x-3">
                    <div className="text-right sm:mr-4">
                      <div className="text-[11px] text-slate-400">Tổng thanh toán:</div>
                      <div className="text-base font-extrabold text-[#2D5A27]">
                        {Number(ord.totalAmount).toLocaleString()} đ
                      </div>
                    </div>

                    {/* ACTIONS */}
                    <button
                      onClick={() => setSelectedOrder(ord)}
                      className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:border-[#2D5A27] hover:text-[#2D5A27] text-slate-700 font-bold text-xs flex items-center space-x-1.5 transition shadow-xs cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Xem chi tiết</span>
                    </button>

                    {ord.paymentMethod === 'BANK_TRANSFER' && ord.paymentStatus === 'UNPAID' && ord.orderStatus !== 'CANCELLED' && (
                      <Link
                        href={`/checkout/success/${ord.orderCode}`}
                        className="px-3.5 py-2 rounded-xl bg-emerald-50 text-[#2D5A27] hover:bg-emerald-100 font-bold text-xs flex items-center space-x-1"
                      >
                        <QrCode className="w-3.5 h-3.5" />
                        <span>Mã QR</span>
                      </Link>
                    )}

                    {ord.orderStatus === 'PENDING' && (
                      <button
                        onClick={() => handleCancelOrder(ord.id)}
                        className="px-3.5 py-2 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 font-bold text-xs cursor-pointer"
                      >
                        Hủy đơn
                      </button>
                    )}

                    <button
                      onClick={() => handleReorder(ord)}
                      className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center space-x-1 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Mua lại</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* MODAL XEM CHI TIẾT ĐƠN HÀNG */}
        {selectedOrder && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
            <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-slate-100 shadow-2xl p-6 sm:p-7 space-y-6">
              {/* MODAL HEADER */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div className="space-y-1">
                  <div className="flex items-center space-x-2.5">
                    <span className="font-mono font-extrabold text-base text-slate-900">{selectedOrder.orderCode}</span>
                    {getStatusBadge(selectedOrder.orderStatus)}
                    <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${selectedOrder.paymentStatus === 'PAID' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-700 border border-amber-200'}`}>
                      {selectedOrder.paymentStatus === 'PAID' ? 'Đã thanh toán' : 'Chưa thanh toán'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">
                    Thời gian đặt: {new Date(selectedOrder.createdAt).toLocaleDateString('vi-VN')} lúc {new Date(selectedOrder.createdAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* TIMELINE TIẾN TRÌNH ĐƠN HÀNG */}
              <div className="p-4 rounded-2xl bg-emerald-50/50 border border-emerald-100 space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-[#2D5A27] flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Tiến trình xử lý đơn hàng</span>
                </div>
                <div className="grid grid-cols-4 gap-2 text-center text-[11px]">
                  <div className={`p-2 rounded-xl font-bold ${['PENDING', 'CONFIRMED', 'SHIPPING', 'DELIVERED'].includes(selectedOrder.orderStatus) ? 'bg-[#2D5A27] text-white shadow-xs' : 'bg-slate-100 text-slate-400'}`}>
                    1. Đặt hàng
                  </div>
                  <div className={`p-2 rounded-xl font-bold ${['CONFIRMED', 'SHIPPING', 'DELIVERED'].includes(selectedOrder.orderStatus) ? 'bg-[#2D5A27] text-white shadow-xs' : 'bg-slate-100 text-slate-400'}`}>
                    2. Đã duyệt
                  </div>
                  <div className={`p-2 rounded-xl font-bold ${['SHIPPING', 'DELIVERED'].includes(selectedOrder.orderStatus) ? 'bg-[#2D5A27] text-white shadow-xs' : 'bg-slate-100 text-slate-400'}`}>
                    3. Đang giao
                  </div>
                  <div className={`p-2 rounded-xl font-bold ${selectedOrder.orderStatus === 'DELIVERED' ? 'bg-[#2D5A27] text-white shadow-xs' : selectedOrder.orderStatus === 'CANCELLED' ? 'bg-red-500 text-white' : 'bg-slate-100 text-slate-400'}`}>
                    {selectedOrder.orderStatus === 'CANCELLED' ? 'Đã hủy' : '4. Hoàn thành'}
                  </div>
                </div>
                {selectedOrder.cancelReason && (
                  <p className="text-xs text-red-600 bg-red-50 p-2.5 rounded-xl border border-red-200 font-medium">
                    Lý do hủy đơn: {selectedOrder.cancelReason}
                  </p>
                )}
              </div>

              {/* THÔNG TIN NHẬN HÀNG & THANH TOÁN */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                  <div className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Thông tin nhận hàng</span>
                  </div>
                  <p className="text-xs font-bold text-slate-800">{selectedOrder.recipientName || 'Người nhận'}</p>
                  <p className="text-xs text-slate-600 flex items-center gap-1">
                    <Phone className="w-3 h-3 text-slate-400" />
                    <span>{selectedOrder.phoneNumber}</span>
                  </p>
                  <p className="text-xs text-slate-500 leading-relaxed">{selectedOrder.shippingAddress}</p>
                  {selectedOrder.customerNote && (
                    <p className="text-[11px] text-amber-700 bg-amber-50 p-2 rounded-lg border border-amber-200">
                      Ghi chú: {selectedOrder.customerNote}
                    </p>
                  )}
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                  <div className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                    <CreditCard className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Hình thức thanh toán</span>
                  </div>
                  <p className="text-xs font-semibold text-slate-800">
                    {selectedOrder.paymentMethod === 'BANK_TRANSFER' ? 'Chuyển khoản VietQR tự động' : 'Thanh toán tiền mặt khi nhận cây (COD)'}
                  </p>
                  <div className="pt-2 border-t border-slate-200/60 space-y-1 text-xs">
                    <div className="flex justify-between text-slate-500">
                      <span>Tạm tính tiền cây:</span>
                      <span className="font-semibold text-slate-800">{Number(selectedOrder.subtotalAmount || (Number(selectedOrder.totalAmount) - Number(selectedOrder.shippingFee || 0))).toLocaleString()} đ</span>
                    </div>
                    <div className="flex justify-between text-slate-500">
                      <span>Phí vận chuyển:</span>
                      <span className="font-semibold text-slate-800">{Number(selectedOrder.shippingFee || 0).toLocaleString()} đ</span>
                    </div>
                    {Number(selectedOrder.discountAmount || 0) > 0 && (
                      <div className="flex justify-between text-emerald-700">
                        <span>Giảm giá voucher:</span>
                        <span className="font-bold">-{Number(selectedOrder.discountAmount).toLocaleString()} đ</span>
                      </div>
                    )}
                    <div className="flex justify-between text-sm font-extrabold text-[#2D5A27] pt-1 border-t border-slate-200">
                      <span>Tổng thanh toán:</span>
                      <span>{Number(selectedOrder.totalAmount).toLocaleString()} đ</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* DANH SÁCH CÂY CẢNH TRONG ĐƠN */}
              <div className="space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Cây cảnh trong đơn ({selectedOrder.items?.length || 0})
                </div>
                <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden bg-white">
                  {selectedOrder.items?.map((it: any) => (
                    <div key={it.id} className="p-3.5 flex items-center justify-between gap-3 text-xs">
                      <div className="flex items-center space-x-3 min-w-0">
                        <PlantOrderItemImage src={it.productImage} alt={it.productName} />
                        <div className="min-w-0">
                          <div className="font-bold text-slate-900 truncate">{it.productName}</div>
                          <div className="text-slate-400">Đơn giá: {Number(it.unitPrice).toLocaleString()} đ • SL: <strong>x{it.quantity}</strong></div>
                        </div>
                      </div>
                      <div className="font-extrabold text-slate-800 whitespace-nowrap">
                        {Number(it.totalPrice).toLocaleString()} đ
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* MODAL FOOTER */}
              <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                <div className="flex items-center space-x-2">
                  {selectedOrder.paymentMethod === 'BANK_TRANSFER' && selectedOrder.paymentStatus === 'UNPAID' && selectedOrder.orderStatus !== 'CANCELLED' && (
                    <Link
                      href={`/checkout/success/${selectedOrder.orderCode}`}
                      className="px-4 py-2.5 rounded-xl bg-emerald-50 text-[#2D5A27] hover:bg-emerald-100 font-bold text-xs flex items-center space-x-1.5"
                    >
                      <QrCode className="w-4 h-4" />
                      <span>Mở mã VietQR</span>
                    </Link>
                  )}
                  {selectedOrder.orderStatus === 'PENDING' && (
                    <button
                      onClick={() => {
                        handleCancelOrder(selectedOrder.id);
                        setSelectedOrder(null);
                      }}
                      className="px-4 py-2.5 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 font-bold text-xs cursor-pointer"
                    >
                      Hủy đơn hàng
                    </button>
                  )}
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handleReorder(selectedOrder)}
                    className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center space-x-1.5 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Mua lại đơn này</span>
                  </button>
                  <button
                    onClick={() => setSelectedOrder(null)}
                    className="px-5 py-2.5 rounded-xl bg-[#2D5A27] hover:bg-emerald-800 text-white font-bold text-xs transition cursor-pointer"
                  >
                    Đóng
                  </button>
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

