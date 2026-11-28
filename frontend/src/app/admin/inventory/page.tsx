'use client';

import { useEffect, useState } from 'react';
import { 
  Warehouse, 
  Search, 
  AlertTriangle, 
  TrendingUp, 
  TrendingDown, 
  ArrowUpDown, 
  PlusCircle, 
  History, 
  CheckCircle2, 
  XCircle, 
  Package, 
  X,
  RefreshCw,
  Clock,
  Tag
} from 'lucide-react';
import { useAuthStore } from '@/store/auth-store';

interface ProductInventory {
  id: string;
  name: string;
  slug: string;
  sku: string;
  price: number;
  stockQuantity: number;
  soldQuantity: number;
  category?: { id: string; name: string };
  images?: { imageUrl: string; isPrimary: boolean }[];
}

interface InventoryTransaction {
  id: string;
  productId: string;
  transactionType: 'IMPORT' | 'SALE' | 'ORDER_DEDUCT' | 'CANCEL_RESTOCK' | 'ADJUSTMENT';
  quantity: number;
  previousStock: number;
  newStock: number;
  reason?: string;
  createdBy: string;
  createdAt: string;
  product?: { id: string; name: string; sku: string };
}

export default function AdminInventoryPage() {
  const { token } = useAuthStore();
  const [activeTab, setActiveTab] = useState<'STOCK' | 'LOGS'>('STOCK');
  const [products, setProducts] = useState<ProductInventory[]>([]);
  const [summary, setSummary] = useState({
    totalStock: 0,
    lowStockCount: 0,
    outOfStockCount: 0,
    totalItems: 0,
  });
  const [transactions, setTransactions] = useState<InventoryTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [stockFilter, setStockFilter] = useState<string>('ALL');

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<ProductInventory | null>(null);
  const [adjustType, setAdjustType] = useState<'IMPORT' | 'ADJUSTMENT'>('IMPORT');
  const [adjustQuantity, setAdjustQuantity] = useState<number>(10);
  const [adjustReason, setAdjustReason] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [alertMsg, setAlertMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const fetchInventory = async () => {
    try {
      setLoading(true);
      const url = new URL('http://localhost:5000/api/inventory');
      if (searchTerm.trim()) url.searchParams.set('search', searchTerm.trim());
      if (stockFilter !== 'ALL') url.searchParams.set('status', stockFilter);

      const res = await fetch(url.toString(), {
        headers: {
          'Authorization': `Bearer ${token || localStorage.getItem('mocvien_access_token')}`,
        },
      });
      const data = await res.json();
      if (data.success && data.data) {
        setProducts(data.data.products || []);
        if (data.data.summary) setSummary(data.data.summary);
      }
    } catch (err) {
      console.error('Lỗi khi tải dữ liệu tồn kho:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const res = await fetch('http://localhost:5000/api/inventory/transactions', {
        headers: {
          'Authorization': `Bearer ${token || localStorage.getItem('mocvien_access_token')}`,
        },
      });
      const data = await res.json();
      if (data.success) {
        setTransactions(data.data || []);
      }
    } catch (err) {
      console.error('Lỗi khi tải lịch sử xuất nhập kho:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'STOCK') {
      fetchInventory();
    } else {
      fetchTransactions();
    }
  }, [activeTab, stockFilter, token]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (activeTab === 'STOCK') fetchInventory();
  };

  const handleOpenAdjustModal = (prod: ProductInventory) => {
    setSelectedProduct(prod);
    setAdjustType('IMPORT');
    setAdjustQuantity(10);
    setAdjustReason('Nhập thêm cây mới từ vườn ươm');
    setModalOpen(true);
  };

  const handleSaveAdjustment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct) return;
    if (!adjustReason.trim()) {
      setAlertMsg({ text: 'Vui lòng nhập lý do điều chỉnh kho', type: 'error' });
      return;
    }

    try {
      setSubmitting(true);
      const qty = adjustType === 'IMPORT' ? Math.abs(adjustQuantity) : adjustQuantity;

      const res = await fetch('http://localhost:5000/api/inventory/adjust', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token || localStorage.getItem('mocvien_access_token')}`,
        },
        body: JSON.stringify({
          productId: selectedProduct.id,
          quantityChange: qty,
          transactionType: adjustType,
          reason: adjustReason.trim(),
        }),
      });

      const data = await res.json();
      if (data.success) {
        setAlertMsg({ text: `Đã cập nhật tồn kho cây "${selectedProduct.name}" thành công!`, type: 'success' });
        setModalOpen(false);
        fetchInventory();
      } else {
        setAlertMsg({ text: data.message || 'Cập nhật thất bại', type: 'error' });
      }
    } catch (err: any) {
      setAlertMsg({ text: err.message || 'Lỗi mạng khi cập nhật kho', type: 'error' });
    } finally {
      setSubmitting(false);
      setTimeout(() => setAlertMsg(null), 4000);
    }
  };

  const getTransactionTypeBadge = (type: string) => {
    switch (type) {
      case 'IMPORT':
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-[#2D5A27]"><TrendingUp className="w-3 h-3" /> Nhập vườn</span>;
      case 'ORDER_DEDUCT':
      case 'SALE':
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800"><TrendingDown className="w-3 h-3" /> Xuất bán</span>;
      case 'CANCEL_RESTOCK':
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-100 text-blue-800"><RefreshCw className="w-3 h-3" /> Hoàn kho</span>;
      case 'ADJUSTMENT':
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-purple-100 text-purple-800"><ArrowUpDown className="w-3 h-3" /> Kiểm kê</span>;
      default:
        return <span className="px-2 py-0.5 rounded text-xs bg-slate-100 text-slate-700">{type}</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* SUMMARY METRIC CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Tổng Chậu Trong Kho</p>
            <p className="text-2xl font-bold text-slate-800 mt-1">{summary.totalStock.toLocaleString('vi-VN')}</p>
          </div>
          <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center text-[#2D5A27]">
            <Warehouse className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Sắp Hết Cây (&le; 5)</p>
            <p className="text-2xl font-bold text-amber-600 mt-1">{summary.lowStockCount}</p>
          </div>
          <div className="w-12 h-12 bg-amber-50 rounded-xl flex items-center justify-center text-amber-600">
            <AlertTriangle className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Đã Hết Hàng (0 chậu)</p>
            <p className="text-2xl font-bold text-rose-600 mt-1">{summary.outOfStockCount}</p>
          </div>
          <div className="w-12 h-12 bg-rose-50 rounded-xl flex items-center justify-center text-rose-600">
            <XCircle className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Mặt Hàng Cây Cảnh</p>
            <p className="text-2xl font-bold text-[#2D5A27] mt-1">{summary.totalItems}</p>
          </div>
          <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center text-[#2D5A27]">
            <Package className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* ALERT NOTIFICATION */}
      {alertMsg && (
        <div className={`p-4 rounded-xl flex items-center justify-between text-sm font-medium ${
          alertMsg.type === 'success' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-rose-50 text-rose-800 border border-rose-200'
        }`}>
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 flex-shrink-0" />
            <span>{alertMsg.text}</span>
          </div>
          <button onClick={() => setAlertMsg(null)} className="text-slate-400 hover:text-slate-600">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* TABS: TỒN KHO vs LỊCH SỬ BIẾN ĐỘNG */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-4 justify-between items-center">
        <div className="flex bg-slate-100 p-1 rounded-xl">
          <button
            onClick={() => setActiveTab('STOCK')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition flex items-center gap-2 ${
              activeTab === 'STOCK' ? 'bg-white text-[#2D5A27] shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Warehouse className="w-4 h-4" />
            <span>Tồn Kho Cây Cảnh Hiện Tại</span>
          </button>
          <button
            onClick={() => setActiveTab('LOGS')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition flex items-center gap-2 ${
              activeTab === 'LOGS' ? 'bg-white text-[#2D5A27] shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <History className="w-4 h-4" />
            <span>Nhật Ký Biến Động Kho (Logs)</span>
          </button>
        </div>

        {activeTab === 'STOCK' && (
          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            {/* SUB-FILTER */}
            <div className="flex gap-1">
              {[
                { key: 'ALL', label: 'Tất cả' },
                { key: 'LOW_STOCK', label: 'Sắp hết' },
                { key: 'OUT_OF_STOCK', label: 'Hết hàng' },
                { key: 'IN_STOCK', label: 'Còn nhiều' },
              ].map(f => (
                <button
                  key={f.key}
                  onClick={() => setStockFilter(f.key)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                    stockFilter === f.key ? 'bg-[#2D5A27] text-white' : 'bg-slate-50 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {/* SEARCH */}
            <form onSubmit={handleSearch} className="flex gap-2">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Tìm tên cây hoặc SKU..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#2D5A27]"
                />
              </div>
              <button
                type="submit"
                className="px-3 py-1.5 bg-slate-900 text-white rounded-xl text-xs font-semibold hover:bg-slate-800"
              >
                Tìm
              </button>
            </form>
          </div>
        )}
      </div>

      {/* CONTENT FOR TAB 1: STOCK LIST */}
      {activeTab === 'STOCK' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                  <th className="py-4 px-6">Cây Cảnh</th>
                  <th className="py-4 px-6">SKU</th>
                  <th className="py-4 px-6">Danh Mục</th>
                  <th className="py-4 px-6">Tồn Kho</th>
                  <th className="py-4 px-6">Đã Bán</th>
                  <th className="py-4 px-6">Giá Niêm Yết</th>
                  <th className="py-4 px-6 text-right">Hành Động</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-400">
                      <div className="inline-block animate-spin w-6 h-6 border-2 border-emerald-600 border-t-transparent rounded-full mb-2"></div>
                      <p className="text-xs">Đang kiểm tra kho hàng Mộc Viên...</p>
                    </td>
                  </tr>
                ) : products.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-400">
                      <Warehouse className="w-10 h-10 mx-auto text-slate-300 mb-2" />
                      <p className="text-sm font-medium">Không tìm thấy cây cảnh nào phù hợp bộ lọc</p>
                    </td>
                  </tr>
                ) : (
                  products.map((prod) => {
                    const primaryImg = prod.images?.find(i => i.isPrimary)?.imageUrl || '/img/Logo.png';
                    const isLow = prod.stockQuantity > 0 && prod.stockQuantity <= 5;
                    const isOut = prod.stockQuantity <= 0;

                    return (
                      <tr key={prod.id} className="hover:bg-slate-50/60 transition">
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-3">
                            <img 
                              src={primaryImg} 
                              alt={prod.name} 
                              className="w-11 h-11 object-cover rounded-xl border border-slate-100 shadow-xs" 
                            />
                            <div>
                              <div className="font-bold text-slate-800">{prod.name}</div>
                              <a 
                                href={`/products/${prod.slug}`} 
                                target="_blank" 
                                className="text-[11px] text-[#2D5A27] hover:underline"
                              >
                                Xem trên web
                              </a>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-6 font-mono text-xs text-slate-500">
                          {prod.sku || '---'}
                        </td>
                        <td className="py-4 px-6 text-xs text-slate-600">
                          {prod.category?.name || 'Cây cảnh'}
                        </td>
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-2">
                            <span className={`text-base font-bold ${
                              isOut ? 'text-rose-600' : isLow ? 'text-amber-600' : 'text-emerald-700'
                            }`}>
                              {prod.stockQuantity}
                            </span>
                            {isOut && (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-700">Hết</span>
                            )}
                            {isLow && (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700">Sắp hết</span>
                            )}
                          </div>
                        </td>
                        <td className="py-4 px-6 text-xs font-semibold text-slate-600">
                          {prod.soldQuantity || 0}
                        </td>
                        <td className="py-4 px-6 font-bold text-slate-900 text-xs">
                          {Number(prod.price).toLocaleString('vi-VN')}₫
                        </td>
                        <td className="py-4 px-6 text-right">
                          <button
                            onClick={() => handleOpenAdjustModal(prod)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-[#2D5A27] hover:bg-[#2D5A27] hover:text-white rounded-xl text-xs font-semibold transition border border-emerald-200"
                          >
                            <PlusCircle className="w-3.5 h-3.5" />
                            <span>Nhập / Chỉnh kho</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CONTENT FOR TAB 2: TRANSACTION LOGS */}
      {activeTab === 'LOGS' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                  <th className="py-4 px-6">Thời Gian</th>
                  <th className="py-4 px-6">Cây Cảnh</th>
                  <th className="py-4 px-6">Loại Nghiệp Vụ</th>
                  <th className="py-4 px-6 text-center">Số Lượng</th>
                  <th className="py-4 px-6">Tồn Trước &rarr; Sau</th>
                  <th className="py-4 px-6">Ghi Chú / Lý Do</th>
                  <th className="py-4 px-6 text-right">Người Tạo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-400">
                      <div className="inline-block animate-spin w-6 h-6 border-2 border-emerald-600 border-t-transparent rounded-full mb-2"></div>
                      <p>Đang tải nhật ký kho...</p>
                    </td>
                  </tr>
                ) : transactions.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-400">
                      <History className="w-10 h-10 mx-auto text-slate-300 mb-2" />
                      <p>Chưa có giao dịch biến động kho nào</p>
                    </td>
                  </tr>
                ) : (
                  transactions.map((tx) => (
                    <tr key={tx.id} className="hover:bg-slate-50/60 transition">
                      <td className="py-4 px-6 text-slate-500">
                        {new Date(tx.createdAt).toLocaleString('vi-VN', {
                          day: '2-digit',
                          month: '2-digit',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                      <td className="py-4 px-6">
                        <div className="font-bold text-slate-800">{tx.product?.name || 'Sản phẩm'}</div>
                        <div className="font-mono text-[10px] text-slate-400">{tx.product?.sku}</div>
                      </td>
                      <td className="py-4 px-6">
                        {getTransactionTypeBadge(tx.transactionType)}
                      </td>
                      <td className="py-4 px-6 text-center">
                        <span className={`font-mono font-bold text-sm ${
                          tx.quantity > 0 ? 'text-emerald-600' : 'text-rose-600'
                        }`}>
                          {tx.quantity > 0 ? `+${tx.quantity}` : tx.quantity}
                        </span>
                      </td>
                      <td className="py-4 px-6 font-mono text-slate-600">
                        <span>{tx.previousStock}</span>
                        <span className="mx-1 text-slate-400">&rarr;</span>
                        <span className="font-bold text-slate-900">{tx.newStock}</span>
                      </td>
                      <td className="py-4 px-6 text-slate-700 max-w-xs truncate">
                        {tx.reason || '---'}
                      </td>
                      <td className="py-4 px-6 text-right font-medium text-slate-500">
                        {tx.createdBy}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ADJUST STOCK MODAL */}
      {modalOpen && selectedProduct && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full border border-slate-200 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 text-[#2D5A27] flex items-center justify-center">
                  <ArrowUpDown className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Điều Chỉnh Tồn Kho</h3>
                  <p className="text-xs text-slate-500">{selectedProduct.name}</p>
                </div>
              </div>
              <button 
                onClick={() => setModalOpen(false)}
                className="p-2 text-slate-400 hover:text-slate-600 rounded-xl"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveAdjustment} className="p-6 space-y-4 text-xs">
              {/* CURRENT STOCK STATS */}
              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 flex justify-between items-center">
                <span className="text-slate-500">Tồn kho hiện tại:</span>
                <span className="text-base font-bold text-[#2D5A27]">{selectedProduct.stockQuantity} chậu</span>
              </div>

              {/* OPERATION TYPE */}
              <div>
                <label className="block font-bold text-slate-700 mb-1.5 uppercase tracking-wider text-[10px]">
                  Loại nghiệp vụ
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setAdjustType('IMPORT');
                      setAdjustReason('Nhập thêm cây mới từ vườn ươm');
                    }}
                    className={`p-3 rounded-xl border text-left font-semibold transition ${
                      adjustType === 'IMPORT' 
                        ? 'border-[#2D5A27] bg-emerald-50/60 text-[#2D5A27]' 
                        : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <TrendingUp className="w-4 h-4" />
                      <span>Nhập hàng mới</span>
                    </div>
                    <div className="text-[10px] text-slate-400 font-normal mt-1">Cộng thêm số lượng cây vào kho</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setAdjustType('ADJUSTMENT');
                      setAdjustReason('Kiểm kê định kỳ - điều chỉnh chênh lệch');
                    }}
                    className={`p-3 rounded-xl border text-left font-semibold transition ${
                      adjustType === 'ADJUSTMENT' 
                        ? 'border-purple-600 bg-purple-50/60 text-purple-700' 
                        : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <ArrowUpDown className="w-4 h-4" />
                      <span>Kiểm kê điều chỉnh</span>
                    </div>
                    <div className="text-[10px] text-slate-400 font-normal mt-1">Cân chỉnh tăng hoặc giảm sau kiểm đếm</div>
                  </button>
                </div>
              </div>

              {/* QUANTITY */}
              <div>
                <label className="block font-bold text-slate-700 mb-1.5 uppercase tracking-wider text-[10px]">
                  {adjustType === 'IMPORT' ? 'Số lượng nhập thêm (+)' : 'Số lượng thay đổi (dương là cộng, âm là trừ)'}
                </label>
                <input
                  type="number"
                  value={adjustQuantity}
                  onChange={(e) => setAdjustQuantity(Number(e.target.value))}
                  required
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#2D5A27]"
                />
                <div className="text-[11px] text-slate-500 mt-1">
                  Dự kiến tồn kho mới: <strong className="text-[#2D5A27]">{selectedProduct.stockQuantity + (adjustType === 'IMPORT' ? Math.abs(adjustQuantity) : adjustQuantity)} chậu</strong>
                </div>
              </div>

              {/* REASON */}
              <div>
                <label className="block font-bold text-slate-700 mb-1.5 uppercase tracking-wider text-[10px]">
                  Lý do ghi chú (Bắt buộc)
                </label>
                <textarea
                  rows={3}
                  value={adjustReason}
                  onChange={(e) => setAdjustReason(e.target.value)}
                  placeholder="Ví dụ: Nhập lô cây mới từ vườn Đà Lạt, hao hụt gãy cành trong vận chuyển..."
                  required
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#2D5A27]"
                />
              </div>

              {/* FOOTER ACTIONS */}
              <div className="pt-3 flex justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl font-semibold transition"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-[#2D5A27] text-white rounded-xl font-bold hover:bg-[#23461f] transition shadow-md"
                >
                  {submitting ? 'Đang lưu...' : 'Xác Nhận Cập Nhật Kho'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

