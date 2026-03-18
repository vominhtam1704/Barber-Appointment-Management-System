# Barber Appointment Management System - Frontend

## 📋 Cấu trúc dự án

```
Frontend/
├── src/
│   ├── components/      # Reusable React components
│   ├── pages/          # Page components (Home, Login, etc)
│   ├── redux/          # Redux store & slices
│   ├── services/       # API service (axios)
│   ├── styles/         # CSS/Tailwind styles
│   ├── utils/          # Utility functions
│   ├── hooks/          # Custom React hooks
│   ├── App.jsx         # Main app component
│   └── main.jsx        # Entry point
├── public/             # Static files
├── package.json        # Dependencies
├── vite.config.js      # Vite configuration
├── tailwind.config.js  # Tailwind CSS config
├── .env                # Environment variables
└── README.md          # This file
```

## 🚀 Bắt đầu nhanh

### 1. Cài đặt dependencies

\`\`\`bash
npm install
\`\`\`

### 2. Cấu hình environment

File `.env` đã được cấu hình sẵn:
```env
VITE_API_URL=http://localhost:5000/api/v1
VITE_ENV=development
VITE_APP_NAME=Barber Appointment System
```

### 3. Chạy development server

\`\`\`bash
npm run dev
\`\`\`

Frontend sẽ chạy tại: `http://localhost:5173`

### 4. Build cho production

\`\`\`bash
npm run build
\`\`\`

## 📚 Các trang (Pages)

- **Home** (`/`) - Trang chủ
- **Login** (`/login`) - Đăng nhập
- **Register** (`/register`) - Đăng ký tài khoản
- **Dashboard** (`/dashboard`) - Bảng điều khiển cá nhân

## 🎨 Tech Stack

- **React 18** - UI library
- **Redux & Redux Toolkit** - State management
- **React Router** - Routing
- **Axios** - HTTP client
- **Tailwind CSS** - Styling
- **Vite** - Build tool

## 📝 Các thành phần chính

### API Service (`src/services/api.js`)
- Tạo instance axios với URL cơ sở
- Interceptor cho JWT token
- Xử lý 401 (token hết hạn)

### Redux Store
- **authSlice** - Quản lý authentication
- **appointmentSlice** - Quản lý lịch hẹn
- **serviceSlice** - Quản lý dịch vụ
- **barberSlice** - Quản lý thợ cắt

### Pages
- **Home** - Trang chủ với thông tin chi tiết
- **Login** - Form đăng nhập
- **Register** - Form đăng ký
- **Dashboard** - Hiển thị lịch hẹn, stats

## 🔐 Authentication

1. Người dùng đăng nhập
2. Backend trả về JWT token
3. Token được lưu vào localStorage
4. Tất cả request sau sẽ include token trong Authorization header
5. Nếu token hết hạn → redirect đến login

## 📚 Cách sử dụng Redux

\`\`\`jsx
import { useDispatch, useSelector } from 'react-redux';
import { login } from '../redux/slices/authSlice';

export default function Login() {
  const dispatch = useDispatch();
  const { user, loading, error } = useSelector(state => state.auth);

  const handleLogin = async (credentials) => {
    await dispatch(login(credentials));
  };
}
\`\`\`

## 🌐 Environment Variables

- `VITE_API_URL` - URL API backend
- `VITE_ENV` - Environment (development/production)
- `VITE_APP_NAME` - Tên ứng dụng

## 📞 Support

For issues, check the console logs or contact the development team.
