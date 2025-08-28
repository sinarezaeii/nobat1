// src/SalonDashboard.js

import React, { useState, useEffect } from 'react';
import './SalonDashboard.css'; // فایل CSS برای استایل‌دهی

const SalonDashboard = () => {
  const [services, setServices] = useState([]);
  const [staff, setStaff] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const apiBaseUrl = 'http://176.120.17.181:9200';
  const salonToken = localStorage.getItem('salonToken');

  useEffect(() => {
    if (!salonToken) {
      setError('شما وارد حساب سالن خود نشده‌اید.');
      setLoading(false);
      return;
    }
    fetchDashboardData();
  }, [salonToken]);

  const fetchDashboardData = async () => {
    setLoading(true);
    setError('');
    try {
      const servicesResponse = await fetch(`${apiBaseUrl}/api/salon/services`, {
        headers: { 'x-salon-token': salonToken },
      });
      const staffResponse = await fetch(`${apiBaseUrl}/api/staff`, {
        headers: { 'x-salon-token': salonToken },
      });
      const bookingsResponse = await fetch(`${apiBaseUrl}/api/admin/bookings`, {
        headers: { 'x-salon-token': salonToken },
      });

      const servicesData = await servicesResponse.json();
      const staffData = await staffResponse.json();
      const bookingsData = await bookingsResponse.json();

      setServices(servicesData);
      setStaff(staffData);
      setBookings(bookingsData);
    } catch (err) {
      setError('خطا در دریافت اطلاعات داشبورد.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>در حال بارگذاری...</div>;
  if (error) return <div>خطا: {error}</div>;

  return (
    <div className="dashboard-container">
      <h2>داشبورد مدیریت سالن</h2>
      <button onClick={fetchDashboardData} className="refresh-button">
        بارگذاری مجدد
      </button>

      {/* بخش خدمات */}
      <div className="dashboard-section">
        <h3>خدمات</h3>
        <ul>
          {services.map((s) => (
            <li key={s.id}>
              {s.name} - {s.price} تومان - {s.duration} دقیقه
            </li>
          ))}
        </ul>
      </div>

      {/* بخش کارکنان */}
      <div className="dashboard-section">
        <h3>کارکنان</h3>
        <ul>
          {staff.map((s) => (
            <li key={s.id}>
              {s.name} ({s.role})
            </li>
          ))}
        </ul>
      </div>

      {/* بخش رزروها */}
      <div className="dashboard-section">
        <h3>رزروها</h3>
        <ul>
          {bookings.map((b) => (
            <li key={b.id}>
              رزرو {b.date.split('T')[0]} - وضعیت: {b.status}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default SalonDashboard;
