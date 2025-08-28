// src/pages/SalonAdmin/AdminSettlement.js

import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import '../../styles/Admin.css';

const AdminSettlement = () => {
  const [settlements, setSettlements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  const apiBaseUrl = 'http://176.120.17.181:9200';
  const salonToken = localStorage.getItem('salonToken');

  useEffect(() => {
    if (!salonToken) {
      navigate('/salon-login');
      return;
    }
    fetchSettlements();
  }, [salonToken, navigate]);

  const fetchSettlements = async () => {
    try {
      const response = await fetch(`${apiBaseUrl}/api/admin/settlement`, {
        headers: { 'Authorization': `Bearer ${salonToken}` }, // اصلاح شد
      });
      if (response.status === 401) {
        localStorage.removeItem('salonToken');
        navigate('/salon-login');
        return;
      }
      if (!response.ok) {
        throw new Error('Failed to fetch settlements');
      }
      const data = await response.json();
      setSettlements(data);
    } catch (err) {
      setError('خطا در دریافت لیست تسویه حساب‌ها.');
    } finally {
      setLoading(false);
    }
  };

  const handleSettle = async () => {
    try {
      const response = await fetch(`${apiBaseUrl}/api/admin/settlement`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${salonToken}` }, // اصلاح شد
      });
      if (!response.ok) {
        throw new Error('Failed to process settlement');
      }
      const data = await response.json();
      setMessage(`تسویه حساب با موفقیت انجام شد. مبلغ: ${data.total} تومان`);
      fetchSettlements(); // Refresh the list
    } catch (err) {
      setError('خطا در انجام تسویه حساب.');
    }
  };

  if (loading) return <div className="loading-message">در حال بارگذاری...</div>;
  if (error) return <div className="error-message">{error}</div>;

  return (
    <div className="admin-container">
      <h2>تسویه حساب</h2>
      <Link to="/admin/dashboard" className="back-link">
        بازگشت به داشبورد
      </Link>
      
      {message && <p className="success-message">{message}</p>}

      <div className="list-section">
        <h3>تسویه حساب‌های در حال انتظار</h3>
        {settlements.length === 0 ? (
          <p>هیچ تسویه حساب در حال انتظاری وجود ندارد.</p>
        ) : (
          <ul>
            {settlements.map((settlement) => (
              <li key={settlement.id}>
                تاریخ: {new Date(settlement.scheduledAt).toLocaleDateString()} - مبلغ: {settlement.amount} تومان - وضعیت: {settlement.status}
              </li>
            ))}
          </ul>
        )}
        <button onClick={handleSettle}>تسویه حساب</button>
      </div>
    </div>
  );
};

export default AdminSettlement;