// src/pages/SalonAdmin/AdminLayout.js
import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';

// Note: No CSS import is needed here as it's handled globally in App.js

const AdminLayout = () => {
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.removeItem('salonToken');
        navigate('/salon-login');
    };

    return (
        <div className="admin-dashboard-container">
            <header className="admin-header">
                <h1>داشبورد مدیریت سالن</h1>
                <nav className="admin-nav">
                    <NavLink to="/admin/dashboard">داشبورد</NavLink>
                    <NavLink to="/admin/bookings">نوبت‌ها</NavLink>
                    <NavLink to="/admin/services">خدمات</NavLink>
                    <NavLink to="/admin/staff">کارکنان</NavLink>
                    <NavLink to="/admin/marketing">بازاریابی</NavLink>
                    <NavLink to="/admin/settlement">تسویه حساب</NavLink>
                </nav>
                <button onClick={handleLogout} className="logout-btn">خروج</button>
            </header>

            <main className="admin-main">
                {/* Child components (e.g., AdminDashboard, AdminBookings) render here */}
                <Outlet />
            </main>
        </div>
    );
};

export default AdminLayout;