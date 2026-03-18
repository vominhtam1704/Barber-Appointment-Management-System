import React from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';

export default function Home() {
  const { isAuthenticated, user } = useSelector(state => state.auth);

  return (
    <div className="min-h-screen bg-gradient-to-r from-blue-500 to-green-500">
      {/* Header */}
      <nav className="bg-white shadow-sm">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-blue-600">✂️ Barber System</h1>
          <div className="flex gap-4">
            {isAuthenticated ? (
              <>
                <span className="text-gray-600">Xin chào, {user?.full_name}</span>
                <Link to="/dashboard" className="btn btn-primary">Dashboard</Link>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-primary">Đăng nhập</Link>
                <Link to="/register" className="btn btn-secondary">Đăng ký</Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero */}
      <div className="container mx-auto px-4 py-20 text-white text-center">
        <h1 className="text-5xl font-bold mb-4">Hệ thống quản lý lịch hẹn cắt tóc</h1>
        <p className="text-xl mb-8 max-w-2xl mx-auto">
          Đặt lịch hẹn dễ dàng, thanh toán nhanh chóng, dịch vụ chuyên nghiệp
        </p>
        
        {!isAuthenticated ? (
          <div className="flex gap-4 justify-center">
            <Link to="/register" className="bg-white text-blue-600 px-8 py-3 rounded-lg font-bold hover:bg-gray-100">
              Bắt đầu
            </Link>
            <Link to="/login" className="border-2 border-white text-white px-8 py-3 rounded-lg font-bold hover:bg-white hover:text-blue-600">
              Đăng nhập
            </Link>
          </div>
        ) : (
          <Link to="/booking" className="bg-white text-blue-600 px-8 py-3 rounded-lg font-bold hover:bg-gray-100 inline-block">
            Đặt lịch hẹn ngay
          </Link>
        )}
      </div>

      {/* Features */}
      <div className="container mx-auto px-4 py-20">
        <div className="grid md:grid-cols-3 gap-8">
          <div className="card text-center">
            <div className="text-4xl mb-4">💇‍♂️</div>
            <h3 className="text-xl font-bold mb-2">Thợ cắt chuyên nghiệp</h3>
            <p className="text-gray-600">Đội ngũ thợ cắt tóc giàu kinh nghiệm</p>
          </div>
          <div className="card text-center">
            <div className="text-4xl mb-4">📅</div>
            <h3 className="text-xl font-bold mb-2">Đặt lịch dễ dàng</h3>
            <p className="text-gray-600">Chọn ngày giờ phù hợp chỉ trong vài bước</p>
          </div>
          <div className="card text-center">
            <div className="text-4xl mb-4">💳</div>
            <h3 className="text-xl font-bold mb-2">Thanh toán an toàn</h3>
            <p className="text-gray-600">Hỗ trợ nhiều phương thức thanh toán</p>
          </div>
        </div>
      </div>
    </div>
  );
}
