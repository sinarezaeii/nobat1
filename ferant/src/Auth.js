// src/Auth.js

import React, { useState } from 'react';
import './styles/AuthPage.css'; // فایل CSS برای استایل‌دهی

const Auth = () => {
  const [step, setStep] = useState('request-otp'); // 'request-otp' or 'verify-otp'
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [username, setUsername] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const apiBaseUrl = 'http://176.120.17.181:9200';

  const handleRequestOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const response = await fetch(`${apiBaseUrl}/api/auth/request-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone })
      });
      const data = await response.json();
      if (response.ok) {
        setStep('verify-otp');
        setMessage(data.message);
      } else {
        setMessage(data.message || 'خطا در ارسال کد.');
      }
    } catch (error) {
      setMessage('خطا در ارتباط با سرور.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const response = await fetch(`${apiBaseUrl}/api/auth/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, code, username })
      });
      const data = await response.json();
      if (response.ok) {
        localStorage.setItem('userToken', data.token);
        setMessage('ورود موفقیت‌آمیز! توکن ذخیره شد.');
        // Redirect to main page or user dashboard
        window.location.href = '/'; 
      } else {
        setMessage(data.message || 'کد احراز هویت نامعتبر یا منقضی شده است.');
      }
    } catch (error) {
      setMessage('خطا در ارتباط با سرور.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      {step === 'request-otp' ? (
        <form onSubmit={handleRequestOtp} className="auth-form">
          <h2>ورود / ثبت نام</h2>
          <input
            type="text"
            placeholder="شماره موبایل"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
          />
          <button type="submit" disabled={loading}>
            {loading ? 'در حال ارسال...' : 'درخواست کد'}
          </button>
        </form>
      ) : (
        <form onSubmit={handleVerifyOtp} className="auth-form">
          <h2>تأیید کد</h2>
          <p>کد به شماره {phone} ارسال شد.</p>
          <input
            type="text"
            placeholder="کد احراز هویت"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            required
          />
          <input
            type="text"
            placeholder="نام کاربری (اختیاری)"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
          <button type="submit" disabled={loading}>
            {loading ? 'در حال تأیید...' : 'تأیید کد'}
          </button>
        </form>
      )}
      {message && <p className="message">{message}</p>}
    </div>
  );
};

export default Auth;
