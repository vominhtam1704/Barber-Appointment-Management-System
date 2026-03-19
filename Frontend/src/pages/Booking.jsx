import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchBarbers } from '../redux/slices/barberSlice';
import { fetchServices } from '../redux/slices/serviceSlice';
import { createAppointment, getAvailableSlots, fetchAppointments } from '../redux/slices/appointmentSlice';

const todayString = new Date().toISOString().split('T')[0];

const formatCurrency = (value) => {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value);
};

const bookingFlow = [
  { title: 'Choose barber', detail: 'Hệ thống gợi ý thợ theo lịch rảnh và rating cao.' },
  { title: 'Check availability', detail: 'Tự động bỏ các slot đã có lịch và hiển thị theo ngày.' },
  { title: 'Select services', detail: 'Tính toán tổng tiền, hiển thị mô tả và thời lượng.' },
  { title: 'Confirm', detail: 'Gửi yêu cầu, nhận xác nhận rồi cập nhật dashboard.' }
];

export default function Booking() {
  const dispatch = useDispatch();
  const { user } = useSelector(state => state.auth);
  const { barbers, loading: barbersLoading } = useSelector(state => state.barbers);
  const { services, loading: servicesLoading } = useSelector(state => state.services);

  const [selectedBarber, setSelectedBarber] = useState('');
  const [selectedDate, setSelectedDate] = useState(todayString);
  const [slots, setSlots] = useState([]);
  const [slotsCache, setSlotsCache] = useState({});
  const [selectedSlot, setSelectedSlot] = useState('');
  const [selectedServices, setSelectedServices] = useState([]);
  const [notes, setNotes] = useState('');
  const [statusMessage, setStatusMessage] = useState(null);
  const [isCheckingSlots, setIsCheckingSlots] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lastAppointment, setLastAppointment] = useState(null);

  useEffect(() => {
    dispatch(fetchBarbers({ limit: 50 }));
    dispatch(fetchServices({ limit: 40 }));
  }, [dispatch]);

  useEffect(() => {
    if (!selectedBarber && barbers.length) {
      setSelectedBarber(barbers[0].barber_id.toString());
    }
  }, [barbers, selectedBarber]);

  const chosenBarber = useMemo(() => {
    return barbers.find(b => b.barber_id === parseInt(selectedBarber, 10));
  }, [barbers, selectedBarber]);

  const chosenServiceDetails = useMemo(() => {
    return services.filter(service => selectedServices.includes(service.service_id.toString()));
  }, [services, selectedServices]);

  const formatRating = (rating) => {
    const numericRating = typeof rating === 'number' ? rating : parseFloat(rating);
    return Number.isFinite(numericRating) ? numericRating.toFixed(1) : 'Chưa có đánh giá';
  };

  const servicesTotal = useMemo(() => {
    return chosenServiceDetails.reduce((acc, service) => acc + Number(service.price || 0), 0);
  }, [chosenServiceDetails]);

  const handleSlotCheck = useCallback(async () => {
    if (!selectedBarber || !selectedDate) return;
    setIsCheckingSlots(true);
    setStatusMessage(null);
    const cacheKey = `${selectedBarber}-${selectedDate}`;
    setSlots([]); // clear while fetching
    try {
      const response = await dispatch(getAvailableSlots({
        barber_id: parseInt(selectedBarber, 10),
        date: selectedDate
      })).unwrap();

      setSlots(response.slots || []);
      setSelectedSlot('');
      setSlotsCache(prev => ({
        ...prev,
        [cacheKey]: response.slots || []
      }));
      if (!response.slots?.length) {
        setStatusMessage({
          type: 'warning',
          text: 'Không có slot trống cho ngày này. Hãy thử thay đổi ngày hoặc chọn thợ khác.'
        });
      }
    } catch (error) {
      setStatusMessage({
        type: 'error',
        text: error || 'Không thể kiểm tra lịch trống. Vui lòng thử lại.'
      });
    } finally {
      setIsCheckingSlots(false);
    }
  }, [dispatch, selectedBarber, selectedDate]);

  useEffect(() => {
    const cacheKey = `${selectedBarber}-${selectedDate}`;
    if (slotsCache[cacheKey]) {
      setSlots(slotsCache[cacheKey]);
      setSelectedSlot('');
      return;
    }
    handleSlotCheck();
  }, [handleSlotCheck, selectedBarber, selectedDate, slotsCache]);

  const handleServiceToggle = (serviceId) => {
    const stringId = serviceId.toString();
    setSelectedServices(prev => (
      prev.includes(stringId) ? prev.filter(id => id !== stringId) : [...prev, stringId]
    ));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!selectedBarber || !selectedSlot || !selectedDate) {
      setStatusMessage({
        type: 'error',
        text: 'Vui lòng chọn thợ, ngày và thời gian trước khi đặt lịch.'
      });
      return;
    }
    if (!user?.user_id) {
      setStatusMessage({
        type: 'error',
        text: 'Bạn cần đăng nhập trước khi đặt lịch.'
      });
      return;
    }

    setIsSubmitting(true);
    setStatusMessage(null);

    try {
      const result = await dispatch(createAppointment({
        barber_id: parseInt(selectedBarber, 10),
        appointment_date: selectedDate,
        appointment_time: selectedSlot,
        services: selectedServices.map(id => parseInt(id, 10)),
        notes
      })).unwrap();

      setStatusMessage({
        type: 'success',
        text: 'Đặt lịch thành công! Chúng tôi sẽ gửi xác nhận trong giây lát.'
      });
      setSelectedSlot('');
      setNotes('');
      setSelectedServices([]);
      setLastAppointment(result);
      dispatch(fetchAppointments({ customer_id: user.user_id }));
      await handleSlotCheck();
    } catch (error) {
      setStatusMessage({
        type: 'error',
        text: error || 'Đặt lịch thất bại. Vui lòng thử lại.'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const statusClass = statusMessage ? `alert alert-${statusMessage.type || 'warning'}` : '';

  return (
    <div className="page-shell booking-shell">
      <header className="site-header">
        <div className="container header-inner">
          <div className="brand">
            <span className="pulse" />
            BarberCraft
          </div>
          <div className="nav-actions">
            <Link to="/" className="btn btn-secondary">
              Về home
            </Link>
            <Link to="/dashboard" className="btn btn-primary">
              Dashboard
            </Link>
            {user?.role === 'admin' && (
              <Link to="/admin" className="btn btn-secondary">Admin</Link>
            )}
          </div>
        </div>
      </header>

      <main className="container">
        <section className="booking-hero">
          <div>
            <p className="subtitle">Đặt lịch trống</p>
            <h1>Chọn thợ, kiểm tra slot và hoàn tất đặt lịch ngay trong một giao diện duy nhất.</h1>
            <p className="helper-note">
              Giá trị chuyên nghiệp được thể hiện qua mỗi bước tương tác: xem lịch trống theo ngày, chọn dịch vụ
              ưu tiên và nhận xác nhận tức thì.
            </p>
          </div>
          <div className="booking-hero-actions">
            <span>Hỗ trợ 24/7</span>
            <span>Đặt tối đa 30 ngày trong tương lai</span>
          </div>
        </section>

        <section className="booking-timeline container">
          {bookingFlow.map(step => (
            <article key={step.title} className="workflow-card">
              <h3>{step.title}</h3>
              <p>{step.detail}</p>
            </article>
          ))}
        </section>

        <section className="booking-panel">
            <div className="booking-card">
              <h2>Thông tin đặt lịch</h2>
              <p className="helper-note">
                Chọn thợ → kiểm tra slot → chọn dịch vụ → gửi yêu cầu. Giá trị hiển thị real-time và có trạng thái thông báo.
              </p>
            {statusMessage && (
              <div className={statusClass}>{statusMessage.text}</div>
            )}
            <form className="form-context" onSubmit={handleSubmit}>
              <div className="input-group">
                <label>Chọn thợ</label>
                <select
                  value={selectedBarber}
                  onChange={(event) => setSelectedBarber(event.target.value)}
                  disabled={barbersLoading}
                >
                  {barbers.map(barber => (
                    <option key={barber.barber_id} value={barber.barber_id}>
                      {barber.userInfo?.full_name ?? 'Thợ không xác định'} — {barber.specialist || 'Chuyên môn mở'}
                    </option>
                  ))}
                </select>
              </div>

              <div className="input-group">
                <label>Ngày muốn đặt</label>
                <input
                  type="date"
                  value={selectedDate}
                  min={todayString}
                  onChange={(event) => setSelectedDate(event.target.value)}
                />
              </div>

              <div className="input-group">
                <label>Kiểm tra slot trống</label>
                <div className="booking-actions">
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={handleSlotCheck}
                    disabled={isCheckingSlots}
                  >
                    {isCheckingSlots ? 'Đang kiểm tra...' : 'Kiểm tra lịch trống'}
                  </button>
                  <span className="helper-note">
                    Thời gian phản hồi nhanh hơn nếu bạn chọn cả thợ và ngày trước khi bấm.
                  </span>
                </div>
              </div>

            {chosenBarber && (
              <p className="helper-note" style={{ marginBottom: '12px' }}>
                Slot trống dành riêng cho thợ {chosenBarber.userInfo?.full_name || 'đang chọn'} vào ngày {selectedDate}.
              </p>
            )}
            <div className="slot-grid">
                {slots.map(slot => (
                  <button
                    key={slot}
                    type="button"
                    className={`slot-pill ${selectedSlot === slot ? 'active' : ''}`}
                    onClick={() => setSelectedSlot(slot)}
                  >
                    {slot}
                  </button>
                ))}
                {!slots.length && !isCheckingSlots && (
                  <p className="helper-note">Chưa có slot trống, hãy kiểm tra lại sau hoặc chọn ngày khác.</p>
                )}
              </div>

              <div className="input-group">
                <label>Ghi chú</label>
                <textarea
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  rows="3"
                  placeholder="Bạn muốn thợ hiểu rõ sở thích hoặc lưu ý thêm."
                />
              </div>

            <div className="booking-actions" style={{ justifyContent: 'space-between' }}>
              <span className="helper-note">
                Tổng dịch vụ: {formatCurrency(servicesTotal)} ({selectedServices.length} dịch vụ)
              </span>
              <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                {isSubmitting ? 'Đang gửi...' : 'Đặt lịch'}
              </button>
            </div>
          </form>

          {lastAppointment && (
            <div className="booking-card-footer">
              <p className="helper-note">Bạn vừa đặt lịch ID {lastAppointment.appointment_id}. Hãy thanh toán để xác nhận nhanh chóng.</p>
              <Link to={`/payment?appointment_id=${lastAppointment.appointment_id}`} className="btn btn-primary">
                Thanh toán online
              </Link>
            </div>
          )}
          </div>

          <div className="booking-card booking-sidebar">
            <h3>Chi tiết thợ</h3>
            {chosenBarber ? (
              <>
                <p className="helper-note">{chosenBarber.userInfo?.full_name}</p>
                <p>{chosenBarber.specialist || 'Linh hoạt nhiều dịch vụ'} — {formatRating(chosenBarber.rating)}⭐</p>
                <p className="helper-note">
                  Giờ làm: {chosenBarber.working_start_time?.slice(0,5)} - {chosenBarber.working_end_time?.slice(0,5)}
                </p>
                <p className="helper-note">{chosenBarber.bio || 'Không có mô tả bổ sung'}</p>
              </>
            ) : (
              <p className="helper-note">Chọn thợ để xem chi tiết.</p>
            )}

            <h3 style={{ marginTop: '28px' }}>Chọn dịch vụ</h3>
            <div className="service-grid">
              {services.map(service => (
                <label key={service.service_id} className={`service-card ${selectedServices.includes(service.service_id.toString()) ? 'active' : ''}`}>
                  <input
                    type="checkbox"
                    value={service.service_id}
                    checked={selectedServices.includes(service.service_id.toString())}
                    onChange={() => handleServiceToggle(service.service_id)}
                  />
                  <div>
                    <strong>{service.service_name}</strong>
                    <small>{formatCurrency(Number(service.price || 0))}</small>
                  </div>
                </label>
              ))}
              {!services.length && (
                <p className="helper-note">Đang tải dịch vụ...</p>
              )}
            </div>

            <div className="booking-summary">
              <h4 className="subtitle">Tóm tắt</h4>
              <p>{selectedDate || 'Chưa chọn ngày'} · {selectedSlot || 'Chưa chọn giờ'}</p>
              <p>Dịch vụ đã chọn: {selectedServices.length}</p>
              <p className="helper-note">Tổng tiền tạm tính: {formatCurrency(servicesTotal)}</p>
            </div>

            <div className="booking-card-footer">
              <p className="helper-note">
                Sau khi đặt thành công, bạn sẽ nhận email và thông báo SMS nếu đặt trước 2 giờ.
              </p>
              <Link to="/dashboard" className="btn btn-secondary">
                Xem lịch của tôi
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
