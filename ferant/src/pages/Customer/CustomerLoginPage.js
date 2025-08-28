import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

const CustomerLoginPage = () => {
    // State to hold form data (phone and password)
    const [loginData, setLoginData] = useState({ phone: '', password: '' });
    // State for loading indicator
    const [loading, setLoading] = useState(false);
    // State for user-facing messages (errors or success)
    const [message, setMessage] = useState('');
    const navigate = useNavigate();

    // Updates state whenever a form field changes
    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setLoginData(prevState => ({ ...prevState, [name]: value }));
    };

    // Handles the form submission
    const handleLogin = async (e) => {
        e.preventDefault();

        // Basic validation
        if (!loginData.phone || !loginData.password) {
            setMessage('لطفا شماره تلفن و رمز عبور را وارد کنید.');
            return;
        }

        setLoading(true);
        setMessage('');

        try {
            // Send login request to the correct API endpoint
            const response = await axios.post('http://176.120.17.181:9200/api/login', loginData);
            
            // On success, save the token and user data to localStorage
            localStorage.setItem('userToken', response.data.token);
            localStorage.setItem('userData', JSON.stringify(response.data.user)); // Storing user data is crucial
            
            setMessage('ورود موفقیت‌آمیز بود!');
            
            // Navigate to a relevant page after a short delay
            setTimeout(() => {
                navigate('/my-bookings'); 
            }, 1000);

        } catch (error) {
            // Handle errors from the server or network issues
            if (error.response && error.response.data && error.response.data.message) {
                setMessage(error.response.data.message);
            } else {
                setMessage('خطا در ورود. لطفاً اتصال اینترنت خود را بررسی کنید.');
            }
        } finally {
            // Ensure loading indicator is turned off
            setLoading(false);
        }
    };

    return (
        <div className="auth-page-container">
            <div className="form-container">
                <h2>ورود مشتری</h2>
                <form onSubmit={handleLogin} noValidate>
                    <div className="form-group">
                        <label htmlFor="phone">شماره تلفن</label>
                        <input
                            type="tel"
                            id="phone"
                            name="phone"
                            className="form-input"
                            value={loginData.phone}
                            onChange={handleInputChange}
                            required
                            placeholder="مثال: 09123456789"
                        />
                    </div>
                    <div className="form-group">
                        <label htmlFor="password">رمز عبور</label>
                        <input
                            type="password"
                            id="password"
                            name="password"
                            className="form-input"
                            value={loginData.password}
                            onChange={handleInputChange}
                            required
                        />
                    </div>

                    {/* Display message based on its content */}
                    {message && (
                         <div className={`message ${message.includes('موفق') ? 'message--success' : 'message--error'}`}>
                            {message}
                         </div>
                    )}
                    
                    <button type="submit" className="btn btn--primary" disabled={loading}>
                        {loading ? 'در حال ورود...' : 'ورود'}
                    </button>
                    
                    <p className="auth-link">
                        هنوز حساب کاربری ندارید؟ <Link to="/register">ثبت‌نام کنید</Link>
                    </p>
                </form>
            </div>
        </div>
    );
};

export default CustomerLoginPage;