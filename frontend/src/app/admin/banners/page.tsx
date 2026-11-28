'use client';

import { useEffect, useState } from 'react';
import { 
  Image as ImageIcon, 
  Plus, 
  Trash2, 
  Edit3, 
  CheckCircle2, 
  X, 
  ExternalLink,
  Sparkles,
  Eye,
  EyeOff
} from 'lucide-react';
import { useAuthStore } from '@/store/auth-store';
import ImageUploadField from '@/components/ImageUploadField';

interface BannerItem {
  id: string;
  title: string;
  imageUrl: string;
  linkUrl?: string;
  position: 'HOME_HERO' | 'PROMO_STRIP' | 'SIDEBAR';
  displayOrder: number;
  isActive: boolean;
  createdAt: string;
}

export default function AdminBannersPage() {
  const { token } = useAuthStore();
  const [banners, setBanners] = useState<BannerItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState<BannerItem | null>(null);
  const [title, setTitle] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [position, setPosition] = useState<'HOME_HERO' | 'PROMO_STRIP' | 'SIDEBAR'>('HOME_HERO');
  const [displayOrder, setDisplayOrder] = useState<number>(1);
  const [isActive, setIsActive] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const fetchBanners = async () => {
    try {
      setLoading(true);
      const res = await fetch('http://localhost:5000/api/cms/admin/banners', {
        headers: {
          'Authorization': `Bearer ${token || localStorage.getItem('mocvien_access_token')}`,
        },
      });
      const data = await res.json();
      if (data.success) {
        setBanners(data.data || []);
      }
    } catch (err) {
      console.error('Lỗi khi tải danh sách banners:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBanners();
  }, [token]);

  const handleOpenCreateModal = () => {
    setEditingBanner(null);
    setTitle('');
    setImageUrl('https://images.unsplash.com/photo-1463936575829-25148e1db1b8?w=1400');
    setLinkUrl('/products');
    setPosition('HOME_HERO');
    setDisplayOrder(banners.length + 1);
    setIsActive(true);
    setModalOpen(true);
  };

  const handleOpenEditModal = (b: BannerItem) => {
    setEditingBanner(b);
    setTitle(b.title);
    setImageUrl(b.imageUrl);
    setLinkUrl(b.linkUrl || '');
    setPosition(b.position);
    setDisplayOrder(b.displayOrder);
    setIsActive(b.isActive);
    setModalOpen(true);
  };

  const handleDeleteBanner = async (id: string, bannerTitle: string) => {
    if (!confirm(`Bạn có chắc chắn muốn xóa banner "${bannerTitle}"?`)) return;

    try {
      const res = await fetch(`http://localhost:5000/api/cms/admin/banners/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token || localStorage.getItem('mocvien_access_token')}`,
        },
      });
      const data = await res.json();
      if (data.success) {
        setMessage({ text: 'Xóa banner thành công!', type: 'success' });
        fetchBanners();
      }
    } catch (err) {
      setMessage({ text: 'Lỗi khi xóa banner', type: 'error' });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !imageUrl.trim()) {
      setMessage({ text: 'Vui lòng điền tiêu đề và URL hình ảnh', type: 'error' });
      return;
    }

    try {
      setSubmitting(true);
      const url = editingBanner 
        ? `http://localhost:5000/api/cms/admin/banners/${editingBanner.id}`
        : 'http://localhost:5000/api/cms/admin/banners';
      const method = editingBanner ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token || localStorage.getItem('mocvien_access_token')}`,
        },
        body: JSON.stringify({
          title: title.trim(),
          imageUrl: imageUrl.trim(),
          linkUrl: linkUrl.trim() || undefined,
          position,
          displayOrder: Number(displayOrder),
          isActive,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setMessage({ 
          text: editingBanner ? 'Cập nhật banner thành công!' : 'Tạo banner mới thành công!', 
          type: 'success' 
        });
        setModalOpen(false);
        fetchBanners();
      } else {
        setMessage({ text: data.message || 'Lỗi lưu banner', type: 'error' });
      }
    } catch (err: any) {
      setMessage({ text: err.message || 'Lỗi kết nối máy chủ', type: 'error' });
    } finally {
      setSubmitting(false);
      setTimeout(() => setMessage(null), 4000);
    }
  };

  return (
    <div className="space-y-6">
      {/* ALERT */}
      {message && (
        <div className={`p-4 rounded-xl flex items-center justify-between text-sm font-medium ${
          message.type === 'success' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-rose-50 text-rose-800 border border-rose-200'
        }`}>
          <span>{message.text}</span>
          <button onClick={() => setMessage(null)} className="text-slate-400 hover:text-slate-600">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* HEADER & ACTION */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex justify-between items-center">
        <div>
          <h2 className="text-base font-bold text-slate-800">Danh Sách Banner Tiếp Thị</h2>
          <p className="text-xs text-slate-500">Quản lý banner trang chủ, thanh khuyến mãi và chiến dịch ưu đãi</p>
        </div>

        <button
          onClick={handleOpenCreateModal}
          className="flex items-center gap-2 px-4 py-2 bg-[#2D5A27] text-white rounded-xl text-xs font-bold hover:bg-[#23461f] transition shadow-md"
        >
          <Plus className="w-4 h-4" />
          <span>Thêm Banner Mới</span>
        </button>
      </div>

      {/* BANNERS LIST */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                <th className="py-4 px-6">Ảnh Banner</th>
                <th className="py-4 px-6">Tiêu Đề</th>
                <th className="py-4 px-6">Vị Trí</th>
                <th className="py-4 px-6 text-center">Thứ Tự</th>
                <th className="py-4 px-6 text-center">Trạng Thái</th>
                <th className="py-4 px-6 text-right">Thao Tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    <div className="inline-block animate-spin w-6 h-6 border-2 border-emerald-600 border-t-transparent rounded-full mb-2"></div>
                    <p>Đang tải banners...</p>
                  </td>
                </tr>
              ) : banners.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    <ImageIcon className="w-10 h-10 mx-auto text-slate-300 mb-2" />
                    <p className="text-sm font-medium">Chưa có banner nào</p>
                  </td>
                </tr>
              ) : (
                banners.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50/60 transition">
                    <td className="py-4 px-6">
                      <div className="relative w-36 h-16 rounded-xl overflow-hidden border border-slate-100 shadow-xs bg-slate-100">
                        <img src={b.imageUrl} alt={b.title} className="w-full h-full object-cover" />
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="font-bold text-slate-800 text-sm">{b.title}</div>
                      {b.linkUrl && (
                        <a 
                          href={b.linkUrl} 
                          target="_blank" 
                          className="text-[11px] text-[#2D5A27] hover:underline flex items-center gap-1 mt-0.5"
                        >
                          <span>{b.linkUrl}</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </td>
                    <td className="py-4 px-6">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">
                        {b.position}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-center font-mono font-bold text-slate-800">
                      #{b.displayOrder}
                    </td>
                    <td className="py-4 px-6 text-center">
                      {b.isActive ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                          Đang bật
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600">
                          Đang tắt
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleOpenEditModal(b)}
                          className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                          title="Sửa banner"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteBanner(b.id, b.title)}
                          className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg transition"
                          title="Xóa banner"
                        >
                          <Trash2 className="w-4 h-4" />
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

      {/* CREATE / EDIT MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full border border-slate-200 shadow-2xl overflow-hidden">
            <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 text-[#2D5A27] flex items-center justify-center">
                  <ImageIcon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    {editingBanner ? 'Sửa Banner Tiếp Thị' : 'Tạo Banner Mới'}
                  </h3>
                  <p className="text-xs text-slate-500">Cấu hình hiển thị ảnh banner trên giao diện</p>
                </div>
              </div>
              <button 
                onClick={() => setModalOpen(false)}
                className="p-2 text-slate-400 hover:text-slate-600 rounded-xl"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1.5 uppercase tracking-wider text-[10px]">
                  Tiêu đề banner
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ví dụ: Đón Xuân Sang - Rinh Cây Tài Lộc Giảm Đến 30%"
                  required
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#2D5A27]"
                />
              </div>

              <div className="p-4 rounded-2xl bg-slate-50/70 border border-slate-200">
                <ImageUploadField
                  label="Hình ảnh banner (Chất lượng cao)"
                  value={imageUrl}
                  onChange={setImageUrl}
                  aspectRatio="banner"
                  maxDimension={1600}
                  required
                  hint="Nhấp để tải ảnh banner quảng cáo từ máy tính hoặc dán URL."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1.5 uppercase tracking-wider text-[10px]">
                    Vị trí hiển thị
                  </label>
                  <select
                    value={position}
                    onChange={(e) => setPosition(e.target.value as any)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none"
                  >
                    <option value="HOME_HERO">Đầu trang chủ (Home Hero)</option>
                    <option value="PROMO_STRIP">Dải khuyến mãi (Promo Strip)</option>
                    <option value="SIDEBAR">Thanh bên (Sidebar)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1.5 uppercase tracking-wider text-[10px]">
                    Thứ tự hiển thị
                  </label>
                  <input
                    type="number"
                    value={displayOrder}
                    onChange={(e) => setDisplayOrder(Number(e.target.value))}
                    min={1}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1.5 uppercase tracking-wider text-[10px]">
                  Đường dẫn chuyển hướng (Link URL khi click)
                </label>
                <input
                  type="text"
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                  placeholder="/products hoặc https://..."
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#2D5A27]"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="activeBannerCheckbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="w-4 h-4 text-[#2D5A27] rounded border-slate-300 focus:ring-[#2D5A27]"
                />
                <label htmlFor="activeBannerCheckbox" className="font-semibold text-slate-800 cursor-pointer">
                  Kích hoạt hiển thị banner này ngay lập tức
                </label>
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl font-semibold transition"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2 bg-[#2D5A27] text-white rounded-xl font-bold hover:bg-[#23461f] transition shadow-md"
                >
                  {submitting ? 'Đang lưu...' : (editingBanner ? 'Lưu Thay Đổi' : 'Tạo Banner')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

