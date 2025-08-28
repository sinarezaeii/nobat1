// src/pages/SalonAdmin/SalonRegister.js

import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import '../../styles/SalonRegister.css';

const SalonRegister = () => {
  const [salonName, setSalonName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  const apiBaseUrl = 'http://176.120.17.181:9200';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      const response = await fetch(`${apiBaseUrl}/api/salon/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name: salonName, password }),
      });

      const data = await response.json();
      if (response.ok) {
        setSuccess('ثبت‌نام با موفقیت انجام شد! حالا می‌توانید وارد شوید.');
        localStorage.setItem('salonToken', data.token);
        localStorage.setItem('role', 'admin');
        setTimeout(() => navigate('/admin/dashboard'), 2000);
      } else {
        setError(data.message || 'خطا در ثبت‌نام');
      }
    } catch (err) {
      setError('خطا در ارتباط با سرور.');
    }
  };

  return (
    <div className="salon-register-container">
      <div className="salon-register-form">
        <h2>ثبت‌نام مدیر سالن</h2>
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="نام سالن"
            value={salonName}
            onChange={(e) => setSalonName(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="رمز عبور"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button type="submit">ثبت‌نام</button>
        </form>
        
        {error && <p className="error-message">{error}</p>}
        {success && <p className="success-message">{success}</p>}

        <p className="message">
          قبلاً ثبت‌نام کرده‌اید؟ <Link to="/auth">ورود</Link>
        </p>
      </div>
    </div>
  );
};

export default SalonRegister;
