# 🌿 Green Trace — MVP Website

Nền tảng thương mại điện tử nông sản OCOP với công nghệ truy xuất nguồn gốc theo lô.

## Cấu trúc dự án

```
green-trace/
├── backend/          ← Node.js + Express + SQLite
│   ├── server.js     ← Entry point
│   ├── config/db.js  ← Database schema
│   ├── routes/       ← API routes
│   ├── controllers/  ← Business logic
│   ├── middleware/   ← Auth middleware
│   ├── utils/        ← Hash utilities
│   └── data/seed.js  ← Dữ liệu mẫu
│
└── frontend/         ← HTML + CSS + Vanilla JS
    ├── index.html             ← Trang chủ
    ├── products.html          ← Danh sách sản phẩm
    ├── product-detail.html    ← Chi tiết sản phẩm
    ├── traceability.html      ← Truy xuất nguồn gốc (QR landing)
    ├── cart.html              ← Giỏ hàng
    ├── checkout.html          ← Thanh toán
    ├── order-confirmation.html← Xác nhận đơn hàng
    ├── support.html           ← Hỗ trợ & đổi trả
    └── admin/                 ← Quản trị
        ├── index.html         ← Dashboard
        ├── products.html      ← Quản lý sản phẩm
        ├── batches.html       ← Quản lý lô hàng
        ├── orders.html        ← Quản lý đơn hàng
        └── support.html       ← Yêu cầu hỗ trợ
```

## Cài đặt và chạy

### Bước 1: Cài dependencies backend

```bash
cd backend
npm install
```

### Bước 2: Khởi tạo dữ liệu mẫu

```bash
npm run seed
```

### Bước 3: Khởi động server

```bash
npm start
# hoặc dev mode:
npm run dev
```

Server chạy tại: http://localhost:3000

### Bước 4: Mở frontend

Mở file `frontend/index.html` trong trình duyệt  
**hoặc** dùng Live Server extension trong VS Code (khuyến khích).

---

## Tài khoản admin

- URL: http://localhost:3000/admin  
- Username: `admin`  
- Password: `greentrace2024`

---

## Demo QR truy xuất

| Lô hàng | URL |
|---------|-----|
| ✅ Đã xác minh | http://localhost:3000/traceability.html?batch=LOT-2024-MO-001 |
| ⚠️ Đã thu hồi | http://localhost:3000/traceability.html?batch=LOT-2024-MO-002 |

---

## API Endpoints

| Method | Endpoint | Mô tả |
|--------|----------|-------|
| GET | /api/products | Danh sách sản phẩm |
| GET | /api/products/featured | Sản phẩm nổi bật |
| GET | /api/products/:slug | Chi tiết sản phẩm |
| GET | /api/batches/:batchCode | Thông tin lô hàng (public) |
| POST | /api/orders | Tạo đơn hàng |
| GET | /api/orders/:code | Tra cứu đơn hàng |
| POST | /api/support | Gửi yêu cầu hỗ trợ |
| POST | /api/admin/login | Đăng nhập admin |

---

## Stack kỹ thuật

**Backend:** Node.js, Express, SQLite (better-sqlite3), bcryptjs  
**Frontend:** HTML5, CSS3 (custom properties), Vanilla JavaScript  
**Fonts:** Be Vietnam Pro (Google Fonts)  
**QR Code:** qrserver.com API  

---

⚠️ **Lưu ý:** Đây là dữ liệu mẫu Prototype MVP — không dùng cho mục đích thương mại thực tế.
