import { create } from 'zustand';
import { Product } from '@/types';
import apiClient from '@/lib/api-client';

interface WishlistState {
  items: Product[];
  isLoading: boolean;
  fetchWishlist: () => Promise<void>;
  toggleWishlist: (product: Product) => Promise<boolean>;
  isWishlisted: (productId: string) => boolean;
}

export const useWishlistStore = create<WishlistState>((set, get) => ({
  items: [],
  isLoading: false,

  fetchWishlist: async () => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('mocvien_access_token') : null;
    if (!token) return;

    set({ isLoading: true });
    try {
      const res: any = await apiClient.get('/wishlist');
      set({ items: res.data || [], isLoading: false });
    } catch (err) {
      console.error('Lỗi tải wishlist:', err);
      set({ isLoading: false });
    }
  },

  toggleWishlist: async (product: Product) => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('mocvien_access_token') : null;
    const currentItems = get().items;
    const exists = currentItems.some((item) => item.id === product.id);

    // Cập nhật Optimistic UI trước để phản hồi tức thì
    if (exists) {
      set({ items: currentItems.filter((item) => item.id !== product.id) });
    } else {
      set({ items: [product, ...currentItems] });
    }

    if (token) {
      try {
        await apiClient.post(`/wishlist/toggle/${product.id}`);
      } catch (err) {
        // Rollback nếu có lỗi mạng
        set({ items: currentItems });
        console.error('Lỗi toggle wishlist API:', err);
        return exists;
      }
    }

    return !exists;
  },

  isWishlisted: (productId: string) => {
    return get().items.some((item) => item.id === productId);
  },
}));

