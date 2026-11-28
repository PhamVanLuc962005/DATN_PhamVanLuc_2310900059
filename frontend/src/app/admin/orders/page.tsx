'use client';

import { useEffect, useState } from 'react';
import { 
  ShoppingBag, 
  Search, 
  Filter, 
  CheckCircle2, 
  Clock, 
  Truck, 
  XCircle, 
  Eye, 
  CreditCard, 
  Banknote, 
  RotateCcw,
  AlertCircle,
  Calendar,
  User,
  Phone,
  MapPin,
  X
} from 'lucide-react';
import { useAuthStore } from '@/store/auth-store';

interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  productImage?: string;
  productThumbnail?: string;
  unitPrice: number;
  quantity: number;
  totalPrice: number;
}

interface OrderHistoryItem {
  id: string;
  status: string;
  note?: string;
  createdBy: string;
  createdAt: string;
}

interface Order {
  id: string;
  orderCode: string;
  recipientName: string;
  phoneNumber: string;
  shippingAddress: string;
  note?: string;
  paymentMethod: 'COD' | 'BANK_TRANSFER';
  paymentStatus: 'UNPAID' | 'PAID' | 'REFUNDED' | 'PENDING' | 'FAILED';
  orderStatus: 'PENDING' | 'CONFIRMED' | 'SHIPPING' | 'DELIVERED' | 'CANCELLED';
  subtotal: number;
  discountAmount: number;
  shippingFee: number;
  totalAmount: number;
  paidAt?: string;
  createdAt: string;
  items: OrderItem[];
  history?: OrderHistoryItem[];
  user?: {
    fullName: string;
    email: string;
  };
}

