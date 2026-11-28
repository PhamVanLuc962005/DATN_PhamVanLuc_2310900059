'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useNotificationStore } from '@/store/notification-store';
import { useAuthStore } from '@/store/auth-store';
import {
  Bell,
  Package,
  MessageSquare,
  Droplets,
  Gift,
  Sparkles,
  Info,
  CheckCheck,
  Trash2,
  ExternalLink,
  Clock,
  ArrowLeft,
  ChevronRight,
  Filter
} from 'lucide-react';

export default function NotificationsPage() {
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();
  const {
    notifications,
    isLoading,
    unreadCount,
    fetchNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification
  } = useNotificationStore();

  const [activeTab, setActiveTab] = useState<string>('ALL');

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const tabs = [
    { id: 'ALL', label: 'Tất cả', count: notifications.length },
    { id: 'ORDER_STATUS', label: 'Đơn hàng', icon: Package, count: notifications.filter(n => n.type === 'ORDER_STATUS').length },
    { id: 'REVIEW_REPLY', label: 'Phản hồi bình luận', icon: MessageSquare, count: notifications.filter(n => n.type === 'REVIEW_REPLY').length },
    { id: 'PLANT_CARE', label: 'Chăm sóc cây cảnh', icon: Droplets, count: notifications.filter(n => n.type === 'PLANT_CARE').length },
    { id: 'PROMOTION', label: 'Ưu đãi & Voucher', icon: Gift, count: notifications.filter(n => n.type === 'PROMOTION').length },
    { id: 'AI_RECOMMENDATION', label: 'Gợi ý AI & Khác', icon: Sparkles, count: notifications.filter(n => n.type === 'AI_RECOMMENDATION' || n.type === 'SYSTEM').length },
  ];

  const filteredNotifications = notifications.filter(n => {
    if (activeTab === 'ALL') return true;
    if (activeTab === 'AI_RECOMMENDATION') return n.type === 'AI_RECOMMENDATION' || n.type === 'SYSTEM';
    return n.type === activeTab;
  });

  const getNotifIcon = (type: string) => {
    switch (type) {
      case 'ORDER_STATUS':
        return <Package className="w-5 h-5 text-blue-600" />;
      case 'REVIEW_REPLY':
        return <MessageSquare className="w-5 h-5 text-emerald-600" />;
      case 'PLANT_CARE':
        return <Droplets className="w-5 h-5 text-teal-600" />;
      case 'PROMOTION':
        return <Gift className="w-5 h-5 text-rose-500" />;
      case 'AI_RECOMMENDATION':
        return <Sparkles className="w-5 h-5 text-amber-500" />;
      default:
        return <Info className="w-5 h-5 text-slate-500" />;
    }
  };

  const getNotifBg = (type: string) => {
    switch (type) {
      case 'ORDER_STATUS':
        return 'bg-blue-50 border-blue-100 text-blue-700';
      case 'REVIEW_REPLY':
        return 'bg-emerald-50 border-emerald-100 text-[#2D5A27]';
      case 'PLANT_CARE':
        return 'bg-teal-50 border-teal-100 text-teal-700';
      case 'PROMOTION':
        return 'bg-rose-50 border-rose-100 text-rose-600';
      case 'AI_RECOMMENDATION':
        return 'bg-amber-50 border-amber-100 text-amber-700';
      default:
        return 'bg-slate-50 border-slate-100 text-slate-700';
    }
  };

  const formatTimestamp = (dateString: string) => {
    const d = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffMinutes = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMinutes / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMinutes < 1) return 'Vừa xong';
    if (diffMinutes < 60) return `${diffMinutes} phút trước`;
    if (diffHours < 24) return `${diffHours} giờ trước`;
    if (diffDays < 7) return `${diffDays} ngày trước`;
    return d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  const handleNotificationClick = async (notif: any) => {
    if (!notif.isRead) {
      await markAsRead(notif.id);
    }
    if (notif.linkUrl) {
      router.push(notif.linkUrl);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F9FBF8]">
      <Header />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 w-full space-y-6">
        {/* HEADER BAR */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs">
          <div className="space-y-1">
            <div className="flex items-center space-x-2 text-xs text-slate-400 mb-1">
              <Link href="/account/profile" className="hover:text-[#2D5A27] transition flex items-center space-x-1">
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Tài khoản</span>
              </Link>
              <span>/</span>
              <span className="text-slate-600 font-semibold">Thông báo</span>
            </div>
            <div className="flex items-center space-x-3">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Thông Báo Của Tôi
              </h1>
              {unreadCount > 0 && (
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-500 text-white shadow-xs">
                  {unreadCount} chưa đọc
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-slate-500">
              Cập nhật trạng thái đơn hàng, giải đáp bình luận từ chuyên gia, lịch nhắc chăm sóc cây và ưu đãi đặc quyền.
            </p>
          </div>

          {unreadCount > 0 && (
            <button
              onClick={() => markAllAsRead()}
              className="self-start sm:self-center px-4 py-2.5 rounded-xl bg-emerald-50 text-[#2D5A27] hover:bg-emerald-100 font-bold text-xs flex items-center space-x-1.5 transition border border-emerald-200/60 shadow-xs cursor-pointer flex-shrink-0"
            >
              <CheckCheck className="w-4 h-4" />
              <span>Đánh dấu tất cả đã đọc</span>
            </button>
          )}
        </div>

        {/* FILTER TABS */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex-shrink-0 flex items-center space-x-2 cursor-pointer ${
                  isActive
                    ? 'bg-[#2D5A27] text-white shadow-sm'
                    : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200/80 hover:border-slate-300'
                }`}
              >
                {Icon && <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-emerald-200' : 'text-slate-400'}`} />}
                <span>{tab.label}</span>
                {tab.count > 0 && (
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full font-extrabold ${
                      isActive ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* NOTIFICATIONS LIST */}
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
          {isLoading ? (
            <div className="py-20 text-center space-y-3">
              <div className="w-8 h-8 border-3 border-[#2D5A27] border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-xs text-slate-400 font-medium">Đang tải thông báo...</p>
            </div>
          ) : filteredNotifications.length === 0 ? (
            <div className="py-20 px-4 text-center max-w-sm mx-auto space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-50 text-[#2D5A27] flex items-center justify-center mx-auto text-2xl font-bold">
                <Bell className="w-8 h-8 text-emerald-600/70" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-slate-800">Không có thông báo nào</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  {activeTab === 'ALL'
                    ? 'Bạn hiện chưa nhận được thông báo mới nào từ Mộc Viên.'
                    : 'Chưa có thông báo nào trong mục này.'}
                </p>
              </div>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredNotifications.map((notif) => (
                <div
                  key={notif.id}
                  onClick={() => handleNotificationClick(notif)}
                  className={`p-5 sm:p-6 transition flex items-start gap-4 cursor-pointer relative group ${
                    notif.isRead
                      ? 'bg-white hover:bg-slate-50/70'
                      : 'bg-emerald-50/25 hover:bg-emerald-50/40'
                  }`}
                >
                  {/* UNREAD INDICATOR DOT */}
                  {!notif.isRead && (
                    <span className="absolute top-6 left-2 w-2 h-2 rounded-full bg-emerald-500 ring-4 ring-emerald-100" />
                  )}

                  {/* ICON */}
                  <div className={`w-11 h-11 rounded-2xl flex items-center justify-center flex-shrink-0 border shadow-xs ${getNotifBg(notif.type)}`}>
                    {getNotifIcon(notif.type)}
                  </div>

                  {/* CONTENT */}
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className={`text-sm font-bold ${notif.isRead ? 'text-slate-800' : 'text-slate-900 font-extrabold'}`}>
                        {notif.title}
                      </h4>
                      <span className="text-[11px] text-slate-400 flex items-center gap-1 flex-shrink-0">
                        <Clock className="w-3 h-3 text-slate-300" />
                        <span>{formatTimestamp(notif.createdAt)}</span>
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed font-normal">
                      {notif.message}
                    </p>

                    {/* ACTION LINK / META */}
                    <div className="pt-2 flex items-center justify-between">
                      {notif.linkUrl ? (
                        <span className="inline-flex items-center space-x-1 text-xs font-bold text-[#2D5A27] group-hover:underline">
                          <span>Xem chi tiết</span>
                          <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition" />
                        </span>
                      ) : <span />}

                      {/* DELETE BUTTON */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteNotification(notif.id);
                        }}
                        className="opacity-0 group-hover:opacity-100 p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                        title="Xóa thông báo"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
