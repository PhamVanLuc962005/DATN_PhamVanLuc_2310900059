'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useWishlistStore } from '@/store/wishlist-store';
import { Heart, Trash2, ArrowRight, ShoppingCart, Sun, Droplet } from 'lucide-react';

export default function WishlistPage() {
  const { items, fetchWishlist, toggleWishlist, isLoading } = useWishlistStore();

  useEffect(() => {
    fetchWishlist();
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#F9FBF8]">
      <Header />

      {/* HERO BANNER */}
      <section className="bg-gradient-to-r from-red-800 via-rose-900 to-[#2D5A27] py-12 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-2">
          <div className="inline-flex items-center space-x-2 px-3 py-1 bg-white/10 text-rose-200 text-xs rounded-full font-semibold backdrop-blur-sm">
            <Heart className="w-3.5 h-3.5 fill-rose-300" />
            <span>Bộ Sưu Tập Cá Nhân</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Cây Cảnh Yêu Thích Của Bạn
          </h1>
          <p className="text-rose-100 text-sm max-w-xl">
            Lưu giữ những chậu cây bạn ấn tượng nhất để dễ dàng theo dõi giá và thêm vào giỏ hàng bất cứ lúc nào.
          </p>
        </div>
      </section>

      {/* MAIN CONTENT */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 w-full space-y-6">
        {items.length === 0 ? (
          <div className="bg-white rounded-3xl p-16 text-center border border-slate-200 shadow-sm max-w-lg mx-auto space-y-4 my-8">
            <div className="w-20 h-20 bg-rose-50 text-rose-500 rounded-full flex items-center justify-center mx-auto">
              <Heart className="w-10 h-10" />
            </div>
            <h3 className="text-xl font-bold text-slate-900">Danh Sách Yêu Thích Đang Trống</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Bạn chưa lưu chậu cây cảnh nào. Hãy duyệt qua danh mục cây cảnh và bấm vào biểu tượng trái tim để lưu lại nhé!
            </p>
            <Link
              href="/products"
              className="inline-flex items-center space-x-2 px-6 py-3 rounded-xl bg-[#2D5A27] hover:bg-emerald-800 text-white font-bold text-xs shadow-md transition"
            >
              <span>Khám Phá Cây Cảnh Ngay</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="text-xs font-semibold text-slate-500">
              Đang lưu <strong className="text-slate-800">{items.length}</strong> chậu cây cảnh
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {items.map((plant) => {
                const mainImage = plant.images?.[0]?.imageUrl || 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=600';
                return (
                  <div
                    key={plant.id}
                    className="bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-lg transition flex flex-col justify-between"
                  >
                    <div>
                      <div className="relative aspect-square overflow-hidden bg-slate-100">
                        <Link href={`/products/${plant.slug}`} className="block relative w-full h-full cursor-pointer">
                          <Image
                            src={mainImage}
                            alt={plant.name}
                            fill
                            className="object-cover hover:scale-105 transition duration-500"
                          />
                        </Link>
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            toggleWishlist(plant);
                          }}
                          className="absolute top-3 right-3 p-2 bg-white/95 text-red-500 hover:bg-red-50 rounded-full shadow transition z-10"
                          title="Xóa khỏi yêu thích"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <Link href={`/products/${plant.slug}`} className="block p-4 space-y-2 cursor-pointer group/link">
                        <div className="text-[10px] uppercase font-bold text-emerald-700">
                          {plant.category?.name}
                        </div>
                        <h3 className="font-bold text-slate-900 text-sm group-hover/link:text-[#2D5A27] group-hover:text-[#2D5A27] transition line-clamp-1">
                          {plant.name}
                        </h3>

                        <div className="text-sm font-extrabold text-[#2D5A27]">
                          {Number(plant.salePrice || plant.originalPrice).toLocaleString()} đ
                        </div>
                      </Link>
                    </div>

                    <div className="p-4 pt-0 border-t border-slate-100 mt-2">
                      <Link
                        href={`/products/${plant.slug}`}
                        className="w-full py-2.5 rounded-xl bg-emerald-50 text-[#2D5A27] hover:bg-[#2D5A27] hover:text-white font-bold text-xs flex items-center justify-center space-x-1.5 transition"
                      >
                        <ShoppingCart className="w-3.5 h-3.5" />
                        <span>Xem & Mua Ngay</span>
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

