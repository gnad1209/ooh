# NestJS OOH Billboard Landing Page & Data Collection System

Ứng dụng Landing Page Server-Side Rendered (SSR) xây dựng trên nền **NestJS**, tích hợp **MongoDB (Mongoose)**, hệ thống tự động render ảnh **OOH Street Billboard tỷ lệ 9:16** dùng cho Instagram & Facebook Story, và bảng quản trị Admin tổng hợp thông tin người dùng.

---

## 🚀 Cấu Trúc Tính Năng

1. **Thu Thập Thông Tin Khách Hàng**:
   - Form nhận Email và Lời nhắn (Message) từ người truy cập.
   - Validation định dạng Email & giới hạn độ dài tin nhắn (tối đa 200 ký tự).

2. **Render Ảnh Preview OOH Billboard 9:16**:
   - Tự động tạo ảnh biển quảng cáo LED ngoài trời ban đêm rực rỡ (độ phân giải Story 1080x1920).
   - Chữ lời nhắn phát sáng hiệu ứng Neon, tự động xuống dòng và căn chỉnh bố cục.
   - Hiển thị trực tiếp ngay khi người dùng nhập (Live Real-time Preview) và xuất ảnh hoàn chỉnh khi Submit.

3. **Chia Sẻ Trực Tiếp Lên Story**:
   - **Instagram Story & Facebook Story**: Tích hợp **Web Share API** (cho di động) gửi ảnh 9:16 trực tiếp sang app Instagram/Facebook.
   - Nút Tải ảnh 9:16 sắc nét và Sao chép liên kết chia sẻ độc quyền.

4. **Lưu Trữ Dữ Liệu MongoDB & Trang Quản Trị Admin**:
   - Tự động lưu mọi lượt tham gia vào MongoDB Database (Mongoose Schema).
   - Tích hợp Bộ nhớ tạm In-Memory Fallback giúp ứng dụng chạy bình thường kể cả khi chưa bật MongoDB Service.
   - Trang `/admin` thống kê lượt đăng ký, số lượt chia sẻ Story và xuất file **CSV/Excel**.

---

## 🛠️ Hướng Dẫn Khởi Chạy

### 1. Cài Đặt Thư Viện
```bash
npm install
```

### 2. Cấu Hình Biến Môi Trường (.env)
Tạo hoặc chỉnh sửa file `.env` tại thư mục gốc:
```env
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/ooh_landingpage
ADMIN_KEY=admin123
APP_URL=http://localhost:3000
```

### 3. Chạy Ứng Dụng
- **Chế độ phát triển (Development / Auto-reload)**:
  ```bash
  npm run start:dev
  ```
- **Chế độ thông thường**:
  ```bash
  npm run start
  ```

---

## 📌 Các Đường Dẫn Chính

- **Trang Landing Page**: `http://localhost:3000`
- **Trang Admin Quản Trị**: `http://localhost:3000/admin?key=admin123`
- **API Xuất CSV**: `http://localhost:3000/api/admin/export?key=admin123`
