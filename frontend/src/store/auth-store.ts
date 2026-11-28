import { create } from 'zustand';
import { User } from '../types';
import apiClient from '../lib/api-client';

interface AuthState {
  user: User | null;
  accessToken: string | null;
  /** Alias cho accessToken - tương thích với các trang Admin cũ */
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
  login: (email: string, password: string) => Promise<User>;
  register: (data: { email: string; password: string; fullName: string; phoneNumber?: string }) => Promise<void>;
  logout: () => void;
  fetchMe: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  accessToken: typeof window !== 'undefined' ? localStorage.getItem('mocvien_access_token') : null,
  token: typeof window !== 'undefined' ? localStorage.getItem('mocvien_access_token') : null,
  isLoading: true,
  isAuthenticated: false,

  setUser: (user) => set({ user, isAuthenticated: !!user }),
  setToken: (token) => {
    if (token) {
      localStorage.setItem('mocvien_access_token', token);
    } else {
      localStorage.removeItem('mocvien_access_token');
    }
    set({ accessToken: token });
  },

  login: async (email, password) => {
    set({ isLoading: true });
    try {
      const res: any = await apiClient.post('/auth/login', { email, password });
      const { user, accessToken, refreshToken } = res.data;
      
      localStorage.setItem('mocvien_access_token', accessToken);
      localStorage.setItem('mocvien_refresh_token', refreshToken);
      
      set({ user, accessToken, token: accessToken, isAuthenticated: true, isLoading: false });
      return user;
    } catch (error: any) {
      set({ isLoading: false });
      throw error;
    }
  },

  register: async (data) => {
    set({ isLoading: true });
    try {
      const res: any = await apiClient.post('/auth/register', data);
      const { user, accessToken, refreshToken } = res.data;

      localStorage.setItem('mocvien_access_token', accessToken);
      localStorage.setItem('mocvien_refresh_token', refreshToken);

      set({ user, accessToken, token: accessToken, isAuthenticated: true, isLoading: false });
    } catch (error: any) {
      set({ isLoading: false });
      throw error;
    }
  },

  logout: () => {
    localStorage.removeItem('mocvien_access_token');
    localStorage.removeItem('mocvien_refresh_token');
    set({ user: null, accessToken: null, token: null, isAuthenticated: false, isLoading: false });
  },

  fetchMe: async () => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('mocvien_access_token') : null;
    if (!token) {
      set({ user: null, isAuthenticated: false, isLoading: false });
      return;
    }

    try {
      const res: any = await apiClient.get('/auth/me');
      set({ user: res.data, isAuthenticated: true, isLoading: false });
    } catch (error) {
      localStorage.removeItem('mocvien_access_token');
      set({ user: null, accessToken: null, isAuthenticated: false, isLoading: false });
    }
  },
}));

