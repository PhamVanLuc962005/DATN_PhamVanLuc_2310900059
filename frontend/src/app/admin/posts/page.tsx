'use client';

import { useEffect, useState } from 'react';
import { 
  FileText, 
  Plus, 
  Search, 
  Eye, 
  Edit3, 
  Trash2, 
  CheckCircle2, 
  X, 
  BookOpen, 
  Sparkles,
  ExternalLink
} from 'lucide-react';
import { useAuthStore } from '@/store/auth-store';
import ImageUploadField from '@/components/ImageUploadField';

interface PostItem {
  id: string;
  title: string;
  slug: string;
  excerpt?: string;
  content: string;
  thumbnailUrl?: string;
  category: 'CARE_GUIDE' | 'DECOR_IDEA' | 'PLANT_HEALTH';
  viewsCount: number;
  isPublished: boolean;
  createdAt: string;
}

export default function AdminPostsPage() {
  const { token } = useAuthStore();
  const [posts, setPosts] = useState<PostItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<PostItem | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<'CARE_GUIDE' | 'DECOR_IDEA' | 'PLANT_HEALTH'>('CARE_GUIDE');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [content, setContent] = useState('');
  const [isPublished, setIsPublished] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const res = await fetch('http://localhost:5000/api/cms/admin/posts', {
        headers: {
          'Authorization': `Bearer ${token || localStorage.getItem('mocvien_access_token')}`,
        },
      });
      const data = await res.json();
      if (data.success) {
        setPosts(data.data || []);
      }
    } catch (err) {
      console.error('Lỗi khi tải danh sách bài viết:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, [token]);

  const handleOpenCreateModal = () => {
    setEditingPost(null);
    setTitle('');
    setCategory('CARE_GUIDE');
    setThumbnailUrl('https://images.unsplash.com/photo-1545241047-6083a3684587?w=800');
    setExcerpt('');
    setContent('');
    setIsPublished(true);
    setModalOpen(true);
  };

  const handleOpenEditModal = (p: PostItem) => {
    setEditingPost(p);
    setTitle(p.title);
    setCategory(p.category);
    setThumbnailUrl(p.thumbnailUrl || '');
    setExcerpt(p.excerpt || '');
    setContent(p.content);
    setIsPublished(p.isPublished);
    setModalOpen(true);
  };

  const handleDeletePost = async (id: string, postTitle: string) => {
    if (!confirm(`Bạn có chắc chắn muốn xóa bài viết "${postTitle}"?`)) return;

    try {
      const res = await fetch(`http://localhost:5000/api/cms/admin/posts/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token || localStorage.getItem('mocvien_access_token')}`,
        },
      });
      const data = await res.json();
      if (data.success) {
        setMessage({ text: 'Xóa bài viết thành công!', type: 'success' });
        fetchPosts();
      }
    } catch (err) {
      setMessage({ text: 'Lỗi khi xóa bài viết', type: 'error' });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      setMessage({ text: 'Vui lòng điền tiêu đề và nội dung bài viết', type: 'error' });
      return;
    }

    try {
      setSubmitting(true);
      const url = editingPost 
        ? `http://localhost:5000/api/cms/admin/posts/${editingPost.id}`
        : 'http://localhost:5000/api/cms/admin/posts';
      const method = editingPost ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token || localStorage.getItem('mocvien_access_token')}`,
        },
        body: JSON.stringify({
          title: title.trim(),
          category,
          thumbnailUrl: thumbnailUrl.trim() || undefined,
          excerpt: excerpt.trim() || undefined,
          content: content.trim(),
          isPublished,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setMessage({ 
          text: editingPost ? 'Cập nhật bài viết thành công!' : 'Tạo bài viết mới thành công!', 
          type: 'success' 
        });
        setModalOpen(false);
        fetchPosts();
      } else {
        setMessage({ text: data.message || 'Lỗi lưu bài viết', type: 'error' });
      }
    } catch (err: any) {
      setMessage({ text: err.message || 'Lỗi kết nối máy chủ', type: 'error' });
    } finally {
      setSubmitting(false);
      setTimeout(() => setMessage(null), 4000);
    }
  };

  const getCategoryBadge = (cat: string) => {
    switch (cat) {
      case 'CARE_GUIDE':
        return <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-[#2D5A27]">Cẩm nang chăm sóc</span>;
      case 'DECOR_IDEA':
        return <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800">Không gian xanh</span>;
      case 'PLANT_HEALTH':
        return <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-800">Trị sâu bệnh</span>;
      default:
        return <span className="px-2.5 py-0.5 rounded text-xs bg-slate-100 text-slate-700">{cat}</span>;
    }
  };

  // Metrics
  const totalPosts = posts.length;
  const publishedCount = posts.filter(p => p.isPublished).length;
  const draftCount = totalPosts - publishedCount;
  const totalViews = posts.reduce((sum, p) => sum + (p.viewsCount || 0), 0);

  // Filtered
  const filteredPosts = posts.filter(p => {
    if (categoryFilter !== 'ALL' && p.category !== categoryFilter) return false;
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      return p.title.toLowerCase().includes(q) || (p.excerpt && p.excerpt.toLowerCase().includes(q));
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* METRIC CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Tổng Bài Viết</p>
            <p className="text-2xl font-bold text-slate-800 mt-1">{totalPosts}</p>
          </div>
          <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center text-[#2D5A27]">
            <BookOpen className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Đã Xuất Bản</p>
            <p className="text-2xl font-bold text-[#2D5A27] mt-1">{publishedCount}</p>
          </div>
          <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center text-[#2D5A27]">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Bản Nháp</p>
            <p className="text-2xl font-bold text-amber-600 mt-1">{draftCount}</p>
          </div>
          <div className="w-12 h-12 bg-amber-50 rounded-xl flex items-center justify-center text-amber-600">
            <FileText className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Lượt Đọc Toàn Bộ</p>
            <p className="text-2xl font-bold text-indigo-600 mt-1">{totalViews.toLocaleString('vi-VN')}</p>
          </div>
          <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600">
            <Eye className="w-6 h-6" />
          </div>
        </div>
      </div>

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

      {/* FILTER & ACTIONS BAR */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-4 justify-between items-center">
        {/* CATEGORY TABS */}
        <div className="flex flex-wrap gap-1.5 w-full md:w-auto">
          {[
            { key: 'ALL', label: 'Tất cả' },
            { key: 'CARE_GUIDE', label: 'Chăm sóc' },
            { key: 'DECOR_IDEA', label: 'Không gian xanh' },
            { key: 'PLANT_HEALTH', label: 'Sức khỏe cây' },
          ].map(f => (
            <button
              key={f.key}
              onClick={() => setCategoryFilter(f.key)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                categoryFilter === f.key ? 'bg-[#2D5A27] text-white shadow-sm' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Tìm theo tiêu đề bài viết..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#2D5A27]"
            />
          </div>

          <button
            onClick={handleOpenCreateModal}
            className="flex items-center gap-2 px-4 py-2 bg-[#2D5A27] text-white rounded-xl text-xs font-bold hover:bg-[#23461f] transition shadow-md whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Viết Bài Mới</span>
          </button>
        </div>
      </div>

      {/* POSTS TABLE */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                <th className="py-4 px-6">Bài Viết</th>
                <th className="py-4 px-6">Chuyên Mục</th>
                <th className="py-4 px-6 text-center">Lượt Xem</th>
                <th className="py-4 px-6 text-center">Trạng Thái</th>
                <th className="py-4 px-6">Ngày Tạo</th>
                <th className="py-4 px-6 text-right">Thao Tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    <div className="inline-block animate-spin w-6 h-6 border-2 border-emerald-600 border-t-transparent rounded-full mb-2"></div>
                    <p>Đang tải dữ liệu bài viết...</p>
                  </td>
                </tr>
              ) : filteredPosts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    <FileText className="w-10 h-10 mx-auto text-slate-300 mb-2" />
                    <p className="text-sm font-medium">Chưa có bài viết nào</p>
                  </td>
                </tr>
              ) : (
                filteredPosts.map((post) => (
                  <tr key={post.id} className="hover:bg-slate-50/60 transition">
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        {post.thumbnailUrl ? (
                          <img 
                            src={post.thumbnailUrl} 
                            alt={post.title} 
                            className="w-14 h-10 object-cover rounded-xl border border-slate-100 shadow-xs flex-shrink-0" 
                          />
                        ) : (
                          <div className="w-14 h-10 bg-slate-100 rounded-xl flex items-center justify-center text-slate-400 flex-shrink-0">
                            🌿
                          </div>
                        )}
                        <div>
                          <div className="font-bold text-slate-800 text-sm max-w-md line-clamp-1">{post.title}</div>
                          <div className="text-slate-400 text-[11px] line-clamp-1 mt-0.5">{post.excerpt || 'Không có mô tả ngắn'}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      {getCategoryBadge(post.category)}
                    </td>
                    <td className="py-4 px-6 text-center font-mono font-bold text-slate-700">
                      {post.viewsCount || 0}
                    </td>
                    <td className="py-4 px-6 text-center">
                      {post.isPublished ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                          Xuất bản
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                          Bản nháp
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-6 text-slate-500">
                      {new Date(post.createdAt).toLocaleDateString('vi-VN')}
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <a
                          href={`/blog/${post.slug}`}
                          target="_blank"
                          title="Xem trên web"
                          className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                        <button
                          onClick={() => handleOpenEditModal(post)}
                          title="Chỉnh sửa"
                          className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeletePost(post.id, post.title)}
                          title="Xóa bài viết"
                          className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg transition"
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
          <div className="bg-white rounded-3xl max-w-3xl w-full border border-slate-200 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 text-[#2D5A27] flex items-center justify-center">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    {editingPost ? 'Chỉnh Sửa Bài Viết Cẩm Nang' : 'Soạn Thảo Bài Viết Mới'}
                  </h3>
                  <p className="text-xs text-slate-500">Chia sẻ kiến thức cây cảnh & mẹo chăm sóc xanh</p>
                </div>
              </div>
              <button 
                onClick={() => setModalOpen(false)}
                className="p-2 text-slate-400 hover:text-slate-600 rounded-xl"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs overflow-y-auto flex-1">
              <div>
                <label className="block font-bold text-slate-700 mb-1.5 uppercase tracking-wider text-[10px]">
                  Tiêu đề bài viết
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ví dụ: Bí quyết tưới nước đúng cách cho cây Kim Ngân trong phòng máy lạnh"
                  required
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#2D5A27]"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1.5 uppercase tracking-wider text-[10px]">
                    Chuyên mục
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as any)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none"
                  >
                    <option value="CARE_GUIDE">Cẩm nang chăm sóc</option>
                    <option value="DECOR_IDEA">Bố trí không gian xanh</option>
                    <option value="PLANT_HEALTH">Nhận biết & Trị sâu bệnh</option>
                  </select>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50/70 border border-slate-200">
                  <ImageUploadField
                    label="Ảnh đại diện bài viết (Thumbnail)"
                    value={thumbnailUrl}
                    onChange={setThumbnailUrl}
                    aspectRatio="video"
                    maxDimension={1000}
                    hint="Nhấp để tải ảnh bìa bài viết từ máy tính hoặc dán URL."
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1.5 uppercase tracking-wider text-[10px]">
                  Đoạn tóm tắt ngắn (Excerpt)
                </label>
                <textarea
                  rows={2}
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  placeholder="Tóm tắt nội dung 1-2 câu để hiển thị ngoài danh sách bài viết..."
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#2D5A27]"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1.5 uppercase tracking-wider text-[10px]">
                  Nội dung chi tiết bài viết (Hỗ trợ định dạng văn bản / đoạn văn)
                </label>
                <textarea
                  rows={10}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Nhập nội dung bài viết hướng dẫn chi tiết..."
                  required
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 font-mono leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#2D5A27]"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="publishCheckbox"
                  checked={isPublished}
                  onChange={(e) => setIsPublished(e.target.checked)}
                  className="w-4 h-4 text-[#2D5A27] rounded border-slate-300 focus:ring-[#2D5A27]"
                />
                <label htmlFor="publishCheckbox" className="font-semibold text-slate-800 cursor-pointer">
                  Xuất bản ngay lên website (Cho phép khách hàng đọc)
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
                  {submitting ? 'Đang lưu...' : (editingPost ? 'Lưu Thay Đổi' : 'Đăng Bài Viết')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

