import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import './AdminPanel.css';

const promotionsSeed = [
  { code: 'FREESHAVE', description: 'Giảm 20% giá cạo cho lần đầu', status: 'active' },
  { code: 'VIP20', description: 'Khách VIP giảm 20K cho combo grooming', status: 'paused' },
  { code: 'SPRING24', description: 'Tặng thêm dầu dưỡng khi book tuần này', status: 'active' }
];

export default function AdminPanel() {
  const [users, setUsers] = useState([]);
  const [services, setServices] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [promotions, setPromotions] = useState(promotionsSeed);
  const [config, setConfig] = useState({ bookingWindowDays: 30, supportEmail: 'support@barbercraft.vn', enableNotifications: true });
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [usersRes, servicesRes, appointmentsRes] = await Promise.all([
          api.get('/users'),
          api.get('/services'),
          api.get('/appointments', { params: { limit: 50 } })
        ]);
        setUsers(usersRes.data.data.users);
        setServices(servicesRes.data.data.services);
        setAppointments(appointmentsRes.data.data.appointments);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  const analytics = useMemo(() => {
    const completed = appointments.filter(a => a.status === 'completed').length;
    const confirmed = appointments.filter(a => a.status === 'confirmed').length;
    const revenue = appointments.reduce((acc, appt) => acc + Number(appt.total_price || 0), 0);
    return {
      totalUsers: users.length,
      totalBarbers: services.filter(s => s.category === 'Cut').length,
      completed,
      confirmed,
      revenue
    };
  }, [appointments, services, users]);

  const togglePromotion = (code) => {
    setPromotions(prev => prev.map(p => (
      p.code === code ? { ...p, status: p.status === 'active' ? 'paused' : 'active' } : p
    )));
  };

  const handleConfigChange = (field, value) => {
    setConfig(prev => ({
      ...prev,
      [field]: value
    }));
    setMessage('Cấu hình đã được cập nhật trong phiên làm việc.');
  };

  return (
    <div className="page-shell">
      <header className="site-header">
        <div className="container header-inner">
          <div className="brand">
            <span className="pulse" />
            BarberCraft Admin
          </div>
          <div className="nav-actions">
            <Link to="/dashboard" className="btn btn-secondary">Dashboard</Link>
            <Link to="/booking" className="btn btn-secondary">Booking</Link>
          </div>
        </div>
      </header>

      <main className="container" style={{ padding: '50px 0' }}>
        <section className="feature-section">
          <div className="section-heading">
            <div>
              <p className="subtitle">Analytics nền tảng</p>
              <h2>Định hướng vận hành bằng dữ liệu</h2>
            </div>
            <Link to="/payment" className="btn btn-primary">Thanh toán</Link>
          </div>
          <div className="feature-grid">
            <article className="feature-card">
              <h3>Người dùng</h3>
              <strong>{analytics.totalUsers}</strong>
              <p>Tổng người dùng đang hoạt động trên hệ thống.</p>
            </article>
            <article className="feature-card">
              <h3>Barber</h3>
              <strong>{analytics.totalBarbers}</strong>
              <p>Số thợ có dịch vụ đang mở.</p>
            </article>
            <article className="feature-card">
              <h3>Doanh thu</h3>
              <strong>{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(analytics.revenue)}</strong>
              <p>Tổng doanh thu dựa trên các lịch hẹn.</p>
            </article>
            <article className="feature-card">
              <h3>Lịch đã xác nhận</h3>
              <strong>{analytics.confirmed}</strong>
              <p>Số lịch được xác nhận trong vòng khảo sát.</p>
            </article>
            <article className="feature-card">
              <h3>Lịch hoàn thành</h3>
              <strong>{analytics.completed}</strong>
              <p>Barber đã hoàn tất dịch vụ.</p>
            </article>
          </div>
        </section>

        <section className="workflow-section">
          <div className="section-heading">
            <div>
              <p className="subtitle">Quản lý người dùng / thợ / dịch vụ</p>
              <h2>Đảm bảo thứ tự vận hành đều có quyền</h2>
            </div>
          </div>
          <div className="admin-grid">
            <div className="table-card">
              <h3>Người dùng</h3>
              <table>
                <thead>
                  <tr>
                    <th>Email</th>
                    <th>Vai trò</th>
                    <th>Trạng thái</th>
                  </tr>
                </thead>
                <tbody>
                  {users.slice(0, 8).map(user => (
                    <tr key={user.user_id}>
                      <td>{user.email}</td>
                      <td>{user.role}</td>
                      <td>{user.is_active ? 'Hoạt động' : 'Tạm ngưng'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="table-card">
              <h3>Dịch vụ hiện có</h3>
              <ul className="service-list">
                {services.slice(0, 6).map(service => (
                  <li key={service.service_id}>
                    <strong>{service.service_name}</strong>
                    <span>{service.category || 'Không nhóm'}</span>
                    <span>{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(service.price)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="workflow-section">
          <div className="section-heading">
            <div>
              <p className="subtitle">Báo cáo doanh thu</p>
              <h2>Tổng hợp giúp định giá dịch vụ</h2>
            </div>
          </div>
          <div className="feature-grid">
            <article className="feature-card">
              <h3>Top tháng</h3>
              <p>Doanh thu cao nhất theo tháng.</p>
            </article>
            <article className="feature-card">
              <h3>Lịch book</h3>
              <p>{appointments.length} lịch trong hệ thống.</p>
            </article>
            <article className="feature-card">
              <h3>Khách VIP</h3>
              <p>{users.filter(u => u.role === 'customer').length} khách hàng đang hoạt động.</p>
            </article>
          </div>
        </section>

        <section className="workflow-section">
          <div className="section-heading">
            <div>
              <p className="subtitle">Quản lý khuyến mãi</p>
              <h2>Cập nhật ưu đãi theo chiến dịch</h2>
            </div>
          </div>
          <div className="feature-grid">
            {promotions.map(promo => (
              <article key={promo.code} className="feature-card">
                <h3>{promo.code}</h3>
                <p>{promo.description}</p>
                <button className="btn btn-secondary" onClick={() => togglePromotion(promo.code)}>
                  {promo.status === 'active' ? 'Tạm dừng' : 'Kích hoạt'}
                </button>
              </article>
            ))}
          </div>
        </section>

        <section className="workflow-section">
          <div className="section-heading">
            <div>
              <p className="subtitle">Cấu hình hệ thống</p>
              <h2>Thiết lập quy tắc vận hành chung</h2>
            </div>
          </div>
          <div className="feature-grid">
            <article className="feature-card">
              <h3>Booking window</h3>
              <input type="number" value={config.bookingWindowDays} onChange={(e) => handleConfigChange('bookingWindowDays', Number(e.target.value))} />
              <p className="helper-note">Chiều dài ngày có thể đặt trước.</p>
            </article>
            <article className="feature-card">
              <h3>Hỗ trợ khách</h3>
              <input type="email" value={config.supportEmail} onChange={(e) => handleConfigChange('supportEmail', e.target.value)} />
              <p className="helper-note">Email hiển thị trong newsletter.</p>
            </article>
            <article className="feature-card">
              <h3>Thông báo</h3>
              <label>
                <input type="checkbox" checked={config.enableNotifications} onChange={(e) => handleConfigChange('enableNotifications', e.target.checked)} />
                Gửi SMS/email tự động
              </label>
            </article>
          </div>
          {message && <p className="helper-note">{message}</p>}
        </section>
      </main>
    </div>
  );
}
