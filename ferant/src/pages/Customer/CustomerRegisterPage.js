// src/pages/Customer/CustomerRegisterPage.js
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import '../../styles/AuthPage.css';

const CustomerRegisterPage = () => {
    const [customerData, setCustomerData] = useState({
        name: '',
        phone: '', 
        password: ''
    });
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const navigate = useNavigate();

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setCustomerData(prevState => ({
            ...prevState,
            [name]: value
        }));
    };

    const handleRegister = async (e) => {
        e.preventDefault();

        if (!customerData.name || !customerData.phone || !customerData.password) {
            setMessage('لطفا تمامی فیلدها را پر کنید.');
            return;
        }

        setLoading(true);
        setMessage('');

        try {
            const response = await axios.post('http://176.120.17.181:9200/api/customer/register', customerData);
            setMessage('ثبت‌نام با موفقیت انجام شد!');
            console.log('Customer registration successful:', response.data);
            navigate('/user/login'); // مسیر هدایت به روز شده است
        } catch (error) {
            if (error.response && error.response.data && error.response.data.message) {
                setMessage(error.response.data.message);
            } else {
                setMessage('خطا در ثبت‌نام. لطفا دوباره تلاش کنید.');
            }
            console.error('Customer registration failed:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card">
                <div className="auth-header">
                    <h2>ثبت‌نام مشتری</h2>
                </div>
                <form onSubmit={handleRegister}>
                    <div className="form-group">
                        <label htmlFor="name">نام کامل:</label>
                        <input
                            type="text"
                            id="name"
                            name="name"
                            value={customerData.name}
                            onChange={handleInputChange}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label htmlFor="phone">شماره تلفن:</label>
                        <input
                            type="tel"
                            id="phone"
                            name="phone"
                            value={customerData.phone}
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
                            value={customerData.password}
                            onChange={handleInputChange}
                            required
                        />
                    </div>
                    {message && <div className={`message ${loading ? 'loading-message' : 'error-message'}`}>{message}</div>}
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

export default CustomerRegisterPage;

