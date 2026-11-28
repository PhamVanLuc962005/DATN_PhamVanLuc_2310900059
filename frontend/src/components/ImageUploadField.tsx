'use client';

import React, { useRef, useState } from 'react';
import { Upload, Trash2, Image as ImageIcon, Link as LinkIcon, Check } from 'lucide-react';

interface ImageUploadFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  aspectRatio?: 'square' | 'video' | 'banner' | 'auto';
  maxDimension?: number;
  placeholder?: string;
  hint?: string;
  required?: boolean;
}

export default function ImageUploadField({
  label,
  value,
  onChange,
  aspectRatio = 'auto',
  maxDimension = 1200,
  hint,
  required = false,
}: ImageUploadFieldProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Vui lòng chọn tệp hình ảnh hợp lệ (PNG, JPG, JPEG, WEBP)');
      return;
    }

    setIsProcessing(true);
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new window.Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > maxDimension) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          }
        } else {
          if (height > maxDimension) {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
          onChange(dataUrl);
        } else {
          onChange(event.target?.result as string);
        }
        setIsProcessing(false);
      };
      img.onerror = () => {
        setIsProcessing(false);
        alert('Không thể đọc dữ liệu hình ảnh, vui lòng thử lại tệp khác.');
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
    // Reset input value so same file can be re-selected if needed
    e.target.value = '';
  };

  const getAspectClass = () => {
    switch (aspectRatio) {
      case 'square':
        return 'aspect-square max-h-48';
      case 'banner':
        return 'aspect-[21/9] max-h-48';
      case 'video':
        return 'aspect-video max-h-48';
      default:
        return 'max-h-56';
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
        <button
          type="button"
          onClick={() => setShowUrlInput(!showUrlInput)}
          className="text-[11px] text-[#2D5A27] hover:underline flex items-center gap-1 font-semibold"
        >
          <LinkIcon className="w-3 h-3" />
          <span>{showUrlInput ? 'Thu gọn link URL' : 'Hoặc dán link URL'}</span>
        </button>
      </div>

      {/* Hidden native file input */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*"
        className="hidden"
      />

      {/* URL INPUT TOGGLE */}
      {showUrlInput && (
        <div className="flex items-center gap-2 p-2 rounded-xl bg-slate-50 border border-slate-200">
          <input
            type="url"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Dán link ảnh https://..."
            className="flex-1 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#2D5A27]"
          />
          {value && (
            <button
              type="button"
              onClick={() => setShowUrlInput(false)}
              className="p-1.5 text-emerald-700 bg-emerald-100 hover:bg-emerald-200 rounded-lg transition"
              title="Áp dụng"
            >
              <Check className="w-4 h-4" />
            </button>
          )}
        </div>
      )}

      {/* PREVIEW HOẶC DROPZONE BẤM TẢI ẢNH */}
      {value ? (
        <div className="relative rounded-2xl border border-slate-200 bg-slate-50 p-2 overflow-hidden group">
          <div className={`relative w-full overflow-hidden rounded-xl bg-slate-100 flex items-center justify-center ${getAspectClass()}`}>
            <img
              src={value}
              alt="Hình ảnh tải lên"
              className="w-full h-full object-cover rounded-xl"
            />
            {isProcessing && (
              <div className="absolute inset-0 bg-black/50 text-white flex items-center justify-center text-xs font-semibold backdrop-blur-xs">
                Đang xử lý ảnh...
              </div>
            )}
          </div>

          {/* ACTION BUTTONS OVERLAY */}
          <div className="flex items-center justify-between gap-2 mt-2 pt-1 border-t border-slate-100 px-1">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-emerald-50 hover:text-[#2D5A27] hover:border-emerald-200 text-xs font-semibold text-slate-700 transition shadow-xs cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5 text-emerald-600" />
              <span>Đổi ảnh từ máy</span>
            </button>

            <button
              type="button"
              onClick={() => onChange('')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 text-xs font-semibold text-slate-600 transition shadow-xs cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5 text-rose-500" />
              <span>Xóa ảnh</span>
            </button>
          </div>
        </div>
      ) : (
        <div
          onClick={() => fileInputRef.current?.click()}
          className="border-2 border-dashed border-slate-300 hover:border-[#2D5A27] bg-slate-50 hover:bg-emerald-50/40 rounded-2xl p-6 transition flex flex-col items-center justify-center text-center cursor-pointer group space-y-2"
        >
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-[#2D5A27] flex items-center justify-center group-hover:scale-110 transition shadow-xs">
            <Upload className="w-6 h-6 text-[#2D5A27]" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-800 group-hover:text-[#2D5A27] transition">
              Bấm để chọn tải ảnh từ máy tính / thiết bị
            </p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Hỗ trợ JPG, PNG, WEBP (Tự động nén tối ưu sắc nét)
            </p>
          </div>
        </div>
      )}

      {hint && <p className="text-[11px] text-slate-400">{hint}</p>}
    </div>
  );
}

