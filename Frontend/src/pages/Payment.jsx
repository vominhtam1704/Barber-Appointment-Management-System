import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAppointments } from '../redux/slices/appointmentSlice';
import { payOnline, createMomoOrder, clearPaymentStatus } from '../redux/slices/paymentSlice';

const formatCurrency = (value) => {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value);
};

export default function Payment() {
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();
  const appointmentIdParam = searchParams.get('appointment_id');

  const { appointments, loading } = useSelector(state => state.appointments);
  const { payment, loading: paymentLoading, error, successMessage } = useSelector(state => state.payments);
  const { user } = useSelector(state => state.auth);

  const [selectedAppointmentId, setSelectedAppointmentId] = useState(appointmentIdParam || '');
  const [message, setMessage] = useState('');
  const [momoLink, setMomoLink] = useState('');

  useEffect(() => {
    dispatch(fetchAppointments());
  }, [dispatch]);

  useEffect(() => {
    dispatch(clearPaymentStatus());
  }, [dispatch]);

  useEffect(() => {
    if (!selectedAppointmentId && appointments.length) {
      setSelectedAppointmentId(appointments[0].appointment_id.toString());
    }
  }, [appointments, selectedAppointmentId]);

  const chosenAppointment = useMemo(() => {
    return appointments.find(a => a.appointment_id.toString() === selectedAppointmentId);
  }, [appointments, selectedAppointmentId]);

  const amountDue = useMemo(() => {
    if (!chosenAppointment) return 0;
    const total = parseFloat(chosenAppointment.total_price || 0);
    const discount = parseFloat(chosenAppointment.discount_amount || 0);
    return Math.max(total - discount, 0).toFixed(2);
  }, [chosenAppointment]);

  const handlePay = async (event) => {
    event.preventDefault();
    if (!chosenAppointment) {
      setMessage('Vui lòng chọn lịch hẹn trước khi thanh toán.');
      return;
    }
    await dispatch(payOnline({ appointment_id: chosenAppointment.appointment_id }))
      .unwrap()
      .then(() => {
        setMessage('Thanh toán thành công. Hãy kiểm tra email để nhận biên lai.');
      })
      .catch(() => {});
  };

  const handleMomo = async () => {
    if (!chosenAppointment) {
      setMessage('Chọn lịch hẹn trước khi thanh toán MoMo.');
      return;
    }
    const result = await dispatch(createMomoOrder({ appointment_id: chosenAppointment.appointment_id })).unwrap().catch(() => null);
    if (result?.momoUrl) {
      setMomoLink(result.momoUrl);
      window.open(result.momoUrl, '_blank');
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
            <Link to="/dashboard" className="btn btn-secondary">Dashboard</Link>
            <Link to="/booking" className="btn btn-primary">Đặt lịch mới</Link>
            {user?.role === 'admin' && (
              <Link to="/admin" className="btn btn-secondary">Admin</Link>
            )}
          </div>
        </div>
      </header>

      <main className="container" style={{ padding: '60px 0' }}>
        <section className="booking-card">
          <h2>Thanh toán online</h2>
          <p className="helper-note">Chọn lịch hẹn và hoàn tất thanh toán ngay trong vài giây.</p>

          {error && <div className="alert alert-error">{error}</div>}
          {successMessage && <div className="alert alert-success">{successMessage}</div>}

          <form onSubmit={handlePay} className="form-context">
            <div className="input-group">
              <label>Chọn lịch hẹn</label>
              <select value={selectedAppointmentId} onChange={(e) => setSelectedAppointmentId(e.target.value)}>
                {appointments.map(appt => (
                  <option key={appt.appointment_id} value={appt.appointment_id}>
                    {new Date(appt.appointment_date).toLocaleDateString('vi-VN')} · {appt.appointment_time} · {appt.barber?.userInfo?.full_name || 'Chưa phân công'}
                  </option>
                ))}
              </select>
            </div>

            <div className="input-group">
              <label>Số tiền cần thanh toán</label>
              <input type="text" readOnly value={formatCurrency(amountDue)} />
            </div>

            <div className="input-group">
              <label>Phương thức</label>
              <select disabled>
                <option value="online">Thanh toán online</option>
              </select>
            </div>

            <button type="submit" className="btn btn-primary" disabled={paymentLoading || loading}>
              {paymentLoading ? 'Đang xử lý...' : 'Thanh toán ngay'}
            </button>
          </form>

          {message && <p className="helper-note" style={{ marginTop: '12px' }}>{message}</p>}

          <div className="booking-summary">
            <h4 className="subtitle">Trạng thái thanh toán</h4>
            {payment ? (
              <p>Giao dịch {payment.transaction_id} · {payment.status}</p>
            ) : (
              <p className="helper-note">Chưa có giao dịch nào.</p>
            )}
          </div>
          <div className="booking-actions" style={{ marginTop: '12px' }}>
            <button type="button" className="btn btn-primary" disabled={!chosenAppointment} onClick={handleMomo}>
              Thanh toán bằng MoMo
            </button>
            {momoLink && <a className="btn btn-secondary" href={momoLink} target="_blank" rel="noreferrer">Mở liên kết MoMo</a>}
          </div>
          <div className="momo-panel">
            <div className="momo-qr">
              <div className="momo-qr-placeholder">
                <span>Quét mã MoMo</span>
              </div>
              <p className="helper-note">
                Nhấn vào nút trên để tạo đơn MoMo. Sau khi mở liên kết, quét mã QR bằng ứng dụng MoMo
                để hoàn tất thanh toán và nhận xác nhận tự động trong dashboard.
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
