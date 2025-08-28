// src/pages/Customer/HomePage.js

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import '../../styles/HomePage.css';

const HomePage = () => {
  const [salons, setSalons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const apiBaseUrl = 'http://176.120.17.181:9200';

  useEffect(() => {
    const fetchSalons = async () => {
      try {
        const response = await fetch(`${apiBaseUrl}/api/salons`);
        if (!response.ok) {
          throw new Error('Failed to fetch salons');
        }
        const data = await response.json();
        setSalons(data);
      } catch (err) {
        setError('خطا در دریافت لیست سالن‌ها. لطفاً دوباره تلاش کنید.');
      } finally {
        setLoading(false);
      }
    };
    fetchSalons();
  }, []);

  if (loading) {
    return <div className="loading-message">در حال بارگذاری لیست سالن‌ها...</div>;
  }

  if (error) {
    return <div className="error-message">{error}</div>;
  }

  return (
    <div className="home-page-container">
      <h2>سالن‌های زیبایی</h2>
      <div className="salons-list">
        {salons.length === 0 ? (
          <p>هیچ سالنی در حال حاضر ثبت نشده است.</p>
        ) : (
          salons.map((salon) => (
            <div key={salon.id} className="salon-card">
              <Link to={`/salon/${salon.id}`} className="salon-link">
                <h3>{salon.name}</h3>
              </Link>
              <p>شماره تماس: {salon.phone}</p>
              <p>خدمات: {salon.Services.length} مورد</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default HomePage;
