import { create } from 'zustand';
import apiClient from '@/lib/api-client';

export interface CartItemFormatted {
  id: string;
  productId: string;
  productName: string;
  slug: string;
  sku: string;
  imageUrl: string;
  originalPrice: number;
  salePrice: number | null;
  currentPrice: number;
  quantity: number;
  stockQuantity: number;
  isActive: boolean;
  isOutOfStock: boolean;
  itemTotal: number;
}

interface CartState {
  items: CartItemFormatted[];
  subtotal: number;
  totalQuantity: number;
  isLoading: boolean;
  fetchCart: () => Promise<void>;
  addToCart: (productId: string, quantity?: number) => Promise<void>;
  updateQuantity: (itemId: string, quantity: number) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  clearCart: () => Promise<void>;
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  subtotal: 0,
  totalQuantity: 0,
  isLoading: false,

  fetchCart: async () => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('mocvien_access_token') : null;
    if (!token) {
      set({ items: [], subtotal: 0, totalQuantity: 0 });
      return;
    }

    set({ isLoading: true });
    try {
      const res: any = await apiClient.get('/cart');
      const data = res.data;
      set({
        items: data.items || [],
        subtotal: data.subtotal || 0,
        totalQuantity: data.totalQuantity || 0,
        isLoading: false,
      });
    } catch (err) {
      console.error('Lỗi nạp giỏ hàng:', err);
      set({ isLoading: false });
    }
  },

  addToCart: async (productId: string, quantity = 1) => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('mocvien_access_token') : null;
    if (!token) {
      alert('Vui lòng đăng nhập để thêm cây cảnh vào giỏ hàng');
      if (typeof window !== 'undefined') window.location.href = '/login';
      return;
    }

    set({ isLoading: true });
    try {
      const res: any = await apiClient.post('/cart/add', { productId, quantity });
      const data = res.data;
      set({
        items: data.items || [],
        subtotal: data.subtotal || 0,
        totalQuantity: data.totalQuantity || 0,
        isLoading: false,
      });
      alert('Đã thêm cây cảnh vào giỏ hàng thành công! 🪴');
    } catch (err: any) {
      set({ isLoading: false });
      alert(err.message || 'Lỗi khi thêm vào giỏ hàng');
      throw err;
    }
  },

  updateQuantity: async (itemId: string, quantity: number) => {
    try {
      const res: any = await apiClient.put(`/cart/item/${itemId}`, { quantity });
      const data = res.data;
      set({
        items: data.items || [],
        subtotal: data.subtotal || 0,
        totalQuantity: data.totalQuantity || 0,
      });
    } catch (err: any) {
      alert(err.message || 'Lỗi cập nhật số lượng');
    }
  },

  removeItem: async (itemId: string) => {
    try {
      const res: any = await apiClient.delete(`/cart/item/${itemId}`);
      const data = res.data;
      set({
        items: data.items || [],
        subtotal: data.subtotal || 0,
        totalQuantity: data.totalQuantity || 0,
      });
    } catch (err: any) {
      alert(err.message || 'Lỗi xóa sản phẩm khỏi giỏ');
    }
  },

  clearCart: async () => {
    try {
      await apiClient.delete('/cart/clear');
      set({ items: [], subtotal: 0, totalQuantity: 0 });
    } catch (err: any) {
      console.error('Lỗi làm sạch giỏ hàng:', err);
    }
  },
}));

