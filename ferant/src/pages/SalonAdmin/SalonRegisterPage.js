// src/pages/SalonAdmin/SalonRegisterPage.js

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import '../../styles/AuthPage.css';

const API_BASE_URL = 'http://176.120.17.181:9200';

const SalonRegisterPage = () => {
    const [registerData, setRegisterData] = useState({
        name: '',
        username: '', // اضافه شدن فیلد username
        phone: '',
        password: ''
    });
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const navigate = useNavigate();

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setRegisterData(prevState => ({
            ...prevState,
            [name]: value
        }));
    };

    const handleRegister = async (e) => {
        e.preventDefault();

        // بررسی وجود تمامی فیلدها، شامل username
        if (!registerData.name || !registerData.username || !registerData.phone || !registerData.password) {
            setMessage('لطفا تمام فیلدها را پر کنید.');
            return;
        }

        setLoading(true);
        setMessage('');

        try {
            // تغییر آدرس درخواست به /api/salon
            const response = await axios.post(`${API_BASE_URL}/api/salon/register`, registerData);
            setMessage('ثبت‌نام با موفقیت انجام شد!');
            
            // Redirect to the correct login page
            setTimeout(() => {
                navigate('/salon-login'); 
            }, 2000);

        } catch (error) {
            console.error('Registration failed:', error);
            if (error.response && error.response.data && error.response.data.message) {
                setMessage(error.response.data.message);
            } else {
                setMessage('خطا در ثبت‌نام. لطفاً دوباره تلاش کنید.');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card">
                <h2>ثبت‌نام سالن</h2>
                <form onSubmit={handleRegister}>
                    <div className="form-group">
                        <label htmlFor="name">نام سالن:</label>
                        <input
                            type="text"
                            id="name"
                            name="name"
                            value={registerData.name}
                            onChange={handleInputChange}
                            required
                        />
                    </div>
                    {/* اضافه شدن فیلد نام کاربری */}
                    <div className="form-group">
                        <label htmlFor="username">نام کاربری:</label>
                        <input
                            type="text"
                            id="username"
                            name="username"
                            value={registerData.username}
                            onChange={handleInputChange}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label htmlFor="phone">شماره تلفن:</label>
                        <input
                            type="text"
                            id="phone"
                            name="phone"
                            value={registerData.phone}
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
                            value={registerData.password}
                            onChange={handleInputChange}
                            required
                        />
                    </div>
                    {message && <div className={`message ${message.includes('موفق') ? 'success-message' : 'error-message'}`}>{message}</div>}
                    <div className="form-actions">
                        <button type="submit" className="register-button" disabled={loading}>
                            {loading ? 'در حال ثبت‌نام...' : 'ثبت‌نام'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default SalonRegisterPage;
