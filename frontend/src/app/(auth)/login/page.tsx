'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth-store';
import { Lock, Mail, ArrowRight, AlertCircle } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuthStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const user = await login(email, password);
      if (user.role === 'ADMIN') {
        router.push('/admin');
      } else {
        router.push('/');
      }
    } catch (err: any) {
      setError(err.message || 'Email hoặc mật khẩu không chính xác');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F9FBF8] px-4 py-12">
      <div className="max-w-md w-full space-y-8 bg-white p-8 sm:p-10 rounded-3xl shadow-xl border border-emerald-100">
        {/* LOGO & TITLE */}
        <div className="text-center">
          <Link href="/" className="inline-block relative w-16 h-16 mb-2">
            <Image 
              src="/img/Logo.png" 
              alt="Mộc Viên Logo" 
              fill 
              className="object-contain" 
            />
          </Link>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Đăng Nhập Mộc Viên
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Khám phá thế giới cây cảnh và gợi ý cá nhân hóa dành riêng cho bạn
          </p>
        </div>

        {/* ERROR MESSAGE */}
        {error && (
          <div className="flex items-center space-x-2 p-4 bg-red-50 text-red-700 text-sm rounded-xl border border-red-200">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* FORM */}
        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Địa chỉ Email
            </label>
            <div className="relative">
              <Mail className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="vd: admin@mocvien.vn hoặc email của bạn"
                className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#2D5A27] text-sm text-slate-900 placeholder-slate-400"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                Mật khẩu
              </label>
              <a href="#" className="text-xs text-emerald-700 hover:underline">Quên mật khẩu?</a>
            </div>
            <div className="relative">
              <Lock className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Nhập mật khẩu"
                className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#2D5A27] text-sm text-slate-900"
              />
            </div>
          </div>

          {/* DEMO ACCOUNTS HINT */}
          <div className="p-3 bg-emerald-50/70 rounded-xl text-xs text-emerald-800 space-y-1 border border-emerald-100">
            <div className="font-semibold text-emerald-900">💡 Tài khoản thử nghiệm (Mẫu Seed):</div>
            <div>• <b>Admin:</b> admin@mocvien.vn | Pass: <code>Admin@123</code></div>
            <div>• <b>Khách hàng:</b> luc.pham@mocvien.vn | Pass: <code>User@123</code></div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 px-4 rounded-xl bg-[#2D5A27] hover:bg-emerald-800 text-white font-bold text-sm shadow-md shadow-emerald-900/10 flex items-center justify-center space-x-2 transition disabled:opacity-50"
          >
            <span>{loading ? 'Đang xử lý...' : 'Đăng Nhập Ngay'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* FOOTER */}
        <div className="text-center text-sm text-slate-500 pt-2">
          Chưa có tài khoản?{' '}
          <Link href="/register" className="font-semibold text-[#2D5A27] hover:underline">
            Đăng ký tài khoản mới
          </Link>
        </div>
      </div>
    </div>
  );
}

