// src/pages/Customer/SalonDetails.js

import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import '../../styles/SalonDetails.css';

const SalonDetails = () => {
  const { id } = useParams();
  const [salon, setSalon] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const apiBaseUrl = 'http://176.120.17.181:9200';

  useEffect(() => {
    const fetchSalonDetails = async () => {
      try {
        const response = await fetch(`${apiBaseUrl}/api/salons/${id}`);
        if (!response.ok) {
          throw new Error('Failed to fetch salon details');
        }
        const data = await response.json();
        setSalon(data);
      } catch (err) {
        setError('خطا در دریافت جزئیات سالن.');
      } finally {
        setLoading(false);
      }
    };
    fetchSalonDetails();
  }, [id]);

  if (loading) {
    return <div className="loading-message">در حال بارگذاری جزئیات سالن...</div>;
  }

  if (error) {
    return <div className="error-message">{error}</div>;
  }

  if (!salon) {
    return <div className="not-found-message">سالنی با این شناسه یافت نشد.</div>;
  }

  return (
    <div className="salon-details-container">
      <Link to="/" className="back-link">
        بازگشت به صفحه اصلی
      </Link>
      <h2>{salon.name}</h2>
      <p>شماره تماس: {salon.phone}</p>
      <p>آدرس: {salon.address || 'ثبت نشده'}</p>

      {/* Services Section */}
      <div className="details-section">
        <h3>خدمات</h3>
        {salon.Services.length > 0 ? (
          <ul>
            {salon.Services.map((service) => (
              <li key={service.id}>
                {service.name} - {service.price} تومان - {service.duration} دقیقه
              </li>
            ))}
          </ul>
        ) : (
          <p>هیچ خدمتی برای این سالن ثبت نشده است.</p>
        )}
      </div>

      {/* Staff Section */}
      <div className="details-section">
        <h3>کارکنان</h3>
        {salon.Staffs.length > 0 ? (
          <ul>
            {salon.Staffs.map((staff) => (
              <li key={staff.id}>
                {staff.name} ({staff.role})
              </li>
            ))}
          </ul>
        ) : (
          <p>هیچ کارمندی برای این سالن ثبت نشده است.</p>
        )}
      </div>

      <Link to={`/book-now/${salon.id}`} className="book-button">
        رزرو وقت
      </Link>
    </div>
  );
};

export default SalonDetails;
