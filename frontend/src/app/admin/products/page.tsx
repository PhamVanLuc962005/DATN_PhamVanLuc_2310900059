'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import apiClient from '@/lib/api-client';
import ImageUploadField from '@/components/ImageUploadField';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Search, 
  X, 
  Sun, 
  Droplet, 
  Home, 
  AlertCircle, 
  Sparkles,
  ShieldAlert,
  Leaf
} from 'lucide-react';

export default function AdminProductsPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any | null>(null);
  const [activeTab, setActiveTab] = useState<'basic' | 'attributes'>('basic');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  // Form Fields
  const [formData, setFormData] = useState({
    name: '',
    categoryId: '',
    sku: '',
    originalPrice: 200000,
    salePrice: 180000,
    stockQuantity: 20,
    shortDesc: '',
    description: '',
    imageUrl: '',
    isActive: true,
    isFeatured: false,
    attributes: {
      lightRequirement: 'PARTIAL_SHADE',
      waterNeed: 'LOW',
      placementSpace: 'DESK',
      careDifficulty: 'EASY',
      temperatureRange: '18 - 32 độ C',
      environment: 'Chịu điều hòa tốt, đất khô ráo',
      isAirPurifying: true,
      isPetFriendly: false,
      careInstructions: 'Tưới nước 7-10 ngày/lần khi đất khô hoàn toàn.',
    },
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [prodsRes, catsRes]: any = await Promise.all([
        apiClient.get('/products?limit=50&active=all'),
        apiClient.get('/categories?all=true'),
      ]);
      setProducts(prodsRes.data || []);
      setCategories(catsRes.data || []);
      if (catsRes.data?.length > 0 && !formData.categoryId) {
        setFormData((prev) => ({ ...prev, categoryId: catsRes.data[0].id }));
      }
    } catch (err: any) {
      console.error('Lỗi nạp dữ liệu:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenCreate = () => {
    setEditingProduct(null);
    setActiveTab('basic');
    setFormData({
      name: '',
      categoryId: categories[0]?.id || '',
      sku: `MV-${Date.now().toString().slice(-4)}`,
      originalPrice: 150000,
      salePrice: 135000,
      stockQuantity: 25,
      shortDesc: '',
      description: '',
      imageUrl: 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=600&auto=format&fit=crop&q=80',
      isActive: true,
      isFeatured: false,
      attributes: {
        lightRequirement: 'PARTIAL_SHADE',
        waterNeed: 'LOW',
        placementSpace: 'DESK',
        careDifficulty: 'EASY',
        temperatureRange: '18 - 32 độ C',
        environment: 'Chịu điều hòa tốt',
        isAirPurifying: true,
        isPetFriendly: false,
        careInstructions: 'Tưới nước 1 lần/tuần, giữ đất thông thoáng.',
      },
    });
    setFormError('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (p: any) => {
    setEditingProduct(p);
    setActiveTab('basic');
    setFormData({
      name: p.name,
      categoryId: p.categoryId,
      sku: p.sku,
      originalPrice: Number(p.originalPrice),
      salePrice: p.salePrice ? Number(p.salePrice) : null as any,
      stockQuantity: p.stockQuantity,
      shortDesc: p.shortDesc || '',
      description: p.description || '',
      imageUrl: p.images?.[0]?.imageUrl || '',
      isActive: p.isActive,
      isFeatured: p.isFeatured,
      attributes: {
        lightRequirement: p.attributes?.lightRequirement || 'PARTIAL_SHADE',
        waterNeed: p.attributes?.waterNeed || 'LOW',
        placementSpace: p.attributes?.placementSpace || 'DESK',
        careDifficulty: p.attributes?.careDifficulty || 'EASY',
        temperatureRange: p.attributes?.temperatureRange || '',
        environment: p.attributes?.environment || '',
        isAirPurifying: p.attributes?.isAirPurifying ?? true,
        isPetFriendly: p.attributes?.isPetFriendly ?? false,
        careInstructions: p.attributes?.careInstructions || '',
      },
    });
    setFormError('');
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setSaving(true);

    const payload = {
      ...formData,
      images: formData.imageUrl ? [{ imageUrl: formData.imageUrl, isPrimary: true, displayOrder: 0 }] : [],
    };

    try {
      if (editingProduct) {
        await apiClient.put(`/products/${editingProduct.id}`, payload);
      } else {
        await apiClient.post('/products', payload);
      }
      setIsModalOpen(false);
      loadData();
    } catch (err: any) {
      setFormError(err.message || 'Không thể lưu cây cảnh');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (p: any) => {
    if (!confirm(`Bạn có chắc muốn xóa hoặc ngừng kinh doanh cây "${p.name}"?`)) return;

    try {
      await apiClient.delete(`/products/${p.id}`);
      loadData();
    } catch (err: any) {
      alert(err.message || 'Lỗi khi xóa sản phẩm');
    }
  };

  const filteredProducts = products.filter((p) => {
    const matchSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.sku.toLowerCase().includes(searchTerm.toLowerCase());
    const matchCat = !selectedCategory || p.categoryId === selectedCategory;
    return matchSearch && matchCat;
  });

  return (
    <div className="space-y-6">
      {/* FILTER & ACTIONS */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex flex-1 flex-col sm:flex-row gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Tìm theo tên cây hoặc SKU..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2D5A27]"
            />
          </div>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2D5A27] bg-white text-slate-700"
          >
            <option value="">-- Tất cả danh mục --</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>

        <button
          onClick={handleOpenCreate}
          className="inline-flex items-center justify-center space-x-2 px-5 py-2.5 rounded-xl bg-[#2D5A27] hover:bg-emerald-800 text-white font-semibold text-sm shadow transition"
        >
          <Plus className="w-4 h-4" />
          <span>Thêm Cây Cảnh Mới</span>
        </button>
      </div>

      {/* TABLE */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-xs uppercase font-bold text-slate-500 border-b border-slate-200 tracking-wider">
              <tr>
                <th className="px-6 py-4">Cây Cảnh</th>
                <th className="px-6 py-4">Danh Mục</th>
                <th className="px-6 py-4">Giá Bán</th>
                <th className="px-6 py-4 text-center">Tồn Kho</th>
                <th className="px-6 py-4">Thuộc Tính Sinh Thái (AI)</th>
                <th className="px-6 py-4 text-center">Trạng Thái</th>
                <th className="px-6 py-4 text-right">Thao Tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {loading ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-slate-400">
                    Đang nạp danh sách cây cảnh...
                  </td>
                </tr>
              ) : filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-slate-400">
                    Không tìm thấy sản phẩm nào
                  </td>
                </tr>
              ) : (
                filteredProducts.map((p) => {
                  const mainImage = p.images?.[0]?.imageUrl || 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=200';
                  return (
                    <tr key={p.id} className="hover:bg-slate-50/80 transition">
                      {/* PRODUCT CELL */}
                      <td className="px-6 py-4 flex items-center space-x-3.5">
                        <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 flex-shrink-0">
                          <Image src={mainImage} alt={p.name} fill className="object-cover" />
                        </div>
                        <div>
                          <div className="font-bold text-slate-900">{p.name}</div>
                          <div className="text-xs font-mono text-slate-400">{p.sku}</div>
                        </div>
                      </td>

                      {/* CATEGORY */}
                      <td className="px-6 py-4 text-xs font-semibold text-slate-700">
                        {p.category?.name || 'Chưa gán'}
                      </td>

                      {/* PRICE */}
                      <td className="px-6 py-4">
                        <div className="font-bold text-[#2D5A27]">
                          {Number(p.salePrice || p.originalPrice).toLocaleString()} đ
                        </div>
                        {p.salePrice && (
                          <div className="text-xs text-slate-400 line-through">
                            {Number(p.originalPrice).toLocaleString()} đ
                          </div>
                        )}
                      </td>

                      {/* STOCK */}
                      <td className="px-6 py-4 text-center">
                        <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-bold ${p.stockQuantity <= 5 ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-700'}`}>
                          {p.stockQuantity} chậu
                        </span>
                      </td>

                      {/* ATTRIBUTES BADGES */}
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap gap-1 max-w-xs">
                          {p.attributes?.lightRequirement && (
                            <span className="text-[10px] bg-amber-50 text-amber-800 border border-amber-200 px-1.5 py-0.5 rounded">
                              ☀️ {p.attributes.lightRequirement}
                            </span>
                          )}
                          {p.attributes?.waterNeed && (
                            <span className="text-[10px] bg-blue-50 text-blue-800 border border-blue-200 px-1.5 py-0.5 rounded">
                              💧 {p.attributes.waterNeed}
                            </span>
                          )}
                          {p.attributes?.placementSpace && (
                            <span className="text-[10px] bg-emerald-50 text-emerald-800 border border-emerald-200 px-1.5 py-0.5 rounded">
                              🏠 {p.attributes.placementSpace}
                            </span>
                          )}
                          {p.attributes?.careDifficulty && (
                            <span className="text-[10px] bg-purple-50 text-purple-800 border border-purple-200 px-1.5 py-0.5 rounded">
                              🪴 {p.attributes.careDifficulty}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* STATUS */}
                      <td className="px-6 py-4 text-center">
                        <span className={`inline-block px-2.5 py-1 rounded-full text-[11px] font-bold ${p.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                          {p.isActive ? 'Đang bán' : 'Ngừng bán'}
                        </span>
                      </td>

                      {/* ACTIONS */}
                      <td className="px-6 py-4 text-right space-x-2">
                        <button
                          onClick={() => handleOpenEdit(p)}
                          className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                          title="Chỉnh sửa cây cảnh"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(p)}
                          className="p-1.5 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                          title="Xóa hoặc ngừng bán"
                        >
                          <Trash2 className="w-4 h-4" />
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

      {/* CREATE / EDIT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-slate-100 my-8 space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-xl font-bold text-slate-900">
                  {editingProduct ? 'Chỉnh Sửa Thông Tin Cây Cảnh' : 'Thêm Mới Cây Cảnh Vào Hệ Thống'}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">Thiết lập dữ liệu thương mại và các tiêu chí sinh thái phục vụ AI</p>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* TAB SELECTOR */}
            <div className="flex border-b border-slate-200">
              <button
                type="button"
                onClick={() => setActiveTab('basic')}
                className={`px-4 py-2.5 text-xs font-bold border-b-2 transition ${activeTab === 'basic' ? 'border-[#2D5A27] text-[#2D5A27]' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
              >
                1. Thông Tin Bán Hàng & Ảnh
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('attributes')}
                className={`px-4 py-2.5 text-xs font-bold border-b-2 transition flex items-center space-x-1.5 ${activeTab === 'attributes' ? 'border-[#2D5A27] text-[#2D5A27]' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>2. Thuộc Tính Sinh Học (AI Gợi Ý)</span>
              </button>
            </div>

            {formError && (
              <div className="flex items-center space-x-2 p-3 bg-red-50 text-red-700 text-xs rounded-xl border border-red-200">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* TAB 1: BASIC INFO */}
              {activeTab === 'basic' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                        Tên Cây Cảnh *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="vd: Cây Kim Tiền Văn Phòng"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2D5A27]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                        Danh Mục Cây *
                      </label>
                      <select
                        required
                        value={formData.categoryId}
                        onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2D5A27] bg-white"
                      >
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                        Mã SKU *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.sku}
                        onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#2D5A27]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                        Giá Niêm Yết (VNĐ) *
                      </label>
                      <input
                        type="number"
                        required
                        min={1000}
                        value={formData.originalPrice}
                        onChange={(e) => setFormData({ ...formData, originalPrice: Number(e.target.value) })}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2D5A27]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                        Giá Khuyến Mãi (VNĐ)
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={formData.salePrice || ''}
                        onChange={(e) => setFormData({ ...formData, salePrice: e.target.value ? Number(e.target.value) : null as any })}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2D5A27]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                      Số Lượng Tồn Kho *
                    </label>
                    <input
                      type="number"
                      required
                      min={0}
                      value={formData.stockQuantity}
                      onChange={(e) => setFormData({ ...formData, stockQuantity: Number(e.target.value) })}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2D5A27]"
                    />
                  </div>

                  {/* ẢNH ĐẠI DIỆN CÂY CẢNH - TẢI TỪ BỘ NHỚ THIẾT BỊ HOẶC DÁN URL */}
                  <div className="p-4 rounded-2xl bg-slate-50/60 border border-slate-200">
                    <ImageUploadField
                      label="Ảnh Đại Diện Cây Cảnh"
                      value={formData.imageUrl}
                      onChange={(url) => setFormData({ ...formData, imageUrl: url })}
                      aspectRatio="square"
                      maxDimension={900}
                      hint="Nhấp để tải ảnh cây cảnh từ máy tính hoặc dán đường dẫn URL."
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                      Mô Tả Ngắn
                    </label>
                    <textarea
                      rows={2}
                      value={formData.shortDesc}
                      onChange={(e) => setFormData({ ...formData, shortDesc: e.target.value })}
                      placeholder="Mô tả tóm tắt 1-2 câu về cây cảnh..."
                      className="w-full px-4 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2D5A27]"
                    />
                  </div>
                </div>
              )}

              {/* TAB 2: PLANT ATTRIBUTES (AI CORE) */}
              {activeTab === 'attributes' && (
                <div className="space-y-4">
                  <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-900 leading-relaxed">
                    💡 <b>Quan trọng:</b> 4 thuộc tính dưới đây sẽ được sử dụng trực tiếp bởi thuật toán Scikit-Learn Cosine Similarity để so khớp với kết quả khảo sát sở thích của khách hàng.
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                        ☀️ Nhu Cầu Ánh Sáng *
                      </label>
                      <select
                        value={formData.attributes.lightRequirement}
                        onChange={(e) => setFormData({
                          ...formData,
                          attributes: { ...formData.attributes, lightRequirement: e.target.value as any }
                        })}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2D5A27] bg-white font-medium"
                      >
                        <option value="LOW_LIGHT">Bóng râm / Ít sáng (LOW_LIGHT)</option>
                        <option value="PARTIAL_SHADE">Bán râm / Nắng nhẹ (PARTIAL_SHADE)</option>
                        <option value="BRIGHT_INDIRECT">Ánh sáng tán xạ gián tiếp (BRIGHT_INDIRECT)</option>
                        <option value="DIRECT_SUN">Nắng gắt trực tiếp (DIRECT_SUN)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                        💧 Nhu Cầu Nước Tưới *
                      </label>
                      <select
                        value={formData.attributes.waterNeed}
                        onChange={(e) => setFormData({
                          ...formData,
                          attributes: { ...formData.attributes, waterNeed: e.target.value as any }
                        })}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2D5A27] bg-white font-medium"
                      >
                        <option value="LOW">Thấp (1 tuần/lần hoặc đất khô hẳn)</option>
                        <option value="MEDIUM">Trung bình (2-3 lần/tuần)</option>
                        <option value="HIGH">Cao (Tưới hàng ngày, ưa ẩm)</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                        🏠 Không Gian Phù Hợp Nhất *
                      </label>
                      <select
                        value={formData.attributes.placementSpace}
                        onChange={(e) => setFormData({
                          ...formData,
                          attributes: { ...formData.attributes, placementSpace: e.target.value as any }
                        })}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2D5A27] bg-white font-medium"
                      >
                        <option value="DESK">Bàn làm việc / Văn phòng (DESK)</option>
                        <option value="LIVING_ROOM">Phòng khách / Kệ tivi (LIVING_ROOM)</option>
                        <option value="BALCONY">Ban công / Sân thượng (BALCONY)</option>
                        <option value="BEDROOM">Phòng ngủ ban đêm (BEDROOM)</option>
                        <option value="OUTDOOR_GARDEN">Sân vườn ngoài trời (OUTDOOR_GARDEN)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                        🪴 Độ Khó Chăm Sóc *
                      </label>
                      <select
                        value={formData.attributes.careDifficulty}
                        onChange={(e) => setFormData({
                          ...formData,
                          attributes: { ...formData.attributes, careDifficulty: e.target.value as any }
                        })}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2D5A27] bg-white font-medium"
                      >
                        <option value="EASY">Rất dễ trồng (Cho người mới bắt đầu)</option>
                        <option value="MODERATE">Trung bình (Cần để ý lịch tưới)</option>
                        <option value="EXPERT">Khó (Cần kinh nghiệm cắt tỉa/bón phân)</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-6 pt-2">
                    <label className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.attributes.isAirPurifying}
                        onChange={(e) => setFormData({
                          ...formData,
                          attributes: { ...formData.attributes, isAirPurifying: e.target.checked }
                        })}
                        className="w-4 h-4 text-[#2D5A27] rounded border-slate-300 focus:ring-[#2D5A27]"
                      />
                      <span className="text-xs font-bold text-slate-800">🍃 Thanh lọc không khí tốt</span>
                    </label>

                    <label className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.attributes.isPetFriendly}
                        onChange={(e) => setFormData({
                          ...formData,
                          attributes: { ...formData.attributes, isPetFriendly: e.target.checked }
                        })}
                        className="w-4 h-4 text-[#2D5A27] rounded border-slate-300 focus:ring-[#2D5A27]"
                      />
                      <span className="text-xs font-bold text-slate-800">🐾 An toàn cho thú cưng (chó/mèo)</span>
                    </label>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                      Hướng Dẫn Chăm Sóc Chi Tiết
                    </label>
                    <textarea
                      rows={2}
                      value={formData.attributes.careInstructions}
                      onChange={(e) => setFormData({
                        ...formData,
                        attributes: { ...formData.attributes, careInstructions: e.target.value }
                      })}
                      placeholder="vd: Tưới gốc 1 lần/tuần, đặt cách cửa sổ 1 mét..."
                      className="w-full px-4 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2D5A27]"
                    />
                  </div>
                </div>
              )}

              {/* FOOTER ACTIONS */}
              <div className="pt-4 flex justify-between items-center border-t border-slate-100">
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="isFeatured"
                    checked={formData.isFeatured}
                    onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                    className="w-4 h-4 text-[#2D5A27] rounded border-slate-300 focus:ring-[#2D5A27]"
                  />
                  <label htmlFor="isFeatured" className="text-xs font-semibold text-slate-700 cursor-pointer">
                    Đánh dấu Cây Cảnh Nổi Bật
                  </label>
                </div>

                <div className="flex space-x-3">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm font-semibold hover:bg-slate-50 transition"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-6 py-2.5 rounded-xl bg-[#2D5A27] hover:bg-emerald-800 text-white text-sm font-bold shadow transition disabled:opacity-50"
                  >
                    {saving ? 'Đang lưu...' : 'Lưu Cây Cảnh'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

