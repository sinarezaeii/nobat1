// src/pages/Customer/BookingForm.js

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import '../../styles/BookingForm.css';

const BookingForm = () => {
    const { salonName } = useParams();
    const navigate = useNavigate();
    const [salon, setSalon] = useState(null);
    const [selectedService, setSelectedService] = useState('');
    const [selectedStaff, setSelectedStaff] = useState('');
    const [date, setDate] = useState('');
    const [time, setTime] = useState('');
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchSalonDetails = async () => {
            setLoading(true);
            try {
                const response = await fetch(`http://176.120.17.181:9200/api/salon/${salonName}`);
                const data = await response.json();
                if (response.ok) {
                    setSalon(data);
                } else {
                    setMessage(data.message || 'خطا در دریافت اطلاعات سالن.');
                }
            } catch (err) {
                setMessage('خطا در ارتباط با سرور.');
            }
            setLoading(false);
        };
        fetchSalonDetails();
    }, [salonName]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');

        const token = localStorage.getItem('userToken');
        if (!token) {
            setMessage('لطفاً ابتدا وارد حساب کاربری خود شوید.');
            return;
        }

        if (!selectedService || !selectedStaff || !date || !time) {
            setMessage('لطفاً تمام فیلدها را پر کنید.');
            return;
        }

        try {
            const response = await fetch('http://176.120.17.181:9200/api/bookings/book', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    salonId: salon.id,
                    serviceId: Number(selectedService),
                    staffId: Number(selectedStaff),
                    date,
                    time
                })
            });

            const data = await response.json();
            if (response.ok) {
                setMessage('نوبت شما با موفقیت ثبت شد!');
                navigate('/customer/bookings'); // هدایت به صفحه نوبت‌های مشتری
            } else {
                setMessage(data.message || 'خطا در ثبت نوبت.');
            }
        } catch (err) {
            setMessage('خطا در ارتباط با سرور.');
        }
    };

    if (loading) {
        return <div className="loading-container">در حال بارگذاری...</div>;
    }

    if (!salon) {
        return <div className="error-container">اطلاعات سالن یافت نشد.</div>;
    }

    return (
        <div className="booking-form-container">
            <h2>رزرو نوبت در سالن {salon.name}</h2>
            <form onSubmit={handleSubmit}>
                <div className="form-group">
                    <label>خدمت:</label>
                    <select
                        value={selectedService}
                        onChange={(e) => setSelectedService(e.target.value)}
                        required
                    >
                        <option value="">خدمت را انتخاب کنید</option>
                        {salon.Services.map(service => (
                            <option key={service.id} value={service.id}>
                                {service.name} ({service.price} تومان - {service.duration} دقیقه)
                            </option>
                        ))}
                    </select>
                </div>

                <div className="form-group">
                    <label>کارمند:</label>
                    <select
                        value={selectedStaff}
                        onChange={(e) => setSelectedStaff(e.target.value)}
                        required
                    >
                        <option value="">کارمند را انتخاب کنید</option>
                        {salon.Staffs.map(staff => (
                            <option key={staff.id} value={staff.id}>
                                {staff.name}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="form-group">
                    <label>تاریخ:</label>
                    <input
                        type="date"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        required
                    />
                </div>

                <div className="form-group">
                    <label>ساعت:</label>
                    <input
                        type="time"
                        value={time}
                        onChange={(e) => setTime(e.target.value)}
                        required
                    />
                </div>

                {message && <p className="form-message">{message}</p>}
                
                <button type="submit" className="submit-btn">رزرو نوبت</button>
            </form>
        </div>
    );
};

export default BookingForm;
