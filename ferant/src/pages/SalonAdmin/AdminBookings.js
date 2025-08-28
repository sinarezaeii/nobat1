import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../../styles/AppointmentTable.css';
import axios from 'axios';

const AdminBookings = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const navigate = useNavigate();

    const fetchBookings = async () => {
        const token = localStorage.getItem('salonToken');
        if (!token) {
            setError('شما وارد حساب کاربری خود نشده‌اید.');
            navigate('/salon-login');
            return;
        }

        setLoading(true);
        try {
            const response = await axios.get('http://176.120.17.181:9200/api/salon/bookings', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            setBookings(response.data);
            setError('');
        } catch (err) {
            console.error("خطا در واکشی نوبت‌ها:", err);
            setError(err.response?.data?.message || 'خطا در دریافت نوبت‌ها.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBookings();
    }, []);

    const handleBookingAction = async (bookingId, action) => {
        setMessage('');
        const token = localStorage.getItem('salonToken');
        if (!token) {
            setMessage('شما وارد حساب کاربری خود نشده‌اید.');
            return;
        }

        try {
            const response = await axios.put(`http://176.120.17.181:9200/api/salon/bookings/${bookingId}`, {
                status: action.toUpperCase()
            }, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            setMessage(response.data.message);
            fetchBookings();
        } catch (err) {
            console.error(`خطا در ${action} نوبت:`, err);
            setMessage(err.response?.data?.message || `خطا در ${action} نوبت.`);
        }
    };

    if (loading) {
        return <div className="loading-message">در حال بارگذاری...</div>;
    }

    if (error) {
        return <div className="error-message">{error}</div>;
    }

    return (
        <div className="admin-bookings-container">
            <h2>مدیریت نوبت‌های ثبت شده</h2>
            {message && <p className="status-message">{message}</p>}
            {bookings.length === 0 ? (
                <p>هیچ نوبتی برای شما ثبت نشده است.</p>
            ) : (
                <table className="bookings-table">
                    <thead>
                        <tr>
                            <th>تاریخ</th>
                            <th>ساعت</th>
                            <th>نام مشتری</th>
                            <th>خدمت</th>
                            <th>وضعیت</th>
                            <th>عملیات</th>
                        </tr>
                    </thead>
                    <tbody>
                        {bookings.map(booking => (
                            <tr key={booking.id}>
                                <td>{new Date(booking.date).toLocaleDateString('fa-IR')}</td>
                                <td>{Math.floor(booking.startMin / 60)}:{booking.startMin % 60}</td>
                                <td>{booking.customer.name}</td>
                                <td>{booking.service.name}</td>
                                <td><span className={`status-${booking.status.toLowerCase()}`}>{booking.status}</span></td>
                                <td>
                                    {booking.status === 'PENDING' ? (
                                        <div className="action-buttons">
                                            <button
                                                onClick={() => handleBookingAction(booking.id, 'confirm')}
                                                className="confirm-btn"
                                            >
                                                تأیید
                                            </button>
                                            <button
                                                onClick={() => handleBookingAction(booking.id, 'reject')}
                                                className="reject-btn"
                                            >
                                                رد
                                            </button>
                                        </div>
                                    ) : (
                                        <span className="no-action">--</span>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
};

export default AdminBookings;
