'use client';

import { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useAuthStore } from '@/store/auth-store';
import { useWishlistStore } from '@/store/wishlist-store';
import { useCartStore } from '@/store/cart-store';
import { useNotificationStore } from '@/store/notification-store';
import {
  Sparkles,
  Search,
  ShoppingCart,
  Heart,
  User as UserIcon,
  Shield,
  LogOut,
  Menu,
  X,
  Package,
  ChevronDown,
  Bell,
  MessageSquare,
  Gift,
  Droplets,
  CheckCheck
} from 'lucide-react';

export default function Header() {
  const { user, isAuthenticated, fetchMe, logout } = useAuthStore();
  const { items: wishlistItems, fetchWishlist } = useWishlistStore();
  const { totalQuantity, fetchCart } = useCartStore();
  const { notifications, unreadCount, fetchNotifications, markAsRead, markAllAsRead } = useNotificationStore();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const notifDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchMe();
    fetchWishlist();
    fetchCart();
    fetchNotifications();
  }, []);

  // Đóng dropdown khi click ra ngoài màn hình
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setUserDropdownOpen(false);
      }
      if (notifDropdownRef.current && !notifDropdownRef.current.contains(event.target as Node)) {
        setNotifDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const getNotifIcon = (type: string) => {
    switch (type) {
      case 'ORDER_STATUS':
        return <div className="p-1.5 rounded-lg bg-blue-100 text-blue-700"><Package className="w-4 h-4" /></div>;
      case 'REVIEW_REPLY':
        return <div className="p-1.5 rounded-lg bg-purple-100 text-purple-700"><MessageSquare className="w-4 h-4" /></div>;
      case 'PLANT_CARE':
        return <div className="p-1.5 rounded-lg bg-emerald-100 text-emerald-700"><Droplets className="w-4 h-4" /></div>;
      case 'PROMOTION':
        return <div className="p-1.5 rounded-lg bg-amber-100 text-amber-700"><Gift className="w-4 h-4" /></div>;
      case 'AI_RECOMMENDATION':
        return <div className="p-1.5 rounded-lg bg-teal-100 text-teal-700"><Sparkles className="w-4 h-4" /></div>;
      default:
        return <div className="p-1.5 rounded-lg bg-slate-100 text-slate-700"><Bell className="w-4 h-4" /></div>;
    }
  };

  const formatTimeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Vừa xong';
    if (mins < 60) return `${mins} phút trước`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours} giờ trước`;
    const days = Math.floor(hours / 24);
    if (days < 30) return `${days} ngày trước`;
    return new Date(dateStr).toLocaleDateString('vi-VN');
  };

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-emerald-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* LOGO */}
        <Link href="/" className="flex items-center space-x-3">
          <div className="relative w-12 h-12">
            <Image
              src="/img/Logo.png"
              alt="Logo Mộc Viên"
              fill
              className="object-contain"
              priority
            />
          </div>
          <div>
            <span className="text-2xl font-bold tracking-tight text-[#2D5A27]">Mộc Viên</span>
            <span className="block text-[11px] font-medium tracking-wide uppercase text-emerald-700">Cây Cảnh & Gợi Ý AI</span>
          </div>
        </Link>

        {/* NAVIGATION LINKS */}
        <nav className="hidden md:flex items-center space-x-8 text-sm font-medium text-slate-700">
          <Link href="/" className="transition hover:text-[#2D5A27]">Trang chủ</Link>
          <Link href="/products" className="text-[#2D5A27] font-semibold transition hover:text-emerald-700">Cây cảnh & Bộ lọc</Link>
          <Link href="/survey" className="flex items-center space-x-1.5 px-3 py-1 bg-emerald-50 text-[#2D5A27] rounded-full border border-emerald-200 hover:bg-emerald-100 transition">
            <Sparkles className="w-4 h-4 text-emerald-600 animate-pulse" />
            <span>Gợi ý cá nhân hóa</span>
          </Link>
          <Link href="/blog" className="transition hover:text-[#2D5A27]">Cẩm nang chăm sóc</Link>
        </nav>

        {/* ACTIONS */}
        <div className="flex items-center space-x-3">
          <Link
            href="/products"
            className="p-2 text-slate-600 hover:text-[#2D5A27] hover:bg-emerald-50 rounded-full transition"
            title="Tìm kiếm cây cảnh"
          >
            <Search className="w-5 h-5" />
          </Link>

          {/* WISHLIST BUTTON */}
          <Link
            href="/wishlist"
            className="p-2 text-slate-600 hover:text-red-500 hover:bg-red-50 rounded-full transition relative"
            title="Cây cảnh yêu thích"
          >
            <Heart className="w-5 h-5" />
            {wishlistItems.length > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                {wishlistItems.length}
              </span>
            )}
          </Link>

          {/* CART BUTTON */}
          <Link
            href="/cart"
            className="p-2 text-slate-600 hover:text-[#2D5A27] hover:bg-emerald-50 rounded-full transition relative"
            title="Xem giỏ hàng"
          >
            <ShoppingCart className="w-5 h-5" />
            {totalQuantity > 0 && (
              <span className="absolute -top-1 -right-1 bg-emerald-600 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                {totalQuantity}
              </span>
            )}
          </Link>

          {/* NOTIFICATION BELL */}
          {isAuthenticated && (
            <div className="relative" ref={notifDropdownRef}>
              <button
                type="button"
                onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
                className="p-2 text-slate-600 hover:text-[#2D5A27] hover:bg-emerald-50 rounded-full transition relative cursor-pointer"
                title="Thông báo của bạn"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {/* NOTIFICATION POPOVER */}
              {notifDropdownOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-xl border border-slate-100 z-50 overflow-hidden animate-in fade-in slide-in-from-top-2">
                  <div className="p-3.5 px-4 bg-emerald-50/70 border-b border-slate-100 flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Bell className="w-4 h-4 text-[#2D5A27]" />
                      <span className="font-bold text-slate-900 text-xs">Thông Báo Của Bạn</span>
                      {unreadCount > 0 && (
                        <span className="bg-emerald-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                          {unreadCount} mới
                        </span>
                      )}
                    </div>
                    {unreadCount > 0 && (
                      <button
                        onClick={() => markAllAsRead()}
                        className="text-[11px] text-emerald-700 hover:underline font-semibold flex items-center gap-1 cursor-pointer"
                      >
                        <CheckCheck className="w-3.5 h-3.5" />
                        <span>Đã đọc tất cả</span>
                      </button>
                    )}
                  </div>

                  <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                    {notifications.length === 0 ? (
                      <div className="py-10 text-center text-slate-400 text-xs">
                        <Bell className="w-8 h-8 mx-auto text-slate-300 mb-2 opacity-50" />
                        <span>Bạn chưa có thông báo nào</span>
                      </div>
                    ) : (
                      notifications.slice(0, 6).map((notif) => (
                        <Link
                          key={notif.id}
                          href={notif.linkUrl || '/account/notifications'}
                          onClick={() => {
                            markAsRead(notif.id);
                            setNotifDropdownOpen(false);
                          }}
                          className={`p-3.5 px-4 hover:bg-slate-50 transition flex items-start gap-3 cursor-pointer block ${
                            !notif.isRead ? 'bg-emerald-50/40' : ''
                          }`}
                        >
                          <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5 shadow-2xs">
                            {getNotifIcon(notif.type)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-1">
                              <p className={`text-xs font-bold truncate ${!notif.isRead ? 'text-[#2D5A27]' : 'text-slate-800'}`}>
                                {notif.title}
                              </p>
                              {!notif.isRead && (
                                <span className="w-2 h-2 rounded-full bg-emerald-600 flex-shrink-0" />
                              )}
                            </div>
                            <p className="text-[11px] text-slate-500 line-clamp-2 mt-0.5 leading-relaxed">
                              {notif.message}
                            </p>
                            <span className="text-[10px] text-slate-400 mt-1 block">
                              {formatTimeAgo(notif.createdAt)}
                            </span>
                          </div>
                        </Link>
                      ))
                    )}
                  </div>

                  <div className="p-2.5 bg-slate-50 text-center border-t border-slate-100">
                    <Link
                      href="/account/notifications"
                      onClick={() => setNotifDropdownOpen(false)}
                      className="text-xs font-bold text-[#2D5A27] hover:underline"
                    >
                      Xem tất cả thông báo &rarr;
                    </Link>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* AUTH STATUS & USER DROPDOWN */}
          {isAuthenticated && user ? (
            <div className="flex items-center space-x-2">
              {/* LỐI TẮT NHANH TRANG ADMIN NẾU LÀ ADMIN */}
              {user.role === 'ADMIN' && (
                <Link
                  href="/admin"
                  className="hidden sm:flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-emerald-100 text-[#2D5A27] text-xs font-bold hover:bg-emerald-200 transition"
                  title="Trung tâm Quản trị Admin"
                >
                  <Shield className="w-3.5 h-3.5" />
                  <span>Trang Admin</span>
                </Link>
              )}

              {/* DROPDOWN MENU TÀI KHOẢN NGƯỜI DÙNG */}
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-slate-100/90 hover:bg-emerald-50 text-slate-800 hover:text-[#2D5A27] text-xs font-semibold border border-transparent hover:border-emerald-200 transition shadow-xs cursor-pointer"
                  title="Menu tài khoản người dùng"
                >
                  <div className="relative w-6 h-6 rounded-full overflow-hidden bg-[#2D5A27] text-white flex items-center justify-center text-xs font-bold shadow-xs flex-shrink-0">
                    {user.avatarUrl ? (
                      <img src={user.avatarUrl} alt={user.fullName} className="w-full h-full object-cover" />
                    ) : (
                      <span>{user.fullName ? user.fullName.charAt(0).toUpperCase() : 'U'}</span>
                    )}
                  </div>
                  <span className="max-w-[110px] truncate">{user.fullName}</span>
                  <ChevronDown className={`w-3.5 h-3.5 text-slate-500 transition-transform duration-200 ${userDropdownOpen ? 'rotate-180 text-[#2D5A27]' : ''}`} />
                </button>

                {/* DROPDOWN POPOVER */}
                {userDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-slate-100 z-50 py-2 transition-all duration-200 animate-in fade-in slide-in-from-top-2">
                    {/* 1. USER HEADER INFO */}
                    <div className="px-4 py-3 border-b border-slate-100 bg-gradient-to-r from-emerald-50/60 to-transparent">
                      <div className="flex items-center space-x-2.5">
                        <div className="relative w-10 h-10 rounded-full overflow-hidden bg-[#2D5A27] text-white flex items-center justify-center font-black text-sm shadow-sm border border-emerald-200/50 flex-shrink-0">
                          {user.avatarUrl ? (
                            <img src={user.avatarUrl} alt={user.fullName} className="w-full h-full object-cover" />
                          ) : (
                            <span>{user.fullName ? user.fullName.charAt(0).toUpperCase() : 'U'}</span>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold text-slate-900 truncate">{user.fullName}</p>
                          <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
                        </div>
                      </div>
                      <div className="mt-2.5">
                        <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${user.role === 'ADMIN'
                            ? 'bg-amber-100 text-amber-900 border border-amber-200'
                            : 'bg-emerald-100 text-[#2D5A27]'
                          }`}>
                          {user.role === 'ADMIN' ? 'Quản trị viên' : 'Khách hàng Mộc Viên'}
                        </span>
                      </div>
                    </div>

                    {/* 2. MENU OPTIONS */}
                    <div className="py-1 text-xs">
                      {/* Quản lý tài khoản */}
                      <Link
                        href="/account/profile"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center space-x-2.5 px-4 py-2.5 text-slate-700 hover:text-[#2D5A27] hover:bg-emerald-50/70 transition"
                      >
                        <UserIcon className="w-4 h-4 text-slate-400" />
                        <span>Hồ sơ tài khoản</span>
                      </Link>

                      {/* Đề xuất 1: Hồ sơ Gu Cây & Gợi ý AI */}
                      <Link
                        href="/account/plant-profile"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center space-x-2.5 px-4 py-2.5 text-slate-700 hover:text-[#2D5A27] hover:bg-emerald-50/70 transition"
                      >
                        <Sparkles className="w-4 h-4 text-emerald-600 animate-pulse" />
                        <span className="flex-1">Hồ sơ Gu Cây & Lịch sử AI</span>
                        <span className="text-[9px] font-bold px-1.5 py-0.5 bg-emerald-100 text-[#2D5A27] rounded-md">AI</span>
                      </Link>

                      {/* Quản lý đơn hàng */}
                      <Link
                        href="/account/orders"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center space-x-2.5 px-4 py-2.5 text-slate-700 hover:text-[#2D5A27] hover:bg-emerald-50/70 transition"
                      >
                        <Package className="w-4 h-4 text-slate-400" />
                        <span>Quản lý đơn hàng</span>
                      </Link>

                      {/* Thông báo của tôi */}
                      <Link
                        href="/account/notifications"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center space-x-2.5 px-4 py-2.5 text-slate-700 hover:text-[#2D5A27] hover:bg-emerald-50/70 transition"
                      >
                        <Bell className="w-4 h-4 text-slate-400" />
                        <span className="flex-1">Thông báo của tôi</span>
                        {unreadCount > 0 && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 bg-rose-500 text-white rounded-full">
                            {unreadCount}
                          </span>
                        )}
                      </Link>

                      {/* Giỏ hàng của tôi */}
                      <Link
                        href="/cart"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center space-x-2.5 px-4 py-2.5 text-slate-700 hover:text-[#2D5A27] hover:bg-emerald-50/70 transition"
                      >
                        <ShoppingCart className="w-4 h-4 text-slate-400" />
                        <span className="flex-1">Giỏ hàng của tôi</span>
                        {totalQuantity > 0 && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 bg-emerald-600 text-white rounded-full">
                            {totalQuantity}
                          </span>
                        )}
                      </Link>

                      {/* Cây cảnh yêu thích */}
                      <Link
                        href="/wishlist"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center space-x-2.5 px-4 py-2.5 text-slate-700 hover:text-red-500 hover:bg-red-50/50 transition"
                      >
                        <Heart className="w-4 h-4 text-rose-400" />
                        <span className="flex-1">Cây cảnh yêu thích</span>
                        {wishlistItems.length > 0 && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 bg-rose-500 text-white rounded-full">
                            {wishlistItems.length}
                          </span>
                        )}
                      </Link>

                      {/* Đề xuất 2: Trang Quản Trị Hệ Thống (Chỉ hiện khi là ADMIN) */}
                      {user.role === 'ADMIN' && (
                        <>
                          <div className="my-1 border-t border-slate-100" />
                          <Link
                            href="/admin"
                            onClick={() => setUserDropdownOpen(false)}
                            className="flex items-center space-x-2.5 px-4 py-2.5 text-[#2D5A27] font-bold hover:bg-emerald-50 transition"
                          >
                            <Shield className="w-4 h-4 text-emerald-600" />
                            <span>Trung tâm Quản trị Admin</span>
                          </Link>
                        </>
                      )}
                    </div>

                    {/* 3. NÚT ĐĂNG XUẤT */}
                    <div className="pt-1 mt-1 border-t border-slate-100">
                      <button
                        onClick={() => {
                          setUserDropdownOpen(false);
                          logout();
                        }}
                        className="w-full flex items-center space-x-2.5 px-4 py-2.5 text-rose-600 hover:bg-rose-50 text-xs font-semibold transition text-left cursor-pointer"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Đăng xuất tài khoản</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <Link
              href="/login"
              className="hidden sm:flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-[#2D5A27] text-white text-sm font-medium hover:bg-emerald-800 transition shadow-sm"
            >
              <UserIcon className="w-4 h-4" />
              <span>Đăng nhập</span>
            </Link>
          )}

          {/* MOBILE MENU TOGGLE */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-lg"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* MOBILE MENU DROPDOWN */}
      {mobileMenuOpen && (
        <div className="md:hidden px-4 pt-2 pb-6 bg-white border-b border-emerald-100 space-y-3">
          <Link
            href="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 text-sm font-semibold text-slate-800 hover:text-[#2D5A27]"
          >
            Trang chủ
          </Link>
          <Link
            href="/products"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 text-sm font-semibold text-slate-800 hover:text-[#2D5A27]"
          >
            Cây cảnh & Bộ lọc
          </Link>
          <Link
            href="/survey"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 text-sm font-semibold text-[#2D5A27]"
          >
            Gợi ý cá nhân hóa AI
          </Link>
          <Link
            href="/blog"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 text-sm font-semibold text-slate-800 hover:text-[#2D5A27]"
          >
            Cẩm nang chăm sóc
          </Link>
          <Link
            href="/wishlist"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 text-sm font-semibold text-slate-800"
          >
            Danh sách yêu thích ({wishlistItems.length})
          </Link>

          {isAuthenticated && user ? (
            <div className="pt-3 border-t border-slate-100 space-y-1">
              <div className="flex items-center space-x-2.5 px-3 py-2 bg-emerald-50/70 rounded-xl mb-2">
                <div className="relative w-8 h-8 rounded-full overflow-hidden bg-[#2D5A27] text-white flex items-center justify-center text-xs font-bold shadow-xs flex-shrink-0">
                  {user.avatarUrl ? (
                    <img src={user.avatarUrl} alt={user.fullName} className="w-full h-full object-cover" />
                  ) : (
                    <span>{user.fullName ? user.fullName.charAt(0).toUpperCase() : 'U'}</span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-slate-900 truncate">{user.fullName}</p>
                  <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
                </div>
              </div>
              <Link
                href="/account/profile"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 text-sm text-slate-700 hover:text-[#2D5A27]"
              >
                Hồ sơ tài khoản
              </Link>
              <Link
                href="/account/plant-profile"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 text-sm text-[#2D5A27] font-semibold"
              >
                Hồ sơ Gu Cây & Lịch sử AI
              </Link>
              <Link
                href="/account/orders"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 text-sm text-slate-700 hover:text-[#2D5A27]"
              >
                Quản lý đơn hàng
              </Link>
              <Link
                href="/account/notifications"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between px-3 py-2 text-sm text-slate-700 hover:text-[#2D5A27]"
              >
                <span>Thông báo của tôi</span>
                {unreadCount > 0 && (
                  <span className="text-[10px] font-bold px-1.5 py-0.5 bg-rose-500 text-white rounded-full">
                    {unreadCount}
                  </span>
                )}
              </Link>
              <Link
                href="/cart"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 text-sm text-slate-700 hover:text-[#2D5A27]"
              >
                Giỏ hàng của tôi ({totalQuantity})
              </Link>
              {user.role === 'ADMIN' && (
                <Link
                  href="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 text-sm font-bold text-[#2D5A27]"
                >
                  Trung tâm Quản trị Admin
                </Link>
              )}
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  logout();
                }}
                className="w-full text-left px-3 py-2 text-sm font-semibold text-rose-600 hover:bg-rose-50 rounded-lg transition"
              >
                Đăng xuất
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="block w-full text-center py-2.5 rounded-xl bg-[#2D5A27] text-white font-bold text-sm shadow mt-2"
            >
              Đăng nhập tài khoản
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
