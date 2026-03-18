# Barber Appointment Management System - Backend

## 📋 Cấu trúc dự án

```
Backend/
├── src/
│   ├── config/          # Cấu hình database
│   ├── controllers/     # Logic xử lý request
│   ├── middlewares/     # AuthMiddleware, ErrorHandler, etc
│   ├── models/          # Sequelize models
│   ├── routes/          # API routes
│   ├── validators/      # Input validation schemas
│   ├── utils/           # Utilities (logger, error handlers, etc)
│   └── app.js          # Express app setup
├── logs/               # Log files
├── package.json        # Dependencies
├── server.js          # Entry point
├── .env.example       # Environment variables template
└── README.md         # This file
```

## 🚀 Bắt đầu nhanh

### 1. Cài đặt dependencies

\`\`\`bash
npm install
\`\`\`

### 2. Cấu hình environment

\`\`\`bash
cp .env.example .env
\`\`\`

Chỉnh sửa `.env` với thông tin của bạn:
```env
DB_HOST=localhost
DB_NAME=barber_management_db
DB_USER=root
DB_PASSWORD=your_password

JWT_SECRET=your_secret_key
JWT_EXPIRE=1h
```

### 3. Chạy server

**Development mode:**
\`\`\`bash
npm run dev
\`\`\`

**Production mode:**
\`\`\`bash
npm start
\`\`\`

Server sẽ chạy tại: `http://localhost:5000`

## 📚 API Endpoints

### Authentication
- `POST /api/v1/auth/register` - Đăng ký tài khoản
- `POST /api/v1/auth/login` - Đăng nhập
- `POST /api/v1/auth/refresh-token` - Lấy token mới
- `POST /api/v1/auth/logout` - Đăng xuất

### Users
- `GET /api/v1/users` - Lấy danh sách users (admin)
- `GET /api/v1/users/:id` - Lấy chi tiết user
- `PUT /api/v1/users/:id` - Cập nhật user
- `DELETE /api/v1/users/:id` - Xóa user (admin)

### Services
- `GET /api/v1/services` - Lấy danh sách dịch vụ
- `GET /api/v1/services/:id` - Chi tiết dịch vụ
- `POST /api/v1/services` - Tạo dịch vụ (admin)
- `PUT /api/v1/services/:id` - Cập nhật dịch vụ (admin)
- `DELETE /api/v1/services/:id` - Xóa dịch vụ (admin)

### Appointments
- `GET /api/v1/appointments` - Lấy danh sách lịch hẹn
- `GET /api/v1/appointments/:id` - Chi tiết lịch hẹn
- `GET /api/v1/appointments/available-slots?barber_id=1&date=2024-02-15` - Lấy slot trống
- `POST /api/v1/appointments` - Tạo lịch hẹn
- `PATCH /api/v1/appointments/:id/status` - Cập nhật trạng thái
- `DELETE /api/v1/appointments/:id` - Hủy lịch hẹn

## 🔑 Thông tin xác thực

Request phải bao gồm header:
\`\`\`
Authorization: Bearer YOUR_JWT_TOKEN
\`\`\`

## 📝 File Log

Logs được lưu tại `logs/` directory:
- `combined.log` - Tất cả logs
- `error.log` - Chỉ error logs

## 🐛 Troubleshooting

**Lỗi: Cannot find module 'sequelize'**
\`\`\`bash
npm install
\`\`\`

**Lỗi: Cannot connect to database**
- Kiểm tra MySQL đang chạy
- Kiểm tra credentials trong `.env`
- Kiểm tra database `barber_management_db` đã được tạo

**Lỗi: CORS issues**
- Cập nhật `CORS_ORIGIN` trong `.env`

## 📞 Support

For issues, check logs in `logs/` folder or contact the development team.
