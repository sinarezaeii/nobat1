// src/pages/SuperAdmin/SuperAdminPanel.js

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
// import '../../styles/AdminDashboard.css';

// URL پایه API
const API_BASE_URL = 'http://176.120.17.181:9200';

const SuperAdminPanel = () => {
    // State ها برای مدیریت داده‌ها، وضعیت بارگذاری و پیام‌ها
    const [salons, setSalons] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        // بررسی وجود توکن
        const token = localStorage.getItem('superAdminToken');
        if (!token) {
            setError('شما به این صفحه دسترسی ندارید. لطفاً با حساب سوپرادمین وارد شوید.');
            setLoading(false);
            navigate('/superadmin-login'); // هدایت به صفحه ورود
            return;
        }
        
        fetchSalons(token);
    }, [navigate]);

    // تابع برای دریافت لیست سالن‌ها
    const fetchSalons = async (token) => {
        setLoading(true);
        try {
            const response = await axios.get(`${API_BASE_URL}/api/superadmin/salons`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            setSalons(response.data);
            setError('');
        } catch (err) {
            setError(err.response?.data?.message || 'خطا در دریافت لیست سالن‌ها.');
        } finally {
            setLoading(false);
        }
    };

    // تابع برای به‌روزرسانی وضعیت پرداخت سالن
    const handleUpdatePaidStatus = async (salonId, isPaid) => {
        const token = localStorage.getItem('superAdminToken');
        if (!token) return;

        try {
            await axios.put(`${API_BASE_URL}/api/superadmin/salons/${salonId}/is-paid`, 
                { isPaid },
                {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                }
            );
            setMessage('وضعیت پرداخت با موفقیت به‌روزرسانی شد.');
            // Refresh the list
            fetchSalons(token);
        } catch (err) {
            setMessage(err.response?.data?.message || 'خطا در به‌روزرسانی وضعیت پرداخت.');
        }
    };
    
    // تابع برای به‌روزرسانی دسترسی‌های سالن
    const handleUpdatePermissions = async (salonId, currentPermissions) => {
        const token = localStorage.getItem('superAdminToken');
        if (!token) return;

        // منطق برای تغییر دسترسی رزرو
        const newPermissionsArray = currentPermissions.split(',').map(p => p.trim());
        const bookingPermissionIndex = newPermissionsArray.indexOf('booking_management');
        let newPermissions = '';

        if (bookingPermissionIndex > -1) {
            // Remove the permission
            newPermissionsArray.splice(bookingPermissionIndex, 1);
        } else {
            // Add the permission
            newPermissionsArray.push('booking_management');
        }
        newPermissions = newPermissionsArray.join(',');
        
        try {
            await axios.put(`${API_BASE_URL}/api/superadmin/salons/${salonId}/permissions`, 
                { permissions: newPermissions },
                {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                }
            );
            setMessage('دسترسی‌ها با موفقیت به‌روزرسانی شدند.');
            fetchSalons(token);
        } catch (err) {
            setMessage(err.response?.data?.message || 'خطا در به‌روزرسانی دسترسی‌ها.');
        }
    };


    if (loading) return <div className="loading-message">در حال بارگذاری...</div>;
    if (error) return <div className="error-message">{error}</div>;

    return (
        <div className="super-admin-panel-container">
            <h2>پنل مدیریت سوپرادمین</h2>
            {message && <p className="success-message">{message}</p>}
            <div className="salons-list-table">
                <table>
                    <thead>
                        <tr>
                            <th>نام سالن</th>
                            <th>شماره تماس</th>
                            <th>وضعیت پرداخت</th>
                            <th>دسترسی‌ها</th>
                            <th>عملیات</th>
                        </tr>
                    </thead>
                    <tbody>
                        {salons.length > 0 ? (
                            salons.map(salon => (
                                <tr key={salon.id}>
                                    <td>{salon.name}</td>
                                    <td>{salon.phone}</td>
                                    <td>{salon.isPaid ? 'پرداخت شده' : 'پرداخت نشده'}</td>
                                    <td>{salon.permissions}</td>
                                    <td>
                                        <div className="action-buttons">
                                            <button 
                                                onClick={() => handleUpdatePaidStatus(salon.id, !salon.isPaid)}
                                                className={`action-btn ${salon.isPaid ? 'reject-btn' : 'confirm-btn'}`}
                                            >
                                                {salon.isPaid ? 'لغو پرداخت' : 'تغییر به پرداخت شده'}
                                            </button>
                                            <button 
                                                onClick={() => handleUpdatePermissions(salon.id, salon.permissions)}
                                                className={`action-btn ${salon.permissions.includes('booking') ? 'reject-btn' : 'confirm-btn'}`}
                                            >
                                                {salon.permissions.includes('booking') ? 'لغو دسترسی رزرو' : 'اعطای دسترسی رزرو'}
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="5">هیچ سالنی یافت نشد.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default SuperAdminPanel;
