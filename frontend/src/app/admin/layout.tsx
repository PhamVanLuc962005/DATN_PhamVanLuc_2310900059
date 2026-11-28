'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth-store';
import { 
  LayoutDashboard, 
  Package, 
  FolderTree, 
  ShoppingBag, 
  Users, 
  ArrowLeft, 
  LogOut, 
  ShieldCheck, 
  Menu, 
  X,
  Sparkles,
  Warehouse,
  Star,
  FileText,
  Image as ImageIcon,
  AlertTriangle,
  LogIn
} from 'lucide-react';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAuthenticated, fetchMe, login, logout } = useAuthStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isChecking, setIsChecking] = useState(true);
  const [isQuickLoggingIn, setIsQuickLoggingIn] = useState(false);

  useEffect(() => {
    fetchMe().finally(() => setIsChecking(false));
  }, []);

  const handleQuickAdminLogin = async () => {
    setIsQuickLoggingIn(true);
    try {
      await login('admin@mocvien.vn', 'Admin@123');
      window.location.reload();
    } catch (err: any) {
      router.push('/login');
    } finally {
      setIsQuickLoggingIn(false);
    }
  };

  const navItems: { name: string; href: string; icon: any; badge?: string }[] = [
    { name: 'Tổng quan', href: '/admin', icon: LayoutDashboard },
    { name: 'Quản lý Cây Cảnh', href: '/admin/products', icon: Package },
    { name: 'Quản lý Danh Mục', href: '/admin/categories', icon: FolderTree },
    { name: 'Quản lý Đơn Hàng', href: '/admin/orders', icon: ShoppingBag },
    { name: 'Quản lý Kho Cây', href: '/admin/inventory', icon: Warehouse },
    { name: 'Đánh Giá Khách Hàng', href: '/admin/reviews', icon: Star },
    { name: 'Cẩm Nang & Bài Viết', href: '/admin/posts', icon: FileText },
    { name: 'Banner Quảng Cáo', href: '/admin/banners', icon: ImageIcon },
    { name: 'Hiệu Quả Gợi Ý AI & CTR', href: '/admin/tracking', icon: Sparkles },
  ];

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* MOBILE SIDEBAR BACKDROP */}
      {sidebarOpen && (
        <div 
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-slate-900/50 lg:hidden backdrop-blur-sm"
        />
      )}

      {/* SIDEBAR */}
      <aside className={`
        fixed lg:sticky top-0 left-0 z-50 h-screen w-72 bg-white border-r border-slate-200 flex flex-col justify-between transition-transform duration-300
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        {/* SIDEBAR HEADER */}
        <div>
          <div className="h-20 px-6 border-b border-slate-100 flex items-center justify-between">
            <a href="/admin" className="flex items-center space-x-3">
              <div className="relative w-10 h-10">
                <Image src="/img/Logo.png" alt="Logo" fill className="object-contain" />
              </div>
              <div>
                <span className="text-lg font-bold text-[#2D5A27]">Mộc Viên Admin</span>
                <span className="block text-[10px] uppercase font-bold text-emerald-600 tracking-wider">Hệ Thống Quản Trị</span>
              </div>
            </a>
            <button 
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1.5 text-slate-400 hover:text-slate-600 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* NAV LINKS */}
          <nav className="p-4 space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  className={`
                    flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold transition
                    ${isActive 
                      ? 'bg-emerald-50 text-[#2D5A27] shadow-sm' 
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}
                  `}
                >
                  <div className="flex items-center space-x-3">
                    <Icon className={`w-5 h-5 ${isActive ? 'text-[#2D5A27]' : 'text-slate-400'}`} />
                    <span>{item.name}</span>
                  </div>
                  {item.badge && (
                    <span className="text-[10px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full font-normal">
                      {item.badge}
                    </span>
                  )}
                </a>
              );
            })}
          </nav>
        </div>

        {/* SIDEBAR FOOTER */}
        <div className="p-4 border-t border-slate-100 space-y-2">
          <a
            href="/"
            className="flex items-center space-x-3 px-4 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Về Website Khách Hàng</span>
          </a>

          <button
            onClick={handleLogout}
            className="w-full flex items-center space-x-3 px-4 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 transition"
          >
            <LogOut className="w-4 h-4" />
            <span>Đăng xuất</span>
          </button>
        </div>
      </aside>

      {/* MAIN WRAPPER */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* TOPBAR */}
        <header className="h-20 bg-white border-b border-slate-200 px-6 sm:px-8 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-lg"
            >
              <Menu className="w-6 h-6" />
            </button>
            <h1 className="text-xl font-bold text-slate-800">
              {pathname === '/admin' && 'Bảng Điều Khiển Tổng Quan'}
              {pathname === '/admin/products' && 'Quản Lý Cây Cảnh & Thuộc Tính Sinh Thái'}
              {pathname === '/admin/categories' && 'Quản Lý Danh Mục Cây Cảnh'}
              {pathname === '/admin/orders' && 'Quản Lý Vận Hành Đơn Hàng & VietQR'}
              {pathname === '/admin/inventory' && 'Quản Lý Nhập/Xuất & Cảnh Báo Tồn Kho'}
              {pathname === '/admin/reviews' && 'Quản Trị Đánh Giá & Nhận Xét Của Khách Hàng'}
              {pathname === '/admin/posts' && 'Quản Trị Cẩm Nang & Bài Viết Chăm Sóc Cây'}
              {pathname === '/admin/banners' && 'Quản Trị Banner & Chiến Dịch Tiếp Thị'}
              {pathname === '/admin/tracking' && 'Báo Cáo Hiệu Quả Gợi Ý AI & Đo Lường CTR'}
            </h1>
          </div>

          <div className="flex items-center space-x-4">
            {user?.role === 'ADMIN' ? (
              <div className="flex items-center space-x-2.5 bg-emerald-50 text-[#2D5A27] px-3.5 py-1.5 rounded-full border border-emerald-200 text-xs font-semibold">
                <ShieldCheck className="w-4 h-4" />
                <span>Quyền Quản Trị Viên</span>
              </div>
            ) : (
              <button
                onClick={handleQuickAdminLogin}
                disabled={isQuickLoggingIn}
                className="flex items-center space-x-1.5 bg-amber-100 hover:bg-amber-200 text-amber-900 px-3 py-1.5 rounded-full border border-amber-300 text-xs font-bold transition shadow-sm"
              >
                <LogIn className="w-3.5 h-3.5 text-amber-700" />
                <span>{isQuickLoggingIn ? 'Đang kích hoạt...' : 'Chưa đăng nhập (Nhấp để Login)'}</span>
              </button>
            )}

            <div className="flex items-center space-x-3">
              <div className="text-right hidden sm:block">
                <div className="text-xs font-bold text-slate-900">
                  {user?.fullName || (isChecking ? 'Đang kiểm tra...' : 'Khách Vãng Lai')}
                </div>
                <div className="text-[11px] text-slate-500">
                  {user?.email || (isChecking ? '...' : 'Chưa xác thực Admin')}
                </div>
              </div>
              <div className="relative w-9 h-9 rounded-full overflow-hidden bg-[#2D5A27] text-white flex items-center justify-center text-xs font-bold shadow-xs border border-emerald-200 flex-shrink-0">
                {user?.avatarUrl ? (
                  <img src={user.avatarUrl} alt={user?.fullName || 'Avatar'} className="w-full h-full object-cover" />
                ) : (
                  <span>{user?.fullName ? user.fullName.charAt(0).toUpperCase() : 'A'}</span>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* CẢNH BÁO KHI CHƯA ĐĂNG NHẬP ADMIN */}
        {!isChecking && (!user || user.role !== 'ADMIN') && (
          <div className="bg-amber-500 text-slate-950 px-6 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs font-semibold shadow-inner border-b border-amber-600 animate-pulse">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="w-4 h-4 text-slate-950 flex-shrink-0" />
              <span>
                <b>Chưa kích hoạt phiên làm việc Admin:</b> Trình duyệt của bạn chưa có Token Quản trị viên, các trang chi tiết (Đơn hàng, Kho cây, Đánh giá...) sẽ không tải được dữ liệu thực từ API máy chủ.
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={handleQuickAdminLogin}
                disabled={isQuickLoggingIn}
                className="px-3 py-1.5 bg-slate-950 hover:bg-slate-900 text-amber-300 font-extrabold rounded-lg shadow transition"
              >
                {isQuickLoggingIn ? 'Đang xử lý...' : '⚡ Đăng Nhập Nhanh Admin (admin@mocvien.vn)'}
              </button>
              <a
                href="/login"
                className="px-3 py-1.5 bg-white text-slate-900 border border-slate-300 rounded-lg hover:bg-slate-50 transition font-bold"
              >
                Mở Form Đăng Nhập
              </a>
            </div>
          </div>
        )}

        {/* CONTENT AREA */}
        <main className="p-6 sm:p-8 flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}

