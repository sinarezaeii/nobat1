import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

const CustomerBookings = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const fetchBookings = useCallback(async () => {
        setLoading(true);
        const token = localStorage.getItem('userToken');
        // Retrieve user data from localStorage
        const userDataString = localStorage.getItem('userData');
        const userData = userDataString ? JSON.parse(userDataString) : null;

        // Check for both token and user ID
        if (!token || !userData?.id) {
            setError('اطلاعات کاربری برای واکشی نوبت‌ها یافت نشد. لطفاً دوباره وارد شوید.');
            setLoading(false);
            // Optional: redirect to login after a delay
            setTimeout(() => navigate('/login'), 2000);
            return;
        }

        try {
            // Use the correct API endpoint with the user's ID
            const response = await fetch(`http://176.120.17.181:9200/api/customers/${userData.id}/bookings`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            
            const data = await response.json();
            
            if (response.ok) {
                setBookings(data);
            } else {
                // Handle specific API errors
                if (response.status === 401 || response.status === 403) {
                     setError("دسترسی غیرمجاز. لطفا مجددا وارد شوید.");
                     localStorage.removeItem('userToken');
                     localStorage.removeItem('userData');
                     setTimeout(() => navigate('/login'), 2000);
                } else {
                    setError(data.message || 'خطایی در دریافت لیست نوبت‌ها رخ داد.');
                }
            }
        } catch (err) {
            setError('خطا در ارتباط با سرور. لطفاً اتصال خود را بررسی کنید.');
        } finally {
            setLoading(false);
        }
    }, [navigate]);

    useEffect(() => {
        fetchBookings();
    }, [fetchBookings]);

    // Helper to format time from minutes
    const formatTimeFromMinutes = (minutes) => {
        const h = Math.floor(minutes / 60);
        const m = minutes % 60;
        return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
    };

    // Helper to get a CSS class based on booking status
    const getStatusClass = (status) => {
        switch (status?.toUpperCase()) {
            case 'CONFIRMED': return 'status-confirmed';
            case 'CANCELLED': return 'status-cancelled';
            case 'PENDING':
            default: return 'status-pending';
        }
    };
    
    if (loading) return <div className="message message--loading">در حال بارگذاری لیست نوبت‌ها...</div>;

    return (
        <div className="page-container">
            <h2>نوبت‌های من</h2>
            {error && <div className="message message--error">{error}</div>}

            {!loading && !error && (
                <>
                    {bookings.length === 0 ? (
                        <div className="card" style={{ textAlign: 'center' }}>
                            <p>شما هیچ نوبت رزرو شده‌ای ندارید.</p>
                            <Link to="/salons" className="btn btn--primary" style={{ marginTop: '1rem', width: 'auto' }}>
                                مشاهده سالن‌ها و رزرو نوبت
                            </Link>
                        </div>
                    ) : (
                        <ul>
                            {bookings.map(booking => (
                                <li key={booking.id} className="card" style={{ marginBottom: '1rem' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
                                        <div>
                                            <p><strong>سالن:</strong> {booking.salon?.name || 'نامشخص'}</p>
                                            <p><strong>خدمت:</strong> {booking.service?.name || 'نامشخص'}</p>
                                        </div>
                                        <div>
                                            <p><strong>تاریخ:</strong> {new Date(booking.date).toLocaleDateString('fa-IR')}</p>
                                            <p><strong>ساعت:</strong> {formatTimeFromMinutes(booking.startMin)}</p>
                                        </div>
                                        <div style={{ alignSelf: 'center', textAlign: 'center' }}>
                                            <span className={`status ${getStatusClass(booking.status)}`}>
                                                {booking.status === "PENDING" ? "در انتظار تایید" : booking.status === "CONFIRMED" ? "تایید شده" : "لغو شده"}
                                            </span>
                                        </div>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </>
            )}
        </div>
    );
};

export default CustomerBookings;