'use client';

import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-400 py-12 text-sm mt-auto border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-3">
            <div className="text-xl font-bold text-white flex items-center space-x-2">
              <span className="text-[#4E9344]">🌱 Mộc Viên</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Website Bán Cây Cảnh Có Gợi Ý Cá Nhân Hóa Người Dùng - Đồ án Tốt nghiệp.
            </p>
            <div className="text-xs text-emerald-400 font-medium">
              Sinh viên: Phạm Văn Lực • MSSV: DATN 2026
            </div>
          </div>

          {/* <div>
            <h5 className="font-bold text-white text-xs uppercase tracking-wider mb-3">Kiến Trúc & Công Nghệ</h5>
            <ul className="space-y-1.5 text-xs text-slate-400">
              <li>Next.js 14 App Router + Tailwind</li>
              <li>Node.js / Express API TypeScript</li>
              <li>PostgreSQL 18 + Prisma ORM (ACID)</li>
              <li>Python Scikit-Learn Recommender (FastAPI)</li>
            </ul>
          </div> */}

          <div>
            <h5 className="font-bold text-white text-xs uppercase tracking-wider mb-3">Cẩm Nang & Mua Sắm</h5>
            <ul className="space-y-1.5 text-xs text-slate-400">
              <li><Link href="/products" className="hover:text-white transition">Cây cảnh & Bộ lọc sinh học</Link></li>
              <li><Link href="/#survey" className="hover:text-white transition">Làm trắc nghiệm AI gợi ý cây</Link></li>
              <li><Link href="/blog" className="hover:text-white transition">Cẩm nang chăm sóc cây cảnh</Link></li>
              <li><Link href="/account/orders" className="hover:text-white transition">Tra cứu đơn hàng & VietQR</Link></li>
            </ul>
          </div>

          <div>
            <h5 className="font-bold text-white text-xs uppercase tracking-wider mb-3">Thông Tin Liên Hệ</h5>
            <p className="text-xs text-slate-400 leading-relaxed">
              Trụ sở: Hà Nội, Việt Nam<br />
              Hotline: 0357979247<br />
              Email: phamlucvx1234@gmail.com<br />
              Tài khoản MBBank: 958858858888
            </p>
          </div>
        </div>

        <div className="pt-8 mt-8 border-t border-slate-800 text-center text-xs text-slate-500">
          &copy; 2026 Mộc Viên - Đồ án Tốt nghiệp Phạm Văn Lực. All rights reserved.
        </div>
      </div>
    </footer>
  );
}

