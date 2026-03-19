import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { login } from '../redux/slices/authSlice';

export default function Login() {
  const [formData, setFormData] = useState({ email: '', password_hash: '' });
  const [errors, setErrors] = useState({});
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector(state => state.auth);

  const validateForm = () => {
    const newErrors = {};
    if (!formData.email) newErrors.email = 'Email là bắt buộc';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = 'Email không hợp lệ';

    if (!formData.password_hash) newErrors.password_hash = 'Mật khẩu là bắt buộc';
    else if (formData.password_hash.length < 8) newErrors.password_hash = 'Mật khẩu phải có ít nhất 8 ký tự';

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

    const result = await dispatch(login(formData));
    if (result.payload?.user) {
      navigate('/dashboard');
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
          <p className="helper-note" style={{ marginTop: '12px' }}>
            Đăng nhập để quản lý lịch hẹn, cập nhật trạng thái và duy trì trải nghiệm hiệu quả.
          </p>

          <form className="form-context" onSubmit={handleSubmit}>
            <h1>Đăng nhập</h1>
            {error && <div className="alert alert-error">{error}</div>}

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

            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
            </button>
            <small className="helper-note">
              Nhập đúng email &amp; mật khẩu để tiếp tục. Hỗ trợ bảo mật 2 lớp cho quản trị viên, khách hàng và thợ.
            </small>
          </form>

          <p className="helper-note">
            Chưa có tài khoản?&nbsp;
            <Link to="/register" className="btn btn-secondary" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
              Tạo tài khoản
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
