// src/SalonLogin.js

import React, { useState } from 'react';
import './SalonLogin.css'; // فایل CSS برای استایل‌دهی

const SalonLogin = () => {
  const [salonToken, setSalonToken] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const apiBaseUrl = 'http://176.120.17.181:9200';

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      // We don't have a direct login API for salon owners.
      // We can simulate it by checking the token against a protected endpoint.
      // If the token is valid, the request will be successful.
      const response = await fetch(`${apiBaseUrl}/api/admin/bookings`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'x-salon-token': salonToken, // The backend uses this header for salonAuth
        },
      });

      if (response.ok) {
        localStorage.setItem('salonToken', salonToken);
        setMessage('ورود موفقیت‌آمیز! در حال انتقال به داشبورد...');
        // Redirect to salon dashboard
        window.location.href = '/salon-dashboard'; 
      } else {
        setMessage('توکن نامعتبر است. لطفاً دوباره تلاش کنید.');
      }
    } catch (error) {
      setMessage('خطا در ارتباط با سرور.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="salon-login-container">
      <form onSubmit={handleLogin} className="salon-login-form">
        <h2>ورود سالن‌دار</h2>
        <input
          type="text"
          placeholder="اکسس توکن سالن"
          value={salonToken}
          onChange={(e) => setSalonToken(e.target.value)}
          required
        />
        <button type="submit" disabled={loading}>
          {loading ? 'در حال ورود...' : 'ورود'}
        </button>
      </form>
      {message && <p className="message">{message}</p>}
    </div>
  );
};

export default SalonLogin;
