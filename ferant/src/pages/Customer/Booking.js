// src/pages/Customer/Booking.js

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import '../../styles/Booking.css';

const Booking = () => {
    // تغییر پارامتر به salonName برای هماهنگی با App.js
    const { salonName } = useParams();
    const navigate = useNavigate();
    const [salon, setSalon] = useState(null);
    const [selectedDate, setSelectedDate] = useState('');
    const [selectedService, setSelectedService] = useState('');
    const [selectedStaff, setSelectedStaff] = useState('');
    const [loading, setLoading] = useState(true);
    const [bookingLoading, setBookingLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const apiBaseUrl = 'http://176.120.17.181:9200';
    const userToken = localStorage.getItem('userToken');

    useEffect(() => {
        if (!userToken) {
            setError('برای رزرو وقت باید وارد شوید.');
            setLoading(false);
            return;
        }

        const fetchSalonDetails = async () => {
            try {
                // تغییر آدرس درخواست به api/salon/salonName برای هماهنگی
                const response = await fetch(`${apiBaseUrl}/api/salon/${salonName}`);
                if (!response.ok) {
                    throw new Error('Failed to fetch salon details');
                }
                const data = await response.json();
                setSalon(data);
                setLoading(false);
            } catch (err) {
                setError('خطا در دریافت اطلاعات سالن.');
                setLoading(false);
            }
        };
        fetchSalonDetails();
    }, [salonName, userToken]);

    const handleBooking = async (e) => {
        e.preventDefault();
        setBookingLoading(true);
        setError('');
        setSuccess('');

        const bookingData = {
            salonId: salon.id,
            serviceId: parseInt(selectedService),
            staffId: parseInt(selectedStaff),
            date: selectedDate,
            // Assuming time is also needed
        };

        try {
            const response = await fetch(`${apiBaseUrl}/api/bookings`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${userToken}`
                },
                body: JSON.stringify(bookingData)
            });

            const data = await response.json();
            if (response.ok) {
                setSuccess('رزرو با موفقیت انجام شد!');
                setTimeout(() => navigate('/user/bookings'), 2000);
            } else {
                setError(data.message || 'خطا در رزرو نوبت.');
            }
        } catch (err) {
            setError('خطا در ارتباط با سرور.');
        } finally {
            setBookingLoading(false);
        }
    };

    if (loading) {
        return <div className="loading-message">در حال بارگذاری...</div>;
    }

    if (error) {
        return <div>خطا: {error}</div>;
    }

    if (!salon) return <div>سالن مورد نظر یافت نشد.</div>;

    return (
        <div className="booking-container">
            <h2>رزرو در {salon.name}</h2>
            <form onSubmit={handleBooking} className="booking-form">
                <label htmlFor="date">تاریخ:</label>
                <input type="date" id="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} required />

                <label htmlFor="service">خدمت مورد نظر:</label>
                <select id="service" value={selectedService} onChange={(e) => setSelectedService(e.target.value)} required>
                    <option value="">انتخاب کنید</option>
                    {salon.Services.map((service) => (
                        <option key={service.id} value={service.id}>
                            {service.name} ({service.price} تومان)
                        </option>
                    ))}
                </select>

                <label htmlFor="staff">کارمند مورد نظر:</label>
                <select id="staff" value={selectedStaff} onChange={(e) => setSelectedStaff(e.target.value)} required>
                    <option value="">انتخاب کنید</option>
                    {salon.Staffs.map((staff) => (
                        <option key={staff.id} value={staff.id}>
                            {staff.name}
                        </option>
                    ))}
                </select>

                <button type="submit" disabled={bookingLoading}>
                    {bookingLoading ? 'در حال رزرو...' : 'تأیید و رزرو'}
                </button>
            </form>
            {success && <p className="success-message">{success}</p>}
            {error && <p className="error-message">{error}</p>}
        </div>
    );
};

export default Booking;
