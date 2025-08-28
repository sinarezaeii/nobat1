// src/pages/SalonDetailPage.js

import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import '../styles/SalonDetail.css';

const SalonDetailPage = () => {
  const { name } = useParams();
  const navigate = useNavigate();
  const [salon, setSalon] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchSalonDetails = async () => {
      setLoading(true);
      setError('');
      try {
        const response = await fetch(`http://176.120.17.181:9200/api/salon/${name}`);
        const data = await response.json();
        if (response.ok) {
          setSalon(data);
        } else {
          setError(data.message || 'خطا در دریافت اطلاعات سالن.');
        }
      } catch (err) {
        setError('خطا در ارتباط با سرور.');
      }
      setLoading(false);
    };

    fetchSalonDetails();
  }, [name]);

  const handleBookingClick = () => {
    navigate(`/customer/book/${salon.name}`);
  };

  if (loading) {
    return <div className="loading-container">در حال بارگذاری...</div>;
  }

  if (error) {
    return <div className="error-container">{error}</div>;
  }

  if (!salon) {
    return <div className="not-found-container">سالن مورد نظر یافت نشد.</div>;
  }

  return (
    <div className="salon-detail-container">
      <h2>اطلاعات سالن {salon.name}</h2>
      <p>شماره تماس: {salon.phone}</p>

      <div className="section">
        <h3>خدمات</h3>
        {salon.Services.length > 0 ? (
          <ul className="list-items">
            {salon.Services.map((service) => (
              <li key={service.id}>
                {service.name} - {service.price} تومان ({service.duration} دقیقه)
              </li>
            ))}
          </ul>
        ) : (
          <p>هیچ خدمتی ثبت نشده است.</p>
        )}
      </div>

      <div className="section">
        <h3>کارمندان</h3>
        {salon.Staffs.length > 0 ? (
          <ul className="list-items">
            {salon.Staffs.map((staff) => (
              <li key={staff.id}>
                {staff.name} ({staff.role})
              </li>
            ))}
          </ul>
        ) : (
          <p>هیچ کارمندی ثبت نشده است.</p>
        )}
      </div>

      <button className="book-now-btn" onClick={handleBookingClick}>
        رزرو نوبت
      </button>
    </div>
  );
};

export default SalonDetailPage;
