import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { logout } from '../redux/slices/authSlice';
import { fetchAppointments } from '../redux/slices/appointmentSlice';

export default function Dashboard() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useSelector(state => state.auth);
  const { appointments, loading } = useSelector(state => state.appointments);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    
    dispatch(fetchAppointments({ customer_id: user?.user_id }));
  }, [isAuthenticated, dispatch, navigate, user?.user_id]);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <nav className="bg-white shadow-sm">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-blue-600">✂️ Dashboard</h1>
          <div className="flex items-center gap-4">
            <span className="text-gray-600">{user?.full_name}</span>
            <button onClick={handleLogout} className="btn btn-danger">
              Đăng xuất
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          {/* Stats */}
          <div className="card">
            <h3 className="text-gray-600 mb-2">Tổng lịch hẹn</h3>
            <p className="text-4xl font-bold text-blue-600">{appointments.length}</p>
          </div>
          <div className="card">
            <h3 className="text-gray-600 mb-2">Lịch hẹn sắp tới</h3>
            <p className="text-4xl font-bold text-green-600">
              {appointments.filter(a => a.status === 'confirmed').length}
            </p>
          </div>
          <div className="card">
            <h3 className="text-gray-600 mb-2">Đã hoàn thành</h3>
            <p className="text-4xl font-bold text-purple-600">
              {appointments.filter(a => a.status === 'completed').length}
            </p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mb-8">
          <button className="btn btn-primary" onClick={() => navigate('/booking')}>
            + Đặt lịch hẹn mới
          </button>
        </div>

        {/* Appointments List */}
        <div className="card">
          <h2 className="text-2xl font-bold mb-4">Lịch hẹn của bạn</h2>
          
          {loading ? (
            <div className="loader"></div>
          ) : appointments.length === 0 ? (
            <p className="text-gray-600 text-center py-8">Bạn chưa đặt lịch hẹn nào</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left">Ngày</th>
                    <th className="px-4 py-2 text-left">Giờ</th>
                    <th className="px-4 py-2 text-left">Thợ cắt</th>
                    <th className="px-4 py-2 text-left">Giá</th>
                    <th className="px-4 py-2 text-left">Trạng thái</th>
                  </tr>
                </thead>
                <tbody>
                  {appointments.map(appt => (
                    <tr key={appt.appointment_id} className="border-t hover:bg-gray-50">
                      <td className="px-4 py-2">
                        {new Date(appt.appointment_date).toLocaleDateString('vi-VN')}
                      </td>
                      <td className="px-4 py-2">{appt.appointment_time}</td>
                      <td className="px-4 py-2">{appt.barber?.userInfo?.full_name || 'N/A'}</td>
                      <td className="px-4 py-2">{appt.total_price.toLocaleString('vi-VN')}₫</td>
                      <td className="px-4 py-2">
                        <span className={`px-3 py-1 rounded-full text-sm font-semi bold ${
                          appt.status === 'completed' ? 'bg-green-100 text-green-800' :
                          appt.status === 'confirmed' ? 'bg-blue-100 text-blue-800' :
                          appt.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {appt.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