export default function AdminOrdersPage() {
  const { token } = useAuthStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const url = new URL('http://localhost:5000/api/orders/admin/all');
      if (activeTab !== 'ALL') url.searchParams.set('status', activeTab);
      if (searchTerm.trim()) url.searchParams.set('search', searchTerm.trim());

      const res = await fetch(url.toString(), {
        headers: {
          'Authorization': `Bearer ${token || localStorage.getItem('mocvien_access_token')}`,
        },
      });
      const data = await res.json();
      if (data.success) {
        setOrders(data.data || []);
      }
    } catch (err) {
      console.error('Lỗi khi tải danh sách đơn hàng:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [activeTab, token]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchOrders();
  };

  const handleUpdateStatus = async (orderId: string, newStatus: string, paymentStatus?: string) => {
    try {
      setUpdatingId(orderId);
      const res = await fetch(`http://localhost:5000/api/orders/admin/${orderId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token || localStorage.getItem('mocvien_access_token')}`,
        },
        body: JSON.stringify({
          status: newStatus,
          paymentStatus: paymentStatus,
          note: `Quản trị viên cập nhật trạng thái đơn thành ${newStatus}`,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setStatusMessage({ text: 'Cập nhật trạng thái đơn hàng thành công!', type: 'success' });
        fetchOrders();
        if (selectedOrder && selectedOrder.id === orderId) {
          setSelectedOrder(data.data);
        }
      } else {
        setStatusMessage({ text: data.message || 'Cập nhật thất bại', type: 'error' });
      }
    } catch (err: any) {
      setStatusMessage({ text: err.message || 'Lỗi kết nối máy chủ', type: 'error' });
    } finally {
      setUpdatingId(null);
      setTimeout(() => setStatusMessage(null), 4000);
    }
  };

  // Metrics
  const totalOrdersCount = orders.length;
  const pendingOrdersCount = orders.filter(o => o.orderStatus === 'PENDING').length;
  const shippingOrdersCount = orders.filter(o => o.orderStatus === 'SHIPPING').length;
  const deliveredOrdersCount = orders.filter(o => o.orderStatus === 'DELIVERED').length;
  const totalRevenue = orders
    .filter(o => o.orderStatus === 'DELIVERED' || o.paymentStatus === 'PAID')
    .reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PENDING':
        return <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200"><Clock className="w-3.5 h-3.5" /> Chờ xác nhận</span>;
      case 'CONFIRMED':
        return <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200"><CheckCircle2 className="w-3.5 h-3.5" /> Đã xác nhận</span>;
      case 'SHIPPING':
        return <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200"><Truck className="w-3.5 h-3.5" /> Đang vận chuyển</span>;
      case 'DELIVERED':
        return <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-[#2D5A27] border border-emerald-200"><CheckCircle2 className="w-3.5 h-3.5" /> Giao thành công</span>;
      case 'CANCELLED':
        return <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200"><XCircle className="w-3.5 h-3.5" /> Đã hủy đơn</span>;
      default:
        return <span className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">{status}</span>;
    }
  };

  const getPaymentBadge = (method: string, status: string) => {
    return (
      <div className="flex flex-col gap-1 items-start">
        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
          {method === 'BANK_TRANSFER' ? <CreditCard className="w-3 h-3 text-indigo-500" /> : <Banknote className="w-3 h-3 text-emerald-600" />}
          {method === 'BANK_TRANSFER' ? 'VietQR Chuyển Khoản' : 'COD (Tiền mặt)'}
        </span>
        {status === 'PAID' ? (
          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">Đã thanh toán</span>
        ) : (
          <span className="text-[10px] font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">Chưa thanh toán</span>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* HEADER & METRICS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Tổng Đơn Hàng</p>
            <p className="text-2xl font-bold text-slate-800 mt-1">{totalOrdersCount}</p>
          </div>
          <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center text-[#2D5A27]">
            <ShoppingBag className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Chờ Xử Lý</p>
            <p className="text-2xl font-bold text-amber-600 mt-1">{pendingOrdersCount}</p>
          </div>
          <div className="w-12 h-12 bg-amber-50 rounded-xl flex items-center justify-center text-amber-600">
            <Clock className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Đang Vận Chuyển</p>
            <p className="text-2xl font-bold text-indigo-600 mt-1">{shippingOrdersCount}</p>
          </div>
          <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600">
            <Truck className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Doanh Thu Thu Được</p>
            <p className="text-2xl font-bold text-[#2D5A27] mt-1">{totalRevenue.toLocaleString('vi-VN')}₫</p>
          </div>
          <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center text-[#2D5A27]">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* STATUS NOTIFICATION ALERT */}
      {statusMessage && (
        <div className={`p-4 rounded-xl flex items-center justify-between text-sm font-medium ${
          statusMessage.type === 'success' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-rose-50 text-rose-800 border border-rose-200'
        }`}>
          <div className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <span>{statusMessage.text}</span>
          </div>
          <button onClick={() => setStatusMessage(null)} className="text-slate-400 hover:text-slate-600">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* FILTER TABS & SEARCH BAR */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-4 justify-between items-center">
        {/* TABS */}
        <div className="flex flex-wrap gap-1.5 w-full md:w-auto">
          {[
            { key: 'ALL', label: 'Tất cả' },
            { key: 'PENDING', label: 'Chờ duyệt' },
            { key: 'CONFIRMED', label: 'Đã xác nhận' },
            { key: 'SHIPPING', label: 'Đang giao' },
            { key: 'DELIVERED', label: 'Giao thành công' },
            { key: 'CANCELLED', label: 'Đã hủy' },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition ${
                activeTab === tab.key
                  ? 'bg-[#2D5A27] text-white shadow-sm'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* SEARCH FORM */}
        <form onSubmit={handleSearch} className="flex gap-2 w-full md:w-80">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Tìm theo mã đơn, tên, SĐT..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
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

      {/* ORDERS TABLE */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                <th className="py-4 px-6">Mã Đơn</th>
                <th className="py-4 px-6">Khách Hàng</th>
                <th className="py-4 px-6">Thanh Toán</th>
                <th className="py-4 px-6">Tổng Tiền</th>
                <th className="py-4 px-6">Trạng Thái Đơn</th>
                <th className="py-4 px-6">Ngày Tạo</th>
                <th className="py-4 px-6 text-right">Thao Tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    <div className="inline-block animate-spin w-6 h-6 border-2 border-emerald-600 border-t-transparent rounded-full mb-2"></div>
                    <p className="text-xs">Đang tải danh sách đơn hàng...</p>
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    <ShoppingBag className="w-10 h-10 mx-auto text-slate-300 mb-2" />
                    <p className="text-sm font-medium">Không tìm thấy đơn hàng nào phù hợp</p>
                  </td>
                </tr>
              ) : (
                orders.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50/60 transition">
                    <td className="py-4 px-6">
                      <button 
                        onClick={() => setSelectedOrder(order)}
                        className="font-mono font-bold text-[#2D5A27] hover:underline"
                      >
                        {order.orderCode}
                      </button>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        {order.items?.length || 0} sản phẩm
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="font-semibold text-slate-800">{order.recipientName}</div>
                      <div className="text-xs text-slate-500">{order.phoneNumber}</div>
                    </td>
                    <td className="py-4 px-6">
                      {getPaymentBadge(order.paymentMethod, order.paymentStatus)}
                    </td>
                    <td className="py-4 px-6">
                      <div className="font-bold text-slate-900">{Number(order.totalAmount).toLocaleString('vi-VN')}₫</div>
                      {order.discountAmount > 0 && (
                        <div className="text-[10px] text-emerald-600 font-medium">Đã giảm {Number(order.discountAmount).toLocaleString('vi-VN')}₫</div>
                      )}
                    </td>
                    <td className="py-4 px-6">
                      {getStatusBadge(order.orderStatus)}
                    </td>
                    <td className="py-4 px-6 text-xs text-slate-500">
                      {new Date(order.createdAt).toLocaleString('vi-VN', {
                        day: '2-digit',
                        month: '2-digit',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {/* QUICK VIETQR CONFIRMATION */}
                        {order.paymentMethod === 'BANK_TRANSFER' && (order.paymentStatus === 'UNPAID' || (order.paymentStatus as string) === 'PENDING') && (
                          <button
                            onClick={() => handleUpdateStatus(order.id, order.orderStatus, 'PAID')}
                            disabled={updatingId === order.id}
                            title="Xác nhận khách đã chuyển khoản VietQR"
                            className="px-2.5 py-1.5 bg-emerald-100 text-emerald-800 hover:bg-emerald-200 text-xs font-semibold rounded-lg transition"
                          >
                            Duyệt VietQR
                          </button>
                        )}

                        {/* STATUS PROGRESSION ACTIONS */}
                        {order.orderStatus === 'PENDING' && (
                          <button
                            onClick={() => handleUpdateStatus(order.id, 'CONFIRMED')}
                            disabled={updatingId === order.id}
                            className="px-3 py-1.5 bg-blue-600 text-white hover:bg-blue-700 text-xs font-semibold rounded-lg transition"
                          >
                            Xác nhận đơn
                          </button>
                        )}

                        {order.orderStatus === 'CONFIRMED' && (
                          <button
                            onClick={() => handleUpdateStatus(order.id, 'SHIPPING')}
                            disabled={updatingId === order.id}
                            className="px-3 py-1.5 bg-indigo-600 text-white hover:bg-indigo-700 text-xs font-semibold rounded-lg transition"
                          >
                            Giao vận
                          </button>
                        )}

                        {order.orderStatus === 'SHIPPING' && (
                          <button
                            onClick={() => handleUpdateStatus(order.id, 'DELIVERED', 'PAID')}
                            disabled={updatingId === order.id}
                            className="px-3 py-1.5 bg-[#2D5A27] text-white hover:bg-[#23461f] text-xs font-semibold rounded-lg transition"
                          >
                            Đã giao xong
                          </button>
                        )}

                        <button
                          onClick={() => setSelectedOrder(order)}
                          className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition"
                          title="Xem chi tiết đơn hàng"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ORDER DETAIL MODAL */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full border border-slate-200 shadow-2xl overflow-hidden my-8">
            {/* MODAL HEADER */}
            <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 text-[#2D5A27] flex items-center justify-center">
                  <ShoppingBag className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Chi Tiết Đơn Hàng #{selectedOrder.orderCode}</h3>
                  <p className="text-xs text-slate-500">
                    Đặt lúc {new Date(selectedOrder.createdAt).toLocaleString('vi-VN')}
                  </p>
                </div>
              </div>
              <button 
                onClick={() => setSelectedOrder(null)}
                className="p-2 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-200/50"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* MODAL BODY */}
            <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
              {/* RECIPIENT & STATUS INFO */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-100 text-xs">
                <div className="space-y-2">
                  <div className="font-bold text-slate-700 uppercase tracking-wider text-[10px]">Thông tin nhận hàng</div>
                  <div className="flex items-center gap-2 text-slate-800 font-semibold">
                    <User className="w-3.5 h-3.5 text-slate-400" />
                    <span>{selectedOrder.recipientName}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-600">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    <span>{selectedOrder.phoneNumber}</span>
                  </div>
                  <div className="flex items-start gap-2 text-slate-600">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0 mt-0.5" />
                    <span>{selectedOrder.shippingAddress}</span>
                  </div>
                  {selectedOrder.note && (
                    <div className="text-slate-500 italic mt-1 bg-white p-2 rounded-lg border border-slate-100">
                      Ghi chú: "{selectedOrder.note}"
                    </div>
                  )}
                </div>

                <div className="space-y-2 border-t md:border-t-0 md:border-l border-slate-200 md:pl-4 pt-3 md:pt-0">
                  <div className="font-bold text-slate-700 uppercase tracking-wider text-[10px]">Trạng thái & Thanh toán</div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Trạng thái đơn:</span>
                    {getStatusBadge(selectedOrder.orderStatus)}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Phương thức:</span>
                    <span className="font-semibold text-slate-800">
                      {selectedOrder.paymentMethod === 'BANK_TRANSFER' ? 'VietQR MBBank' : 'COD (Giao hàng thu tiền)'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Thanh toán:</span>
                    {selectedOrder.paymentStatus === 'PAID' ? (
                      <span className="font-bold text-emerald-600">Đã thanh toán ({selectedOrder.paidAt ? new Date(selectedOrder.paidAt).toLocaleDateString('vi-VN') : 'Đã xác nhận'})</span>
                    ) : (
                      <span className="font-bold text-amber-600">Chưa thanh toán</span>
                    )}
                  </div>
                </div>
              </div>

              {/* PRODUCTS LIST */}
              <div>
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">Danh sách sản phẩm cây cảnh</h4>
                <div className="border border-slate-200 rounded-2xl overflow-hidden divide-y divide-slate-100">
                  {selectedOrder.items?.map((item) => (
                    <div key={item.id} className="p-3 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-3">
                        {(item.productImage || item.productThumbnail) ? (
                          <img 
                            src={item.productImage || item.productThumbnail} 
                            alt={item.productName} 
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 100 100'><rect width='100' height='100' fill='%23F0FDF4'/><text x='50%' y='55%' dominant-baseline='middle' text-anchor='middle' font-size='38'>🪴</text></svg>";
                            }}
                            className="w-12 h-12 object-cover rounded-xl border border-slate-100" 
                          />
                        ) : (
                          <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center text-slate-400">
                            🌿
                          </div>
                        )}
                        <div>
                          <div className="font-bold text-slate-800">{item.productName}</div>
                          <div className="text-slate-500">Số lượng: {item.quantity} x {Number(item.unitPrice).toLocaleString('vi-VN')}₫</div>
                        </div>
                      </div>
                      <div className="font-bold text-slate-900">
                        {Number(item.totalPrice).toLocaleString('vi-VN')}₫
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* PRICE BREAKDOWN */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-xs space-y-2">
                <div className="flex justify-between text-slate-600">
                  <span>Tạm tính hàng:</span>
                  <span>{Number(selectedOrder.subtotal).toLocaleString('vi-VN')}₫</span>
                </div>
                {selectedOrder.discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-semibold">
                    <span>Mã giảm giá (Coupon):</span>
                    <span>-{Number(selectedOrder.discountAmount).toLocaleString('vi-VN')}₫</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-600">
                  <span>Phí vận chuyển giao tận nơi:</span>
                  <span>{Number(selectedOrder.shippingFee) === 0 ? 'Miễn phí' : `${Number(selectedOrder.shippingFee).toLocaleString('vi-VN')}₫`}</span>
                </div>
                <div className="flex justify-between text-sm font-bold text-slate-900 border-t border-slate-200 pt-2">
                  <span>Tổng tiền thanh toán:</span>
                  <span className="text-[#2D5A27] text-base">{Number(selectedOrder.totalAmount).toLocaleString('vi-VN')}₫</span>
                </div>
              </div>

              {/* ACTION BUTTONS IN MODAL */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <div className="flex gap-2">
                  {selectedOrder.orderStatus === 'PENDING' && (
                    <button
                      onClick={() => handleUpdateStatus(selectedOrder.id, 'CANCELLED')}
                      className="px-3.5 py-2 bg-rose-50 text-rose-700 border border-rose-200 text-xs font-semibold rounded-xl hover:bg-rose-100 transition"
                    >
                      Hủy đơn hàng
                    </button>
                  )}
                  {selectedOrder.paymentMethod === 'BANK_TRANSFER' && (selectedOrder.paymentStatus === 'UNPAID' || (selectedOrder.paymentStatus as string) === 'PENDING') && (
                    <button
                      onClick={() => handleUpdateStatus(selectedOrder.id, selectedOrder.orderStatus, 'PAID')}
                      className="px-3.5 py-2 bg-emerald-600 text-white text-xs font-semibold rounded-xl hover:bg-emerald-700 transition"
                    >
                      Xác nhận đã nhận chuyển khoản
                    </button>
                  )}
                </div>

                <div className="flex gap-2">
                  <select
                    value={selectedOrder.orderStatus}
                    onChange={(e) => handleUpdateStatus(selectedOrder.id, e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#2D5A27]"
                  >
                    <option value="PENDING">Chờ xác nhận</option>
                    <option value="CONFIRMED">Đã xác nhận</option>
                    <option value="SHIPPING">Đang vận chuyển</option>
                    <option value="DELIVERED">Đã giao thành công</option>
                    <option value="CANCELLED">Đã hủy đơn</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

