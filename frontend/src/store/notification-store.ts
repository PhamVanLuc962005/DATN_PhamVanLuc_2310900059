import { create } from 'zustand';
import apiClient from '@/lib/api-client';

export interface NotificationItem {
  id: string;
  userId: string;
  type: 'ORDER_STATUS' | 'REVIEW_REPLY' | 'PLANT_CARE' | 'PROMOTION' | 'AI_RECOMMENDATION' | 'SYSTEM';
  title: string;
  message: string;
  linkUrl?: string;
  isRead: boolean;
  metadata?: any;
  createdAt: string;
  updatedAt: string;
}

interface NotificationState {
  notifications: NotificationItem[];
  unreadCount: number;
  isLoading: boolean;
  fetchNotifications: () => Promise<void>;
  markAsRead: (id: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  deleteNotification: (id: string) => Promise<void>;
}

export const useNotificationStore = create<NotificationState>((set, get) => ({
  notifications: [],
  unreadCount: 0,
  isLoading: false,

  fetchNotifications: async () => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('mocvien_access_token') : null;
    if (!token) return;

    set({ isLoading: true });
    try {
      const res: any = await apiClient.get('/notifications');
      if (res.data) {
        set({
          notifications: res.data.notifications || [],
          unreadCount: res.data.unreadCount || 0,
          isLoading: false,
        });
      }
    } catch (err) {
      console.error('Lỗi khi tải danh sách thông báo:', err);
      set({ isLoading: false });
    }
  },

  markAsRead: async (id: string) => {
    const current = get().notifications;
    const target = current.find((n) => n.id === id);
    if (!target || target.isRead) return;

    // Optimistic UI update
    set({
      notifications: current.map((n) => (n.id === id ? { ...n, isRead: true } : n)),
      unreadCount: Math.max(0, get().unreadCount - 1),
    });

    try {
      await apiClient.put(`/notifications/${id}/read`);
    } catch (err) {
      console.error('Lỗi đánh dấu thông báo đã đọc:', err);
    }
  },

  markAllAsRead: async () => {
    const current = get().notifications;
    // Optimistic UI update
    set({
      notifications: current.map((n) => ({ ...n, isRead: true })),
      unreadCount: 0,
    });

    try {
      await apiClient.put('/notifications/read-all');
    } catch (err) {
      console.error('Lỗi đánh dấu tất cả đã đọc:', err);
    }
  },

  deleteNotification: async (id: string) => {
    const current = get().notifications;
    const target = current.find((n) => n.id === id);
    const wasUnread = target ? !target.isRead : false;

    // Optimistic UI update
    set({
      notifications: current.filter((n) => n.id !== id),
      unreadCount: wasUnread ? Math.max(0, get().unreadCount - 1) : get().unreadCount,
    });

    try {
      await apiClient.delete(`/notifications/${id}`);
    } catch (err) {
      console.error('Lỗi xóa thông báo:', err);
    }
  },
}));

