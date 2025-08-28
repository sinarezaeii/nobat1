// src/pages/AuthPage.js

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/AuthPage.css';

const AuthPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [isSalonAdmin, setIsSalonAdmin] = useState(false);
  const [phone, setPhone] = useState('');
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

    let endpoint = '';
    let body = {};

    if (isSalonAdmin) {
      if (isLogin) {
        endpoint = `${apiBaseUrl}/api/salon/login`;
        body = { name: salonName, password };
      } else {
        endpoint = `${apiBaseUrl}/api/salon/register`;
        body = { name: salonName, password, phone };
      }
    } else {
      if (isLogin) {
        endpoint = `${apiBaseUrl}/api/login`;
        body = { phone, password };
      } else {
        endpoint = `${apiBaseUrl}/api/register`;
        body = { phone, password };
      }
    }

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      const data = await response.json();
      if (response.ok) {
        setSuccess(isLogin ? 'ورود موفقیت‌آمیز!' : 'ثبت‌نام موفقیت‌آمیز!');
        if (isSalonAdmin) {
          localStorage.setItem('salonToken', data.token);
          localStorage.setItem('role', 'admin');
          setTimeout(() => navigate('/admin/dashboard'), 1000);
        } else {
          localStorage.setItem('token', data.token);
          localStorage.setItem('role', 'customer');
          setTimeout(() => navigate('/'), 1000);
        }
      } else {
        setError(data.message || 'خطا در احراز هویت');
      }
    } catch (err) {
      setError('خطا در ارتباط با سرور.');
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-form">
        <h2>{isLogin ? 'ورود' : 'ثبت‌نام'}</h2>
        
        <div className="role-switcher">
          <button
            className={`role-btn ${!isSalonAdmin ? 'active' : ''}`}
            onClick={() => setIsSalonAdmin(false)}
          >
            مشتری
          </button>
          <button
            className={`role-btn ${isSalonAdmin ? 'active' : ''}`}
            onClick={() => setIsSalonAdmin(true)}
          >
            مدیر سالن
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {isSalonAdmin ? (
            <>
              <input
                type="text"
                placeholder="نام سالن"
                value={salonName}
                onChange={(e) => setSalonName(e.target.value)}
                required
              />
              <input
                type="tel"
                placeholder="شماره تلفن سالن"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
            </>
          ) : (
            <input
              type="tel"
              placeholder="شماره تلفن"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />
          )}
          <input
            type="password"
            placeholder="رمز عبور"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button type="submit">{isLogin ? 'ورود' : 'ثبت‌نام'}</button>
        </form>
        
        {error && <p className="error-message">{error}</p>}
        {success && <p className="success-message">{success}</p>}

        <p className="message" onClick={() => setIsLogin(!isLogin)}>
          {isLogin ? 'ثبت‌نام نکرده‌اید؟ اینجا کلیک کنید.' : 'قبلاً ثبت‌نام کرده‌اید؟ اینجا وارد شوید.'}
        </p>
      </div>
    </div>
  );
};

export default AuthPage;
