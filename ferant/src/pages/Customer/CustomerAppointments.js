// src/pages/Customer/CustomerAppointments.js

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../../styles/Customer.css';

const CustomerAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const apiBaseUrl = 'http://176.120.17.181:9200';
  const userToken = localStorage.getItem('token');

  useEffect(() => {
    if (!userToken) {
      navigate('/auth');
      return;
    }
    const fetchAppointments = async () => {
      try {
        const response = await fetch(`${apiBaseUrl}/api/bookings/user`, {
          headers: { 'Authorization': `Bearer ${userToken}` },
        });
        if (response.status === 401) {
          localStorage.removeItem('token');
          navigate('/auth');
          return;
        }
        if (!response.ok) {
          throw new Error('Failed to fetch appointments');
        }
        const data = await response.json();
        setAppointments(data);
      } catch (err) {
        setError('خطا در دریافت لیست رزروها.');
      } finally {
        setLoading(false);
      }
    };
    fetchAppointments();
  }, [userToken, navigate]);

  if (loading) return <div className="loading-message">در حال بارگذاری رزروها...</div>;
  if (error) return <div className="error-message">{error}</div>;

  return (
    <div className="customer-appointments-container">
      <h2>رزروهای من</h2>
      {appointments.length === 0 ? (
        <p>شما هیچ رزروی ثبت نکرده‌اید.</p>
      ) : (
        <ul>
          {appointments.map((booking) => (
            <li key={booking.id} className="appointment-card">
              <p>سالن: {booking.salon.name}</p>
              <p>خدمت: {booking.service.name}</p>
              <p>تاریخ: {new Date(booking.date).toLocaleDateString()}</p>
              <p>وضعیت: {booking.status}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default CustomerAppointments;
