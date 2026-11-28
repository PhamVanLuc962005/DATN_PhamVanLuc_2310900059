# 🌿 Mộc Viên — Website Bán Cây Cảnh Cá Nhân Hóa

> **Đồ án tốt nghiệp** — Phạm Văn Lực  
> Website thương mại điện tử bán cây cảnh tích hợp **Hệ thống Gợi Ý AI thông minh** sử dụng Cosine Similarity Hybrid (Scikit-Learn).

---

## ✨ Tính năng nổi bật

- 🤖 **Gợi ý cá nhân hóa AI** — Hybrid Cosine Similarity: Khảo sát 60% + Hành vi 40% với Time Decay
- 🛒 **Mua sắm đầy đủ** — Giỏ hàng, Mã giảm giá, Thanh toán COD & VietQR
- 👤 **Phân quyền rõ ràng** — Khách hàng (mua sắm) và Admin (quản trị)
- 📊 **Admin Dashboard** — Thống kê doanh thu, quản lý đơn hàng, sản phẩm, kho
- ❤️ **Wishlist & Đánh giá** — Lưu yêu thích, review sau khi mua

---

## 🏗️ Kiến trúc hệ thống

```
┌─────────────────────────────────────────────────┐
│              Frontend (Next.js :3000)            │
│        TypeScript + TailwindCSS + Zustand        │
└──────────────────────┬──────────────────────────┘
                       │ REST API
┌──────────────────────▼──────────────────────────┐
│              Backend (Express.js :5000)          │
│           TypeScript + Prisma ORM                │
└──────┬───────────────────────────────┬──────────┘
       │ Prisma                        │ HTTP POST
┌──────▼──────┐              ┌─────────▼──────────┐
│ PostgreSQL  │              │  Python AI :8002   │
│    (DB)     │              │ FastAPI + Scikit-Learn│
└─────────────┘              └────────────────────┘
```

---

## 📁 Cấu trúc thư mục

```
DATN_PhamVanLuc/
├── frontend/                # Next.js 14 App Router
│   ├── src/app/             # Pages (App Router)
│   ├── src/components/      # UI Components
│   ├── src/store/           # Zustand stores
│   ├── src/lib/             # API client, tracker
│   └── .env.example         # Biến môi trường mẫu
│
├── backend/                 # Node.js Express API
│   ├── src/modules/         # Modular: cart, orders, survey...
│   ├── src/middlewares/     # Auth, error handling
│   ├── prisma/schema.prisma # Database schema
│   └── .env.example         # Biến môi trường mẫu
│
└── recommendation-service/  # Python AI Microservice
    ├── app.py               # FastAPI endpoints
    ├── recommender.py       # Thuật toán Cosine Similarity
    └── requirements.txt     # Thư viện Python
```

---

## 🚀 Cài đặt & Chạy

### Yêu cầu
- Node.js ≥ 18
- Python ≥ 3.11
- PostgreSQL ≥ 14

### 1. Clone dự án
```bash
git clone https://github.com/<your-username>/DATN_PhamVanLuc.git
cd DATN_PhamVanLuc
```

### 2. Cài đặt Backend
```bash
cd backend
npm install
cp .env.example .env
# Chỉnh sửa .env: DATABASE_URL, JWT_SECRET, ...
npx prisma migrate dev
npx prisma db seed   # Seed dữ liệu mẫu (nếu có)
npm run dev
# → http://localhost:5000
```

### 3. Cài đặt Frontend
```bash
cd frontend
npm install
cp .env.example .env.local
# Chỉnh sửa .env.local: NEXT_PUBLIC_API_URL
npm run dev
# → http://localhost:3000
```

### 4. Cài đặt Python AI Service
```bash
cd recommendation-service
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # Linux/Mac
pip install -r requirements.txt
cp .env.example .env
python app.py
# → http://127.0.0.1:8002
# → Swagger: http://127.0.0.1:8002/docs
```

---

## 🤖 Thuật toán Gợi ý AI

**Hybrid Content-Based Filtering + Cosine Similarity**

```
V_hybrid = α × V_survey + (1 - α) × V_behavior
         = 0.60 × V_survey + 0.40 × V_behavior
```

- **Vector 17 chiều**: Ánh sáng (4) + Nước (3) + Không gian (5) + Độ khó (3) + Nhị phân (2)
- **Time Decay**: `decay = (0.5)^(Δt / 7ngày)` — hành vi cũ ảnh hưởng ít hơn
- **Fallback**: Nếu Python offline → Node.js tự tính Rule-Based engine

---

## 🌐 Các trang chính

| URL | Mô tả |
|-----|-------|
| `/` | Trang chủ + Section gợi ý AI |
| `/products` | Danh sách & lọc sản phẩm |
| `/products/[slug]` | Chi tiết sản phẩm + Cây tương tự |
| `/survey` | Bài khảo sát gu cây (6 câu hỏi) |
| `/cart` | Giỏ hàng |
| `/checkout` | Thanh toán (COD / VietQR) |
| `/account/orders` | Lịch sử đơn hàng |
| `/admin` | Dashboard quản trị |

---

## 📦 Biến môi trường

### Backend (`backend/.env`)
```env
PORT=5000
DATABASE_URL=postgresql://postgres:password@localhost:5432/mocvien_db
JWT_ACCESS_SECRET=your_access_secret
JWT_REFRESH_SECRET=your_refresh_secret
CORS_ORIGIN=http://localhost:3000
RECOMMENDATION_SERVICE_URL=http://127.0.0.1:8002
```

### Frontend (`frontend/.env.local`)
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_SITE_NAME=Mộc Viên
```

### Python AI (`recommendation-service/.env`)
```env
HOST=127.0.0.1
PORT=8002
```

---

## 🛠️ Tech Stack

| Tầng | Công nghệ |
|------|-----------|
| Frontend | Next.js 14, TypeScript, TailwindCSS, Zustand |
| Backend | Node.js, Express.js, TypeScript, Prisma |
| Database | PostgreSQL |
| AI Service | Python 3.11, FastAPI, Scikit-Learn, NumPy |
| Auth | JWT (Access + Refresh Token) |
| Payment | VietQR, COD |

---

## 📄 License

MIT License — Phạm Văn Lực © 2026
