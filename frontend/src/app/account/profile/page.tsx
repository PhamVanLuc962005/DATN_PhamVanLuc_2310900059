'use client';

import { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { 
  User, 
  Mail, 
  Phone, 
  Lock, 
  MapPin, 
  Plus, 
  Trash2, 
  Edit3, 
  Check, 
  ShieldCheck, 
  Sparkles, 
  ArrowRight,
  Package,
  Heart,
  AlertCircle,
  Save,
  CheckCircle2,
  Upload,
  Camera
} from 'lucide-react';
import { useAuthStore } from '@/store/auth-store';
import apiClient from '@/lib/api-client';

interface AddressItem {
  id: string;
  recipientName: string;
  phoneNumber: string;
  province: string;
  district: string;
  ward: string;
  streetAddress: string;
  isDefault: boolean;
  createdAt: string;
}

export default function AccountProfilePage() {
  const { user, isAuthenticated, fetchMe, setUser } = useAuthStore();
  const [loading, setLoading] = useState(true);

  // Form State: Thông tin cá nhân
  const [fullName, setFullName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMessage, setProfileMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // Form State: Đổi mật khẩu
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // Address State
  const [addresses, setAddresses] = useState<AddressItem[]>([]);
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);
  const [addressForm, setAddressForm] = useState({
    recipientName: '',
    phoneNumber: '',
    province: '',
    district: '',
    ward: '',
    streetAddress: '',
    isDefault: false,
  });
  const [addressSaving, setAddressSaving] = useState(false);

  // File Upload Ref & Handler
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Vui lòng chọn tệp hình ảnh hợp lệ (PNG, JPG, JPEG, WEBP)');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new window.Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxSize = 300;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > maxSize) {
            height = Math.round((height * maxSize) / width);
            width = maxSize;
          }
        } else {
          if (height > maxSize) {
            width = Math.round((width * maxSize) / height);
            height = maxSize;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
          setAvatarUrl(dataUrl);
        } else {
          setAvatarUrl(event.target?.result as string);
        }
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  useEffect(() => {
    fetchMe();
    loadAddresses();
  }, []);

  useEffect(() => {
    if (user) {
      setFullName(user.fullName || '');
      setPhoneNumber(user.phoneNumber || '');
      setAvatarUrl(user.avatarUrl || '');
      setLoading(false);
    }
  }, [user]);

  const loadAddresses = async () => {
    try {
      const res: any = await apiClient.get('/users/addresses');
      if (res.data) {
        setAddresses(res.data);
      }
    } catch (err) {
      console.error('Lỗi khi tải danh sách địa chỉ:', err);
    }
  };

  // CẬP NHẬT THÔNG TIN CÁ NHÂN
  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setProfileSaving(true);
      setProfileMessage(null);
      const res: any = await apiClient.put('/users/profile', {
        fullName,
        phoneNumber,
        avatarUrl,
      });
      if (res.success) {
        setProfileMessage({ text: 'Cập nhật thông tin cá nhân thành công!', type: 'success' });
        if (res.data) {
          setUser({ ...(user as any), ...res.data });
        }
        await fetchMe();
      } else {
        setProfileMessage({ text: res.message || 'Không thể cập nhật thông tin', type: 'error' });
      }
    } catch (err: any) {
      setProfileMessage({ text: err.response?.data?.message || err.message || 'Lỗi khi cập nhật', type: 'error' });
    } finally {
      setProfileSaving(false);
      setTimeout(() => setProfileMessage(null), 4000);
    }
  };

  // XÓA THÔNG TIN PHỤ (RESET PHONE / AVATAR)
  const handleClearOptionalData = async () => {
    if (!confirm('Bạn có chắc muốn xóa số điện thoại và ảnh đại diện tùy chỉnh?')) return;
    try {
      setProfileSaving(true);
      const res: any = await apiClient.put('/users/profile', {
        fullName,
        phoneNumber: '',
        avatarUrl: '',
      });
      setPhoneNumber('');
      setAvatarUrl('');
      setProfileMessage({ text: 'Đã xóa thông tin phụ thành công', type: 'success' });
      if (res.data) {
        setUser({ ...(user as any), ...res.data });
      }
      await fetchMe();
    } catch (err: any) {
      setProfileMessage({ text: 'Lỗi khi xóa dữ liệu', type: 'error' });
    } finally {
      setProfileSaving(false);
      setTimeout(() => setProfileMessage(null), 4000);
    }
  };

  // ĐỔI MẬT KHẨU
  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      setPasswordMessage({ text: 'Mật khẩu mới phải có tối thiểu 6 ký tự', type: 'error' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordMessage({ text: 'Mật khẩu xác nhận không khớp', type: 'error' });
      return;
    }

    try {
      setPasswordSaving(true);
      setPasswordMessage(null);
      const res: any = await apiClient.put('/users/change-password', {
        currentPassword,
        newPassword,
      });
      if (res.success) {
        setPasswordMessage({ text: 'Đổi mật khẩu tài khoản thành công!', type: 'success' });
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      } else {
        setPasswordMessage({ text: res.message || 'Đổi mật khẩu thất bại', type: 'error' });
      }
    } catch (err: any) {
      setPasswordMessage({ text: err.response?.data?.message || err.message || 'Mật khẩu hiện tại không chính xác', type: 'error' });
    } finally {
      setPasswordSaving(false);
      setTimeout(() => setPasswordMessage(null), 4000);
    }
  };

  // MỞ MODAL THÊM / SỬA ĐỊA CHỈ
  const handleOpenAddressModal = (address?: AddressItem) => {
    if (address) {
      setEditingAddressId(address.id);
      setAddressForm({
        recipientName: address.recipientName,
        phoneNumber: address.phoneNumber,
        province: address.province,
        district: address.district,
        ward: address.ward,
        streetAddress: address.streetAddress,
        isDefault: address.isDefault,
      });
    } else {
      setEditingAddressId(null);
      setAddressForm({
        recipientName: user?.fullName || '',
        phoneNumber: user?.phoneNumber || '',
        province: 'Hà Nội',
        district: 'Cầu Giấy',
        ward: 'Dịch Vọng Hậu',
        streetAddress: '',
        isDefault: addresses.length === 0,
      });
    }
    setShowAddressModal(true);
  };

  // LƯU ĐỊA CHỈ (THÊM HOẶC SỬA)
  const handleSaveAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addressForm.streetAddress.trim()) {
      alert('Vui lòng nhập địa chỉ cụ thể');
      return;
    }

    try {
      setAddressSaving(true);
      if (editingAddressId) {
        await apiClient.put(`/users/addresses/${editingAddressId}`, addressForm);
      } else {
        await apiClient.post('/users/addresses', addressForm);
      }
      setShowAddressModal(false);
      await loadAddresses();
    } catch (err) {
      console.error('Lỗi khi lưu địa chỉ:', err);
      alert('Không thể lưu địa chỉ');
    } finally {
      setAddressSaving(false);
    }
  };

  // XÓA ĐỊA CHỈ
  const handleDeleteAddress = async (id: string) => {
    if (!confirm('Bạn có chắc chắn muốn xóa địa chỉ này?')) return;
    try {
      await apiClient.delete(`/users/addresses/${id}`);
      await loadAddresses();
    } catch (err) {
      alert('Lỗi khi xóa địa chỉ');
    }
  };

  // ĐẶT ĐỊA CHỈ MẶC ĐỊNH
  const handleSetDefaultAddress = async (id: string) => {
    try {
      await apiClient.put(`/users/addresses/${id}/default`, {});
      await loadAddresses();
    } catch (err) {
      alert('Không thể đặt làm mặc định');
    }
  };

  const sampleAvatars = [
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200',
    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200',
    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200',
  ];

  return (
    <div className="min-h-screen bg-[#FBFDFB] flex flex-col justify-between">
      <Header />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 w-full space-y-8">
        {/* HEADER SECTION */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200/80 pb-6">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100/80 text-[#2D5A27] text-xs font-bold uppercase tracking-wider mb-2">
              <User className="w-3.5 h-3.5 text-emerald-600" />
              <span>Trung Tâm Quản Lý Tài Khoản</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Thông Tin & Hồ Sơ Cá Nhân
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Quản lý thông tin định danh, đổi mật khẩu và quản lý sổ địa chỉ giao nhận cây cảnh
            </p>
          </div>

          {/* LỐI TẮT SANG TRANG GU CÂY AI */}
          <Link
            href="/account/plant-profile"
            className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-[#2D5A27] to-emerald-700 text-white text-xs font-bold hover:shadow-md hover:from-emerald-800 hover:to-[#2D5A27] transition self-start md:self-auto"
          >
            <Sparkles className="w-4 h-4 text-emerald-300 animate-pulse" />
            <span>Xem Hồ Sơ Gu Cây Cảnh & Lịch Sử AI</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* MAIN GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* LEFT COLUMN: OVERVIEW CARD & CHANGE PASSWORD (4 COLS) */}
          <div className="lg:col-span-4 space-y-6">
            {/* USER CARD OVERVIEW */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-5">
              <div className="flex items-center gap-4">
                <div className="relative w-16 h-16 rounded-2xl overflow-hidden bg-[#2D5A27] text-white flex items-center justify-center font-black text-2xl shadow-sm">
                  {avatarUrl ? (
                    <img src={avatarUrl} alt={fullName} className="w-full h-full object-cover" />
                  ) : (
                    <span>{fullName?.charAt(0)?.toUpperCase() || 'U'}</span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-slate-900 text-base truncate">{fullName || 'Khách Mộc Viên'}</h3>
                  <p className="text-xs text-slate-400 truncate">{user?.email}</p>
                  <span className={`inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${user?.role === 'ADMIN' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-[#2D5A27]'
                    }`}>
                    {user?.role === 'ADMIN' ? 'Quản trị viên' : 'Thành viên Mộc Viên'}
                  </span>
                </div>
              </div>

              {/* QUICK LINKS */}
              <div className="pt-3 border-t border-slate-100 space-y-2">
                <Link
                  href="/account/orders"
                  className="flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-emerald-50 text-slate-700 hover:text-[#2D5A27] text-xs font-semibold transition"
                >
                  <span className="flex items-center gap-2">
                    <Package className="w-4 h-4 text-emerald-600" />
                    <span>Lịch sử đơn mua hàng</span>
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                </Link>

                <Link
                  href="/wishlist"
                  className="flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-rose-50 text-slate-700 hover:text-rose-600 text-xs font-semibold transition"
                >
                  <span className="flex items-center gap-2">
                    <Heart className="w-4 h-4 text-rose-500" />
                    <span>Cây cảnh yêu thích</span>
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                </Link>

                <Link
                  href="/account/plant-profile"
                  className="flex items-center justify-between p-3 rounded-xl bg-emerald-50/70 hover:bg-emerald-100/70 text-[#2D5A27] text-xs font-bold transition border border-emerald-100"
                >
                  <span className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-emerald-600" />
                    <span>Quản lý Gu Cây & Lịch sử AI</span>
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-emerald-700" />
                </Link>
              </div>
            </div>

            {/* CHANGE PASSWORD CARD */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Lock className="w-4 h-4 text-[#2D5A27]" />
                <span>Đổi Mật Khẩu</span>
              </h3>

              {passwordMessage && (
                <div className={`p-3 rounded-xl flex items-center gap-2 text-xs font-semibold ${passwordMessage.type === 'success' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-rose-50 text-rose-800 border border-rose-200'
                  }`}>
                  {passwordMessage.type === 'success' ? <CheckCircle2 className="w-4 h-4 flex-shrink-0" /> : <AlertCircle className="w-4 h-4 flex-shrink-0" />}
                  <span>{passwordMessage.text}</span>
                </div>
              )}

              <form onSubmit={handleChangePassword} className="space-y-3 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Mật khẩu hiện tại</label>
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    required
                    placeholder="••••••••"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2D5A27] text-xs"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Mật khẩu mới</label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    minLength={6}
                    placeholder="Tối thiểu 6 ký tự"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2D5A27] text-xs"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Xác nhận mật khẩu mới</label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    placeholder="Nhập lại mật khẩu mới"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2D5A27] text-xs"
                  />
                </div>

                <button
                  type="submit"
                  disabled={passwordSaving}
                  className="w-full py-2.5 bg-[#2D5A27] hover:bg-[#23461f] text-white font-bold rounded-xl transition shadow-xs text-xs mt-1"
                >
                  {passwordSaving ? 'Đang cập nhật...' : 'Cập nhật mật khẩu'}
                </button>
              </form>
            </div>
          </div>

          {/* RIGHT COLUMN: EDIT PROFILE & ADDRESS BOOK (8 COLS) */}
          <div className="lg:col-span-8 space-y-6">
            {/* EDIT PROFILE FORM */}
            <div className="bg-white p-6 sm:p-7 rounded-3xl border border-slate-200 shadow-xs space-y-6">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <h3 className="font-bold text-slate-900 text-base">Chỉnh Sửa Thông Tin Cá Nhân</h3>
                  <p className="text-xs text-slate-500 mt-0.5">Cập nhật họ tên hiển thị và số điện thoại liên hệ giao cây</p>
                </div>
                <button
                  type="button"
                  onClick={handleClearOptionalData}
                  className="text-xs text-slate-400 hover:text-red-500 transition font-medium"
                >
                  Xóa thông tin phụ
                </button>
              </div>

              {profileMessage && (
                <div className={`p-3.5 rounded-xl flex items-center gap-2 text-xs font-semibold ${profileMessage.type === 'success' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-rose-50 text-rose-800 border border-rose-200'
                  }`}>
                  {profileMessage.type === 'success' ? <CheckCircle2 className="w-4 h-4 flex-shrink-0" /> : <AlertCircle className="w-4 h-4 flex-shrink-0" />}
                  <span>{profileMessage.text}</span>
                </div>
              )}

              <form onSubmit={handleUpdateProfile} className="space-y-5 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* FULL NAME */}
                  <div>
                    <label className="block font-bold text-slate-700 mb-1.5 uppercase tracking-wider text-[11px]">
                      Họ và Tên <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      required
                      placeholder="vd: Phạm Văn Lực"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2D5A27] text-xs font-semibold text-slate-800"
                    />
                  </div>

                  {/* PHONE NUMBER */}
                  <div>
                    <label className="block font-bold text-slate-700 mb-1.5 uppercase tracking-wider text-[11px]">
                      Số Điện Thoại
                    </label>
                    <input
                      type="tel"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="vd: 0912345678"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2D5A27] text-xs text-slate-800"
                    />
                  </div>

                  {/* EMAIL (READ ONLY) */}
                  <div className="sm:col-span-2">
                    <label className="block font-bold text-slate-700 mb-1.5 uppercase tracking-wider text-[11px]">
                      Email Đăng Ký Tài Khoản
                    </label>
                    <input
                      type="email"
                      value={user?.email || ''}
                      disabled
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-100 text-slate-500 text-xs cursor-not-allowed"
                    />
                    <p className="text-[10px] text-slate-400 mt-1">Email được dùng làm định danh đăng nhập và nhận hóa đơn điện tử.</p>
                  </div>

                  {/* AVATAR TẢI TỪ THIẾT BỊ / MÁY TÍNH */}
                  <div className="sm:col-span-2">
                    <label className="block font-bold text-slate-700 mb-2 uppercase tracking-wider text-[11px]">
                      Ảnh Đại Diện (Avatar)
                    </label>

                    {/* Hidden input file cho bộ chọn tệp của thiết bị */}
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileUpload}
                      accept="image/*"
                      className="hidden"
                    />

                    <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row items-center gap-4">
                      {/* PREVIEW ẢNH ĐẠI DIỆN HIỆN TẠI */}
                      <div className="relative w-20 h-20 rounded-2xl overflow-hidden bg-[#2D5A27] text-white flex items-center justify-center font-black text-2xl shadow-sm border-2 border-white flex-shrink-0">
                        {avatarUrl ? (
                          <img src={avatarUrl} alt="Preview Avatar" className="w-full h-full object-cover" />
                        ) : (
                          <span>{fullName?.charAt(0)?.toUpperCase() || 'U'}</span>
                        )}
                      </div>

                      {/* NÚT TẢI ẢNH LÊN */}
                      <div className="flex-1 text-center sm:text-left space-y-2">
                        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#2D5A27] hover:bg-[#23461f] text-white font-bold text-xs transition shadow-xs cursor-pointer"
                          >
                            <Upload className="w-3.5 h-3.5" />
                            <span>Tải ảnh lên từ thiết bị / máy tính</span>
                          </button>

                          {avatarUrl && (
                            <button
                              type="button"
                              onClick={() => setAvatarUrl('')}
                              className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-red-300 text-slate-600 hover:text-red-500 text-xs font-semibold transition cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Xóa ảnh</span>
                            </button>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-400">
                          Bấm nút để mở thư viện ảnh trong máy của bạn (Hỗ trợ JPG, PNG, WEBP - tự động tối ưu sắc nét).
                        </p>
                      </div>
                    </div>

                    {/* SAMPLE AVATAR CHOOSER */}
                    <div className="flex items-center gap-2 mt-3">
                      <span className="text-[11px] text-slate-400">Hoặc chọn avatar mẫu có sẵn:</span>
                      {sampleAvatars.map((url, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => setAvatarUrl(url)}
                          className={`w-7 h-7 rounded-full overflow-hidden border-2 shadow-xs transition ${
                            avatarUrl === url ? 'border-[#2D5A27] scale-110' : 'border-white hover:border-[#2D5A27]'
                          }`}
                          title={`Avatar mẫu ${i + 1}`}
                        >
                          <img src={url} alt={`Avatar ${i}`} className="w-full h-full object-cover" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    disabled={profileSaving}
                    className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#2D5A27] hover:bg-[#23461f] text-white font-bold rounded-xl transition shadow-xs text-xs"
                  >
                    <Save className="w-4 h-4" />
                    <span>{profileSaving ? 'Đang lưu...' : 'Lưu Thay Đổi'}</span>
                  </button>
                </div>
              </form>
            </div>

            {/* ADDRESS BOOK (QUẢN LÝ SỔ ĐỊA CHỈ NHẬN HÀNG) */}
            <div className="bg-white p-6 sm:p-7 rounded-3xl border border-slate-200 shadow-xs space-y-6">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-[#2D5A27]" />
                    <span>Sổ Địa Chỉ Giao Hàng</span>
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">Địa chỉ dùng để tự động điền khi thanh toán đơn cây cảnh</p>
                </div>

                <button
                  type="button"
                  onClick={() => handleOpenAddressModal()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-50 text-[#2D5A27] hover:bg-[#2D5A27] hover:text-white font-bold text-xs transition border border-emerald-200"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Thêm Địa Chỉ Mới</span>
                </button>
              </div>

              {/* ADDRESS LIST */}
              {addresses.length === 0 ? (
                <div className="py-8 text-center text-slate-400 space-y-2">
                  <MapPin className="w-8 h-8 mx-auto text-slate-300" />
                  <p className="text-xs font-semibold text-slate-600">Bạn chưa lưu địa chỉ nhận hàng nào.</p>
                  <p className="text-[11px] text-slate-400">Hãy thêm địa chỉ để chốt đơn mua cây cảnh nhanh chóng hơn nhé!</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {addresses.map((addr) => (
                    <div
                      key={addr.id}
                      className={`p-4 rounded-2xl border transition relative flex flex-col justify-between ${addr.isDefault
                        ? 'border-emerald-300 bg-emerald-50/40 shadow-xs'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-900 text-xs">{addr.recipientName}</span>
                          {addr.isDefault && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#2D5A27] bg-emerald-100 px-2 py-0.5 rounded-full">
                              <Check className="w-3 h-3" /> Mặc định
                            </span>
                          )}
                        </div>

                        <p className="text-xs text-slate-600 flex items-center gap-1">
                          <Phone className="w-3 h-3 text-slate-400" />
                          <span>{addr.phoneNumber}</span>
                        </p>

                        <p className="text-xs text-slate-700 leading-relaxed">
                          {addr.streetAddress}, {addr.ward}, {addr.district}, {addr.province}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-slate-100/80 mt-3 flex items-center justify-between text-xs">
                        {!addr.isDefault ? (
                          <button
                            type="button"
                            onClick={() => handleSetDefaultAddress(addr.id)}
                            className="text-[11px] font-bold text-[#2D5A27] hover:underline"
                          >
                            Đặt làm mặc định
                          </button>
                        ) : <span />}

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleOpenAddressModal(addr)}
                            className="p-1.5 text-slate-400 hover:text-[#2D5A27] rounded-lg transition"
                            title="Sửa địa chỉ"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteAddress(addr.id)}
                            className="p-1.5 text-slate-400 hover:text-red-500 rounded-lg transition"
                            title="Xóa địa chỉ"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* ADDRESS MODAL (THÊM / SỬA ĐỊA CHỈ) */}
      {showAddressModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 text-sm">
                {editingAddressId ? 'Chỉnh Sửa Địa Chỉ Nhận Hàng' : 'Thêm Địa Chỉ Nhận Hàng Mới'}
              </h3>
              <button
                type="button"
                onClick={() => setShowAddressModal(false)}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveAddress} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Họ tên người nhận *</label>
                  <input
                    type="text"
                    required
                    value={addressForm.recipientName}
                    onChange={(e) => setAddressForm({ ...addressForm, recipientName: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2D5A27]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Số điện thoại *</label>
                  <input
                    type="tel"
                    required
                    value={addressForm.phoneNumber}
                    onChange={(e) => setAddressForm({ ...addressForm, phoneNumber: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2D5A27]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Tỉnh / Thành phố</label>
                  <input
                    type="text"
                    required
                    value={addressForm.province}
                    onChange={(e) => setAddressForm({ ...addressForm, province: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2D5A27]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Quận / Huyện</label>
                  <input
                    type="text"
                    required
                    value={addressForm.district}
                    onChange={(e) => setAddressForm({ ...addressForm, district: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2D5A27]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Phường / Xã</label>
                  <input
                    type="text"
                    required
                    value={addressForm.ward}
                    onChange={(e) => setAddressForm({ ...addressForm, ward: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2D5A27]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Địa chỉ chi tiết (Số nhà, tên đường, tòa nhà) *</label>
                <input
                  type="text"
                  required
                  placeholder="vd: Số 25 Ngõ 102 Trần Phú"
                  value={addressForm.streetAddress}
                  onChange={(e) => setAddressForm({ ...addressForm, streetAddress: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2D5A27]"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="isDefaultCheck"
                  checked={addressForm.isDefault}
                  onChange={(e) => setAddressForm({ ...addressForm, isDefault: e.target.checked })}
                  className="w-4 h-4 text-[#2D5A27] rounded focus:ring-[#2D5A27]"
                />
                <label htmlFor="isDefaultCheck" className="text-xs font-semibold text-slate-700 cursor-pointer">
                  Đặt làm địa chỉ nhận hàng mặc định
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddressModal(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl font-bold hover:bg-slate-50 transition"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={addressSaving}
                  className="px-5 py-2 bg-[#2D5A27] hover:bg-[#23461f] text-white rounded-xl font-bold transition shadow"
                >
                  {addressSaving ? 'Đang lưu...' : 'Lưu Địa Chỉ'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
