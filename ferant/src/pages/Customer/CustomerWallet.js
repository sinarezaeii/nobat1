// src/pages/Customer/CustomerWallet.js

import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import '../../styles/Customer.css';

const CustomerWallet = () => {
  const [balance, setBalance] = useState(0);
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
    const fetchBalance = async () => {
      try {
        const response = await fetch(`${apiBaseUrl}/api/wallet`, {
          headers: { 'Authorization': `Bearer ${userToken}` },
        });
        if (response.status === 401) {
          localStorage.removeItem('token');
          navigate('/auth');
          return;
        }
        if (!response.ok) {
          throw new Error('Failed to fetch wallet balance');
        }
        const data = await response.json();
        setBalance(data.balance);
      } catch (err) {
        setError('خطا در دریافت موجودی کیف پول.');
      } finally {
        setLoading(false);
      }
    };
    fetchBalance();
  }, [userToken, navigate]);

  if (loading) return <div className="loading-message">در حال بارگذاری...</div>;
  if (error) return <div className="error-message">{error}</div>;

  return (
    <div className="customer-wallet-container">
      <h2>کیف پول من</h2>
      <p className="wallet-balance">موجودی: **{balance}** تومان</p>
      <div className="wallet-actions">
        <Link to="/" className="back-link">
          بازگشت به صفحه اصلی
        </Link>
      </div>
    </div>
  );
};

export default CustomerWallet;
