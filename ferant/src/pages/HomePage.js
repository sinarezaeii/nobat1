// src/pages/HomePage.js

import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import '../styles/HomePage.css';

const HomePage = () => {
    const [isLoggedIn, setIsLoggedIn] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem('userToken');
        if (token) {
            setIsLoggedIn(true);
        } else {
            setIsLoggedIn(false);
        }
    }, []);

    return (
        <div className="home-container">
            <h2>به سیستم رزرو آنلاین سالن خوش آمدید</h2>
            <p>لطفا نقش خود را انتخاب کنید:</p>
            <div className="options-container">
                {isLoggedIn ? (
                    <>
                        {/* لینک‌های موجود برای مشتری وارد شده */}
                        <Link to="/salons" className="option-button">
                            جستجوی سالن‌ها
                        </Link>
                        <Link to="/customer/bookings" className="option-button">
                            نوبت‌های من
                        </Link>
                        {/* لینک جدید برای کیف پول مشتری */}
                        <Link to="/user/wallet" className="option-button">
                            کیف پول من
                        </Link>
                    </>
                ) : (
                    <>
                        {/* لینک‌ها برای کاربر مهمان */}
                        <Link to="/salons" className="option-button">
                            مشتری هستم
                        </Link>
                        <Link to="/salon-login" className="option-button">
                            مدیریت سالن
                        </Link>
                    </>
                )}
            </div>
        </div>
    );
};

export default HomePage;

