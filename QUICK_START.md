# 🚀 HƯỚNG DẪN CHẠY TOÀN BỘ DỰ ÁN

## 📋 Yêu cầu hệ thống

- **Node.js** v16+ (Download từ https://nodejs.org/)
- **MySQL** 8.0+ (Download từ https://www.mysql.com/)
- **npm** (theo kèm với Node.js)
- **Git** (tùy chọn)

## ✅ Kiểm tra cài đặt

```bash
# Kiểm tra Node.js
node --version   # phải >= v16.0.0

# Kiểm tra npm
npm --version    # phải >= v8.0.0

# Kiểm tra MySQL
mysql --version  # phải >= 8.0
```

---

## 📊 BƯỚC 1: SETUP DATABASE MySQL

### 1.1 Kiểm tra MySQL đang chạy
```bash
# Mở Terminal/PowerShell mới
mysql -u root -p
# Nhập password MySQL của bạn
```

### 1.2 Chạy SQL script để tạo database
```bash
mysql -u root -p < "d:\BTVNNNPTUD\Barber Appointment Management System\03_DATABASE_SETUP.sql"
```

**HOẶC** sử dụng GUI tool (DBeaver, MySQL Workbench):
1. Mở MySQL Workbench
2. Kết nối đến MySQL server
3. File → Open SQL Script → chọn `03_DATABASE_SETUP.sql`
4. Bấm "Execute All"

### 1.3 Xác nhận database đã tạo
```bash
mysql -u root -p
# Gõ password
mysql> SHOW DATABASES;
# Kiểm tra xem "barber_management_db" đã xuất hiện
mysql> exit
```

---

## 🔧 BƯỚC 2: SETUP BACKEND (Node.js + Express)

### 2.1 Mở Terminal, đi vào folder Backend
```bash
cd "d:\BTVNNNPTUD\Barber Appointment Management System\Backend"
```

### 2.2 Cài đặt dependencies
```bash
npm install
```

**Khoảng thời gian:** 2-3 phút (tùy thuộc vào tốc độ mạng)

### 2.3 Kiểm tra file .env
```bash
# File .env đã được tạo sẵn, kiểm tra các giá trị:
# - DB_HOST=localhost
# - DB_NAME=barber_management_db
# - DB_USER=root
# - DB_PASSWORD=<your_password>
```

**Nếu password MySQL khác**, hãy cập nhật `.env`:
```env
DB_PASSWORD=your_actual_password
```

### 2.4 Chạy Backend server
```bash
npm run dev
```

**Kết quả mong đợi:**
```
✓ Kết nối database thành công
✓ Đã sync models với database
╔═══════════════════════════════════════════════╗
║   🚀 Server khởi động thành công!             ║
║   🌐 API: http://localhost:5000               ║
║   📊 Database: barber_management_db           ║
║   🔧 Environment: development                 ║
╚═══════════════════════════════════════════════╝
```

✅ **Backend đã sẵn sàng!**

---

## 💻 BƯỚC 3: SETUP FRONTEND (React + Vite)

### 3.1 Mở Terminal mới (giữ Terminal Backend đang chạy), đi vào folder Frontend
```bash
cd "d:\BTVNNNPTUD\Barber Appointment Management System\Frontend"
```

### 3.2 Cài đặt dependencies
```bash
npm install
```

**Khoảng thời gian:** 2-3 phút

### 3.3 Kiểm tra file .env
```bash
# File .env đã được cấu hình sẵn:
VITE_API_URL=http://localhost:5000/api/v1
VITE_ENV=development
```

### 3.4 Chạy Frontend server
```bash
npm run dev
```

**Kết quả mong đợi:**
```
  VITE v5.0.8  ready in 234 ms

  ➜  Local:   http://localhost:5173/
  ➜  press h to show help
```

✅ **Frontend đã sẵn sàng!**

---

## 🎯 BƯỚC 4: TEST HỆ THỐNG

### 4.1 Mở browser
- Frontend: `http://localhost:5173` ✅
- Backend API: `http://localhost:5000/api/v1/health` (phải trả về `{"status":"OK",...}`)

### 4.2 Test đăng ký & đăng nhập

1. **Trang chủ:** http://localhost:5173/
2. **Đăng ký tài khoản:**
   - Bấm "Đăng ký"
   - Điền form:
     - Họ tên: `Nguyễn Văn A`
     - Email: `test@example.com`
     - Mật khẩu: `password123`
     - Vai trò: `Khách hàng`
   - Bấm "Đăng ký"
   - Sẽ được chuyển đến trang login

3. **Đăng nhập:**
   - Email: `test@example.com`
   - Mật khẩu: `password123`
   - Bấm "Đăng nhập"
   - Sẽ vào Dashboard

✅ **Hệ thống hoạt động!**

---

## 🔧 TROUBLESHOOTING

### Lỗi: "Cannot find module 'sequelize'"
```bash
cd Backend
npm install
```

### Lỗi: "Cannot connect to database"
```bash
# Kiểm tra:
1. MySQL đang chạy không?
2. Password trong .env có đúng không?
3. Database "barber_management_db" có tồn tại không?
   mysql -u root -p
   mysql> SHOW DATABASES;
   mysql> exit
```

### Lỗi: "Cannot connect to http://localhost:5000"
```bash
# Kiểm tra Backend có chạy?
# Terminal Backend phải show:
# 🚀 Server khởi động thành công!
# 🌐 API: http://localhost:5000
```

### Lỗi: CORS
- Kiểm tra `.env` Backend:
  - `CORS_ORIGIN=http://localhost:5173,http://localhost:3000`

### Port 5000 hoặc 5173 đã sử dụng
```bash
# Backend: Đổi port trong .env
PORT=5001

# Frontend: Vite sẽ tự tìm port khác
```

---

## 📚 CẤU TRÚC FILE QUAN TRỌNG

```
Backend/
├── .env                 ← Cấu hình database, JWT
├── package.json         ← Dependencies
├── server.js           ← Entry point
├── src/
│   ├── app.js          ← Express app
│   ├── config/         ← Database config
│   ├── models/         ← Sequelize models
│   ├── controllers/    ← Business logic
│   ├── routes/         ← API routes
│   └── middlewares/    ← Auth, error handler

Frontend/
├── .env                 ← API URL config
├── package.json         ← Dependencies
├── src/
│   ├── main.jsx        ← Entry point
│   ├── App.jsx         ← Main app
│   ├── pages/          ← Page components
│   ├── redux/          ← State management
│   └── services/       ← API calls
```

---

## 🎯 NEXT STEPS (Tiếp theo)

✅ Backend và Frontend đã setup xong!

**Bước tiếp theo sugges:**
1. Xây dựng trang **Booking** (đặt lịch hẹn)
2. Xây dựng trang **Barbers** (danh sách thợ cắt)
3. Xây dựng trang **Services** (danh sách dịch vụ)
4. Tích hợp **Payment** (thanh toán)
5. Thêm **Reviews** (đánh giá)
6. Setup **Admin Dashboard**

---

## 📞 LIÊN HỆ HỖ TRỢ

Nếu gặp vấn đề:
1. Kiểm tra logs trong thư mục `Backend/logs/`
2. Xem Terminal Backend để debug
3. Kiểm tra Console browser (F12) trên Frontend

---

**Chúc mừng! 🎉 Bạn đã setup thành công hệ thống Barber Appointment Management System!**
