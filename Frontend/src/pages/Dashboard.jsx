import React, { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { logout } from '../redux/slices/authSlice';
import { fetchAppointments, cancelAppointment, updateAppointmentStatus } from '../redux/slices/appointmentSlice';
import { fetchBarbers } from '../redux/slices/barberSlice';
import { fetchServices } from '../redux/slices/serviceSlice';

const workflowSteps = [
  { label: 'Register/Login', detail: 'Xác thực bảo mật JWT và lập trạng thái cá nhân.' },
  { label: 'Browse barbers & services', detail: 'Danh sách thợ + dịch vụ được tải tự động, có thông tin chuyên môn.' },
  { label: 'View available slots', detail: 'Kiểm tra slot trống 30 phút sau khi chọn thợ và ngày.' },
  { label: 'Book appointment (multi-step)', detail: 'Chọn thợ/ngày/slot/dịch vụ/ghi chú rồi gửi yêu cầu.' },
  { label: 'Pay online', detail: 'Dự phòng cho tích hợp payment provider (chưa bật trong bản này).' },
  { label: 'Receive confirmation', detail: 'Hiển thị thông báo đặt lịch thành công ngay lập tức.' },
  { label: 'Leave review', detail: 'Phần review có thể mở rộng sau khi payment & appointment hoàn tất.' },
  { label: 'Download invoice', detail: 'Chuẩn bị thêm module PDF/invoice khi cần.' }
];

const reviewHighlights = [
  { customer: 'Minh Châu', rating: 4.9, text: 'Thợ luôn lắng nghe và chủ động điều chỉnh dịch vụ theo phong cách riêng.' },
  { customer: 'Hà Nam', rating: 4.8, text: 'Booking và thanh toán qua dashboard cực kỳ trơn tru, nhận ngay thông báo xác nhận.' },
  { customer: 'Liên Kỳ', rating: 4.7, text: 'Slot được quản lý rõ ràng giúp tôi yên tâm giới thiệu khách mới.' }
];

const statusClassMap = {
  pending: 'pending',
  confirmed: 'confirmed',
  completed: 'completed',
  cancelled: 'cancelled'
};

const formatRating = (value) => {
  const numericRating = typeof value === 'number' ? value : parseFloat(value);
  return Number.isFinite(numericRating) ? numericRating.toFixed(1) : '0.0';
};

export default function Dashboard() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useSelector(state => state.auth);
  const { appointments, loading } = useSelector(state => state.appointments);
  const { barbers } = useSelector(state => state.barbers);
  const { services } = useSelector(state => state.services);
  const [statusMessage, setStatusMessage] = useState(null);
  const [undoInfo, setUndoInfo] = useState(null);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    dispatch(fetchAppointments({ customer_id: user?.user_id }));
    dispatch(fetchBarbers({ limit: 6 }));
    dispatch(fetchServices({ limit: 8 }));
    const interval = setInterval(() => {
      dispatch(fetchAppointments({ customer_id: user?.user_id }));
    }, 30000);
    return () => clearInterval(interval);
  }, [isAuthenticated, dispatch, navigate, user?.user_id]);

  const stats = useMemo(() => {
    const pending = appointments.filter(a => a.status === 'pending').length;
    const confirmed = appointments.filter(a => a.status === 'confirmed').length;
    const completed = appointments.filter(a => a.status === 'completed').length;
    const cancelled = appointments.filter(a => a.status === 'cancelled').length;
    return [
      { label: 'Lịch hẹn', value: appointments.length },
      { label: 'Đang xử lý', value: pending },
      { label: 'Đã xác nhận', value: confirmed },
      { label: 'Hoàn thành', value: completed },
      { label: 'Đã hủy', value: cancelled }
    ];
  }, [appointments]);

  const topBarbers = barbers?.slice(0, 4) || [];
  const topServices = services?.slice(0, 6) || [];

  const handleLogout = () => {
    dispatch(logout());
    navigate('/');
  };

  const handleCancel = async (appointment) => {
    setStatusMessage(null);
    setUndoInfo(null);
    try {
      const updated = await dispatch(cancelAppointment({ appointment_id: appointment.appointment_id })).unwrap();
      setStatusMessage({
        type: 'success',
        text: `Đã huỷ lịch ${appointment.appointment_id}. Bạn có thể hoàn tác nếu cần.`
      });
      setUndoInfo({
        appointment_id: updated.appointment_id,
        previousStatus: appointment.status || 'pending'
      });
      dispatch(fetchAppointments({ customer_id: user?.user_id }));
    } catch (error) {
      const message = typeof error === 'string' ? error : (error?.message || 'Không thể huỷ lịch này');
      setStatusMessage({
        type: 'error',
        text: message
      });
    }
  };

  const handleUndo = async () => {
    if (!undoInfo) return;
    setStatusMessage(null);
    try {
      await dispatch(updateAppointmentStatus({
        appointment_id: undoInfo.appointment_id,
        status: undoInfo.previousStatus || 'pending'
      })).unwrap();
      setStatusMessage({
        type: 'success',
        text: 'Hoàn tác huỷ lịch thành công. Trạng thái đã được phục hồi.'
      });
      setUndoInfo(null);
      dispatch(fetchAppointments({ customer_id: user?.user_id }));
    } catch (error) {
      const message = typeof error === 'string' ? error : (error?.message || 'Không thể hoàn tác lịch này');
      setStatusMessage({
        type: 'error',
        text: message
      });
    }
  };

  return (
    <div className="page-shell">
      <header className="site-header">
        <div className="container header-inner">
          <div className="brand">
            <span className="pulse" />
            BarberCraft
          </div>
          <div className="nav-actions">
            <span>{user?.full_name}</span>
            <button className="btn btn-secondary" onClick={handleLogout}>
              Đăng xuất
            </button>
            {user?.role === 'admin' && (
              <Link to="/admin" className="btn btn-primary">Admin</Link>
            )}
          </div>
        </div>
      </header>

      <main>
        <section className="container dash-hero">
          <div className="hero-grid">
            <div className="hero-content">
              <p className="subtitle">BẢNG ĐIỀU HÀNH</p>
              <h1>Bạn điều phối trải nghiệm khách hàng từ một giao diện chuyên nghiệp.</h1>
              <p>
                Cập nhật trạng thái lịch hẹn, ưu tiên khách VIP và điều phối dịch vụ trong cùng một nơi. Dashboard
                được thiết kế để hiển thị dữ liệu quan trọng ngay lập tức.
              </p>
              <div className="dashboard-actions">
                <Link to="/booking" className="btn btn-primary">
                  Đặt lịch mới
                </Link>
                <button className="btn btn-secondary" onClick={() => navigate('/booking')}>
                  Kiểm tra lịch trống
                </button>
              </div>
            </div>
            <div className="hero-visual">
              <div className="floating-card">
                <p className="subtitle">Thợ ưu tiên</p>
                <h3>Đỗ Minh</h3>
                <p>Online đến 21:00 — Nhận 15 khách VIP mỗi tuần.</p>
              </div>
              <div className="floating-card">
                <p className="subtitle">Chuỗi chăm sóc</p>
                <h3>6 bước</h3>
                <p>Tiếp nhận → Xác nhận → Nhắc hẹn → Thực hiện → Thanh toán → Đánh giá</p>
              </div>
            </div>
          </div>
        </section>

        <section className="container dashboard-taskbar">
          <div className="taskbar-actions">
            <Link to="/" className="task-pill">Trang chủ</Link>
            <Link to="/dashboard" className="task-pill active">Xem lịch</Link>
            <Link to="/booking" className="task-pill">Đặt lịch</Link>
            <Link to="/payment" className="task-pill">Thanh toán</Link>
          </div>
        </section>

        {statusMessage && (
          <section className="container">
            <div className={`alert alert-${statusMessage.type || 'info'} dashboard-alert`}>
              <span>{statusMessage.text}</span>
              {undoInfo && (
                <button className="btn btn-secondary" onClick={handleUndo}>
                  Hoàn tác
                </button>
              )}
            </div>
          </section>
        )}

        <section className="container workflow-section">
          <div className="section-heading">
            <div>
              <p className="subtitle">Chuỗi trải nghiệm</p>
              <h2>Quy trình đặt lịch được thiết kế rõ ràng theo từng bước.</h2>
            </div>
          </div>
          <div className="workflow-grid">
            {workflowSteps.map(step => (
              <article key={step.label} className="workflow-card">
                <h3>{step.label}</h3>
                <p>{step.detail}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="container">
          <div className="section-heading">
            <div>
              <p className="subtitle">Tổng quan</p>
              <h2>Chỉ cần một cái nhìn là nắm bắt được nhịp hoạt động.</h2>
            </div>
          </div>
          <div className="dash-summary">
            {stats.map(stat => (
              <article key={stat.label} className="summary-card">
                <span>{stat.label}</span>
                <strong>{stat.value}</strong>
                <small className="helper-note">Tự động cập nhật mỗi phút</small>
              </article>
            ))}
          </div>
        </section>

        <section className="container">
          <div className="table-card">
            <table>
              <thead>
                <tr>
                  <th>Ngày</th>
                  <th>Giờ</th>
                  <th>Thợ</th>
                  <th>Dịch vụ</th>
                  <th>Giá</th>
                  <th>Trạng thái</th>
                  <th>Hành động</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="6">
                      <div className="loader" />
                    </td>
                  </tr>
                ) : appointments.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="helper-note" style={{ textAlign: 'center', padding: '32px' }}>
                      Bạn chưa có lịch hẹn nào. Tạo lịch mới để khách hàng cảm nhận sự chuyên nghiệp.
                    </td>
                  </tr>
                ) : (
                  appointments.map(appt => (
                    <tr key={appt.appointment_id} className="border-t hover:bg-gray-50">
                      <td>{new Date(appt.appointment_date).toLocaleDateString('vi-VN')}</td>
                      <td>{appt.appointment_time}</td>
                  <td>{appt.barber?.userInfo?.full_name || 'Chưa phân công'}</td>
                      <td>{appt.services?.map(s => s.service?.service_name).join(', ') || 'Chưa chọn dịch vụ'}</td>
                      <td>{Number(appt.total_price || 0).toLocaleString('vi-VN')}₫</td>
                      <td>
                        <span className={`status-pill ${statusClassMap[appt.status] || 'pending'}`}>
                          {appt.status}
                        </span>
                        {appt.payment && (
                          <small className="helper-note" style={{ display: 'block', marginTop: '6px' }}>
                            Thanh toán: {appt.payment.status}
                          </small>
                        )}
                      </td>
                      <td>
                        {appt.status !== 'cancelled' && appt.status !== 'completed' && (
                          <button className="btn btn-secondary" onClick={() => handleCancel(appt)}>
                            Hủy
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="container mt-24">
          <div className="section-heading">
            <div>
              <p className="subtitle">Top barbers</p>
              <h2>Thợ nổi bật đang chờ bạn lên lịch</h2>
            </div>
            <Link to="/booking" className="btn btn-primary">
              Xem tất cả
            </Link>
          </div>
          <div className="feature-grid">
            {topBarbers.map(barber => (
              <article key={barber.barber_id} className="feature-card">
                <p className="subtitle">{barber.specialist || 'Chuyên môn mở'}</p>
                <h3>{barber.userInfo?.full_name || 'Thợ chưa cập nhật'}</h3>
                <p>{barber.bio || 'Chưa có mô tả'}</p>
                <p className="helper-note">
                  Rating: {formatRating(barber.rating)} · Slot {barber.working_start_time?.slice(0, 5)} - {barber.working_end_time?.slice(0, 5)}
                </p>
              </article>
            ))}
            {!topBarbers.length && (
              <p className="helper-note">Đang tải thông tin thợ...</p>
            )}
          </div>
        </section>

        <section className="container mt-24">
          <div className="section-heading">
            <div>
              <p className="subtitle">Dịch vụ gợi ý</p>
              <h2>Gói dịch vụ được cập nhật liên tục</h2>
            </div>
          </div>
          <div className="service-grid dashboard-service-grid">
            {topServices.map(service => (
              <label key={service.service_id} className="service-card active">
                <div>
                  <strong>{service.service_name}</strong>
                  <small>{Number(service.price || 0).toLocaleString('vi-VN')}₫</small>
                  <p className="helper-note">{service.description || 'Không có mô tả nhanh'}</p>
                </div>
              </label>
            ))}
            {!topServices.length && (
              <p className="helper-note">Đang tải dịch vụ...</p>
            )}
          </div>
        </section>

        <section className="container review-section">
          <div className="section-heading">
            <div>
              <p className="subtitle">Đánh giá</p>
              <h2>Khách hàng nói gì về trải nghiệm trên nền tảng</h2>
            </div>
          </div>
          <div className="review-grid">
            {reviewHighlights.map((review) => (
              <article key={review.customer} className="review-card">
                <div className="review-rating">⭐ {formatRating(review.rating)}</div>
                <p>{review.text}</p>
                <strong>{review.customer}</strong>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
