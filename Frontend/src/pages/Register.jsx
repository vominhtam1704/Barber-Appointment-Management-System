import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { register } from '../redux/slices/authSlice';

export default function Register() {
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    phone: '',
    password_hash: '',
    confirmPassword: '',
    role: 'customer'
  });
  const [errors, setErrors] = useState({});
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector(state => state.auth);

  const validateForm = () => {
    const newErrors = {};

    if (!formData.full_name) newErrors.full_name = 'Tên là bắt buộc';
    else if (formData.full_name.length < 3) newErrors.full_name = 'Tên tối thiểu 3 ký tự';

    if (!formData.email) newErrors.email = 'Email là bắt buộc';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = 'Email không hợp lệ';

    if (!formData.password_hash) newErrors.password_hash = 'Mật khẩu là bắt buộc';
    else if (formData.password_hash.length < 8) newErrors.password_hash = 'Mật khẩu phải có ít nhất 8 ký tự';

    if (formData.password_hash !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Mật khẩu không khớp';
    }

    return newErrors;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = validateForm();

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const { confirmPassword, ...submitData } = formData;
    const result = await dispatch(register(submitData));
    if (result.payload?.user_id) {
      navigate('/login');
    }
  };

  return (
    <div className="page-shell page-auth">
      <div className="container">
        <div className="auth-shell">
          <div className="brand">
            <span className="pulse" />
            BarberCraft
          </div>
          <p className="helper-note">
            Tạo tài khoản để truy cập hệ thống quản lý lịch hẹn, ưu đãi và hỗ trợ phân quyền dành cho thợ, khách hàng và admin.
          </p>

          <form className="form-context" onSubmit={handleSubmit}>
            <h1>Đăng ký</h1>
            {error && <div className="alert alert-error">{error}</div>}

            <div className="input-group">
              <label>Họ và tên</label>
              <input
                type="text"
                name="full_name"
                value={formData.full_name}
                onChange={handleChange}
                placeholder="Nguyễn Văn A"
              />
              {errors.full_name && <div className="error-message">{errors.full_name}</div>}
            </div>

            <div className="input-group">
              <label>Email</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="you@barbercraft.vn"
              />
              {errors.email && <div className="error-message">{errors.email}</div>}
            </div>

            <div className="input-group">
              <label>Số điện thoại</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="0912345678"
              />
            </div>

            <div className="input-group">
              <label>Mật khẩu</label>
              <input
                type="password"
                name="password_hash"
                value={formData.password_hash}
                onChange={handleChange}
                placeholder="••••••••"
              />
              {errors.password_hash && <div className="error-message">{errors.password_hash}</div>}
            </div>

            <div className="input-group">
              <label>Xác nhận mật khẩu</label>
              <input
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="••••••••"
              />
              {errors.confirmPassword && <div className="error-message">{errors.confirmPassword}</div>}
            </div>

            <div className="input-group">
              <label>Vai trò</label>
              <select name="role" value={formData.role} onChange={handleChange}>
                <option value="customer">Khách hàng</option>
                <option value="barber">Thợ cắt</option>
              </select>
            </div>

            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Đang đăng ký...' : 'Đăng ký'}
            </button>
            <small className="helper-note">
              Chúng tôi kết nối khách hàng với thợ có lịch rảnh, đồng thời giữ an toàn dữ liệu với mã hóa đầu cuối.
            </small>
          </form>

          <p className="helper-note">
            Đã có tài khoản?&nbsp;
            <Link to="/login" className="btn btn-secondary" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
              Đăng nhập
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
