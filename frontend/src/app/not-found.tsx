import Link from 'next/link';
import { Leaf, ArrowLeft, Home, Search } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-16 bg-slate-50">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="relative inline-block">
          <div className="w-24 h-24 rounded-full bg-emerald-100 flex items-center justify-center text-[#2D5A27] mx-auto shadow-inner">
            <Leaf className="w-12 h-12" />
          </div>
          <span className="absolute -bottom-2 -right-2 px-3 py-1 bg-amber-400 text-slate-900 font-black text-xs rounded-full shadow">
            404
          </span>
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Không tìm thấy trang này!
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Chậu cây hoặc liên kết bạn đang tìm kiếm có thể đã được chuyển vị trí hoặc chưa từng tồn tại trong vườn Mộc Viên.
          </p>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-5 py-3 rounded-2xl bg-[#2D5A27] hover:bg-[#1E3F1A] text-white font-bold text-sm shadow-md transition"
          >
            <Home className="w-4 h-4" />
            <span>Về Trang Chủ Mộc Viên</span>
          </Link>
          <Link
            href="/products"
            className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-5 py-3 rounded-2xl bg-white hover:bg-slate-100 text-slate-700 font-bold text-sm border border-slate-200 shadow-sm transition"
          >
            <Search className="w-4 h-4" />
            <span>Khám Phá Vườn Cây</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

