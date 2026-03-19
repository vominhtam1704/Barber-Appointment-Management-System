import React from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';

const highlights = [
  { title: 'Mức độ tin cậy', value: '98%', detail: 'Khách hàng tái sử dụng sau 3 tháng' },
  { title: 'Đặt lịch mỗi tháng', value: '2.1K+', detail: 'Quản lý thợ và slot tự động' },
  { title: 'Hoạt động chủ lực', value: '24/7', detail: 'Hỗ trợ kỹ thuật & thông báo tức thì' },
];

const pillars = [
  {
    title: 'Giao diện thương hiệu',
    detail: 'Typography tinh tế, hình ảnh sắc nét, nhắm đến studio cao cấp.'
  },
  {
    title: 'Dữ liệu giao tiếp',
    detail: 'Bảng điều khiển cho phép xem slot, net revenue, và hành trình khách hàng.'
  },
  {
    title: 'Tối ưu booking',
    detail: 'Tốc độ phản hồi, nhắc hẹn tự động và quy trình thanh toán rõ ràng.'
  }
];

export default function Home() {
  const { isAuthenticated, user } = useSelector(state => state.auth);

  return (
    <div className="page-shell">
      <header className="site-header">
        <div className="container header-inner">
          <div className="brand">
            <span className="pulse" />
            BarberCraft
          </div>
          <div className="nav-actions">
            {isAuthenticated ? (
              <>
                <span>{user?.full_name}</span>
                <Link to="/dashboard" className="btn btn-secondary">
                  Dashboard
                </Link>
                <Link to="/booking" className="btn btn-secondary">
                  Đặt lịch
                </Link>
                <Link to="/payment" className="btn btn-secondary">
                  Thanh toán
                </Link>
                {user?.role === 'admin' && (
                  <Link to="/admin" className="btn btn-primary">Admin</Link>
                )}
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-secondary">Đăng nhập</Link>
                <Link to="/register" className="btn btn-primary">Đăng ký</Link>
                <Link to="/booking" className="btn btn-secondary">Đặt lịch</Link>
                <Link to="/payment" className="btn btn-secondary">Thanh toán</Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="container hero-grid">
            <div className="hero-content">
              <p className="subtitle">BARBER SYSTEM</p>
              <h1>Đặt lịch, vận hành và chăm sóc khách hàng bằng bộ giao diện một chạm.</h1>
              <p>
                BarberCraft kết nối đội ngũ thợ, dịch vụ cao cấp và khách hàng trong một trải nghiệm thống nhất.
                Trang chủ, dashboard và booking đồng bộ giúp brand giữ sự chuyên nghiệp trong từng tương tác.
              </p>
            <div className="hero-actions">
              <Link to={isAuthenticated ? '/dashboard' : '/register'} className="btn btn-primary">
                {isAuthenticated ? 'Mở dashboard' : 'Bắt đầu ngay'}
              </Link>
              <Link to="/booking" className="btn btn-secondary">
                Kiểm tra lịch trống
              </Link>
            </div>
            <div className="hero-pills">
              <Link to="/booking" className="hero-pill">Lịch trống tức thì</Link>
              <Link to="/payment" className="hero-pill">Thanh toán MoMo</Link>
              <Link to="/dashboard" className="hero-pill">Báo cáo chuyên sâu</Link>
            </div>
          </div>
            <div className="hero-visual">
              <div className="floating-card">
                <p className="subtitle">Live Schedule</p>
                <h3>Thứ 6 · 18:30</h3>
                <p>Thợ Nhật · Combo Classic Fade</p>
              </div>
              <div className="floating-card">
                <p className="subtitle">Rapid Confirm</p>
                <h3>2s</h3>
                <p>Xác nhận slot và gửi nhắc hẹn tự động</p>
              </div>
            </div>
          </div>
        </section>

        <section className="feature-section container">
          <div className="section-heading">
            <div>
              <p className="subtitle">Nền tảng vận hành</p>
              <h2>Đặt trọng tâm vào sự tinh gọn, dữ liệu và mục tiêu thương hiệu.</h2>
            </div>
          </div>
          <div className="feature-grid">
            {pillars.map(pillar => (
              <article key={pillar.title} className="feature-card">
                <h3>{pillar.title}</h3>
                <p>{pillar.detail}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="section-heading container">
          <div>
            <p className="subtitle">Hoàn thiện từng bước</p>
            <h2>Chuỗi booking, xác thực và báo cáo được quản lý liên tục.</h2>
          </div>
        </section>

        <section className="workflow-section container">
          <div className="workflow-grid">
            {highlights.map(item => (
              <article key={item.title} className="workflow-card">
                <h3>{item.title}</h3>
                <strong>{item.value}</strong>
                <p>{item.detail}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="cta-section container">
          <div className="cta-panel">
            <p className="subtitle">Tăng tốc sản phẩm</p>
            <h3>Giao diện chuẩn thương hiệu, đặt lịch rõ ràng và dashboard trực quan.</h3>
            <p>Thiết kế tập trung vào khách hàng, giúp đội ngũ vận hành dễ dàng kiểm soát toàn bộ chuỗi đặt lịch.</p>
            <div className="hero-actions" style={{ justifyContent: 'center' }}>
              <Link to="/booking" className="btn btn-primary">Xem trải nghiệm booking</Link>
              <Link to={isAuthenticated ? '/dashboard' : '/register'} className="btn btn-secondary">
                {isAuthenticated ? 'Đi đến dashboard' : 'Đăng ký để thử'}
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
