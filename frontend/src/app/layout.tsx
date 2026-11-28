import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'Mộc Viên - Không Gian Xanh & Gợi Ý Cây Cảnh Cá Nhân Hóa AI',
    template: '%s | Mộc Viên',
  },
  description: 'Website bán cây cảnh nội thất, văn phòng và phong thủy. Tích hợp trí tuệ nhân tạo (AI Recommender) tư vấn cây trồng hoàn hảo theo điều kiện ánh sáng, không gian sống và mức độ chăm sóc của bạn.',
  keywords: [
    'Mộc Viên',
    'cây cảnh nội thất',
    'cây để bàn',
    'cây lọc không khí',
    'cây phong thủy',
    'gợi ý cây cảnh AI',
    'hệ thống gợi ý cá nhân hóa',
    'Phạm Văn Lực DATN',
  ],
  authors: [{ name: 'Phạm Văn Lực' }],
  icons: {
    icon: '/img/Logo.png',
    apple: '/img/Logo.png',
  },
  openGraph: {
    title: 'Mộc Viên - Cây Cảnh & Gợi Ý Cá Nhân Hóa AI',
    description: 'Hệ thống gợi ý cây cảnh thông minh dựa trên giải thuật Cosine Similarity và khảo sát đặc tính sinh học.',
    url: 'https://mocvien.vn',
    siteName: 'Mộc Viên Cây Cảnh',
    images: [
      {
        url: '/img/Logo.png',
        width: 800,
        height: 600,
        alt: 'Mộc Viên Logo',
      },
    ],
    locale: 'vi_VN',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi">
      <body className="min-h-screen flex flex-col bg-[#F9FBF8] text-slate-800 antialiased selection:bg-emerald-200 selection:text-emerald-900">
        {children}
      </body>
    </html>
  );
}
