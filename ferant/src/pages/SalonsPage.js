// src/pages/SalonsPage.js
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import '../styles/SalonsPage.css';

const SalonsPage = () => {
  const [salons, setSalons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchSalons = async () => {
      setLoading(true);
      setError('');
      try {
        const response = await fetch('http://176.120.17.181:9200/api/salons');
        const data = await response.json();
        if (response.ok) {
          setSalons(data);
        } else {
          setError(data.message || 'خطا در دریافت لیست سالن‌ها.');
        }
      } catch (err) {
        setError('خطا در ارتباط با سرور.');
      }
      setLoading(false);
    };

    fetchSalons();
  }, []);

  if (loading) {
    return <div className="salons-loading-container">در حال بارگذاری...</div>;
  }

  if (error) {
    return <div className="salons-error-container">{error}</div>;
  }

  return (
    <div className="salons-page-container">
      <h2>لیست سالن‌ها</h2>
      {salons.length === 0 ? (
        <p>هیچ سالنی یافت نشد.</p>
      ) : (
        <div className="salons-list">
          {salons.map(salon => (
            <div key={salon.id} className="salon-card">
              <h3>{salon.name}</h3>
              <p>شماره تماس: {salon.phone}</p>
              <Link to={`/salon/${salon.name}`} className="salon-link">مشاهده اطلاعات و رزرو</Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SalonsPage;
