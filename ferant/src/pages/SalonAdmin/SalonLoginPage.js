// src/pages/SalonAdmin/SalonLoginPage.js

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import '../../styles/AuthPage.css';

// URL پایه API
const API_BASE_URL = 'http://176.120.17.181:9200';

const SalonLoginPage = () => {
    // 1. وضعیت (state) برای نگهداری داده‌های فرم ورود
    const [loginData, setLoginData] = useState({
        name: '',
        password: ''
    });
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const navigate = useNavigate();

    // 2. تابع برای به‌روزرسانی وضعیت هنگام تغییر فیلدها
    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setLoginData(prevState => ({
            ...prevState,
            [name]: value
        }));
    };

    // 3. تابع برای ارسال داده‌ها
    const handleLogin = async (e) => {
        e.preventDefault();

        if (!loginData.name || !loginData.password) {
            setMessage('لطفا نام سالن و رمز عبور را وارد کنید.');
            return;
        }

        setLoading(true);
        setMessage('');

        try {
            const response = await axios.post(`${API_BASE_URL}/api/salon/login`, loginData);
            setMessage('ورود موفقیت‌آمیز بود!');
            
            // ذخیره توکن دسترسی
            // فرض می‌کنیم که سرور توکن را با نام 'accessToken' برمی‌گرداند
            localStorage.setItem('userToken', response.data.accessToken);
            
            // هدایت به داشبورد ادمین
            navigate('/admin');

        } catch (error) {
            console.error('Login failed:', error);
            setMessage(error.response?.data?.message || 'ورود ناموفق بود. لطفا دوباره تلاش کنید.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-container">
                <div className="auth-header">
                    <h1>ورود مدیر سالن</h1>
                </div>
                <form onSubmit={handleLogin}>
                    <div className="form-group">
                        <label htmlFor="name">نام سالن:</label>
                        <input
                            type="text"
                            id="name"
                            name="name"
                            value={loginData.name}
                            onChange={handleInputChange}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label htmlFor="password">رمز عبور:</label>
                        <input
                            type="password"
                            id="password"
                            name="password"
                            value={loginData.password}
                            onChange={handleInputChange}
                            required
                        />
                    </div>
                    {message && <div className={`message ${message.includes('موفق') ? 'success-message' : 'error-message'}`}>{message}</div>}
                    <div className="form-actions">
                        <button type="submit" className="login-button" disabled={loading}>
                            {loading ? 'در حال ورود...' : 'ورود'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default SalonLoginPage;

