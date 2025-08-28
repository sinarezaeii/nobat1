// src/pages/SalonAdmin/SalonRegister.js

import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import '../../styles/Auth.css'; // استفاده مجدد از استایل‌های احراز هویت

const SalonRegister = () => {
  const [formData, setFormData] = useState({
    name: '',
    username: '',
    password: '',
    phone: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const apiBaseUrl = 'http://176.120.17.181:9200';

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const response = await fetch(`${apiBaseUrl}/api/salon/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();
      if (response.ok) {
        // پس از ثبت‌نام موفق، توکن را ذخیره و به داشبورد هدایت می‌کنیم
        localStorage.setItem('salonToken', data.token);
        localStorage.setItem('role', 'admin');
        navigate('/admin/dashboard');
      } else {
        setError(data.message || 'ثبت‌نام ناموفق بود. لطفاً دوباره تلاش کنید.');
      }
    } catch (err) {
      setError('خطا در ارتباط با سرور.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <form className="auth-form" onSubmit={handleSubmit}>
        <h2>ثبت‌نام سالن جدید</h2>
        <input
          type="text"
          name="name"
          placeholder="نام سالن"
          value={formData.name}
          onChange={handleChange}
          required
        />
        <input
          type="text"
          name="username"
          placeholder="نام کاربری (مدیر)"
          value={formData.username}
          onChange={handleChange}
          required
        />
        <input
          type="password"
          name="password"
          placeholder="رمز عبور"
          value={formData.password}
          onChange={handleChange}
          required
        />
        <input
          type="tel"
          name="phone"
          placeholder="شماره تماس"
          value={formData.phone}
          onChange={handleChange}
          required
        />
        <button type="submit" disabled={loading}>
          {loading ? 'در حال ثبت‌نام...' : 'ثبت‌نام'}
        </button>
        {error && <p className="message error-message">{error}</p>}
        <p className="message">
          قبلاً ثبت‌نام کرده‌اید؟ <Link to="/auth">ورود</Link>
        </p>
      </form>
    </div>
  );
};

export default SalonRegister;
