// src/pages/SalonAdmin/ManageServices.js

import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import '../../styles/Admin.css';

const ManageServices = () => {
  const [services, setServices] = useState([]);
  const [newService, setNewService] = useState({ name: '', price: '', duration: '' });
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
    fetchServices();
  }, [salonToken, navigate]);

  const fetchServices = async () => {
    try {
      const response = await fetch(`${apiBaseUrl}/api/salon/services`, {
        headers: { 'Authorization': `Bearer ${salonToken}` }, // اصلاح شد
      });
      if (!response.ok) {
        throw new Error('Failed to fetch services');
      }
      const data = await response.json();
      setServices(data);
    } catch (err) {
      setError('خطا در دریافت خدمات.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddService = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(`${apiBaseUrl}/api/salon/services`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${salonToken}`, // اصلاح شد
        },
        body: JSON.stringify({
          name: newService.name,
          price: parseInt(newService.price),
          duration: parseInt(newService.duration)
        }),
      });
      if (!response.ok) {
        throw new Error('Failed to add service');
      }
      const data = await response.json();
      setServices([...services, data]);
      setNewService({ name: '', price: '', duration: '' });
      setMessage('خدمت جدید با موفقیت اضافه شد.');
    } catch (err) {
      setError('خطا در اضافه کردن خدمت.');
    }
  };

  if (loading) return <div className="loading-message">در حال بارگذاری...</div>;
  if (error) return <div className="error-message">{error}</div>;

  return (
    <div className="admin-container">
      <h2>مدیریت خدمات</h2>
      <Link to="/admin/dashboard" className="back-link">
        بازگشت به داشبورد
      </Link>
      
      {message && <p className="success-message">{message}</p>}

      <div className="form-section">
        <h3>اضافه کردن خدمت جدید</h3>
        <form onSubmit={handleAddService}>
          <input
            type="text"
            placeholder="نام خدمت"
            value={newService.name}
            onChange={(e) => setNewService({ ...newService, name: e.target.value })}
            required
          />
          <input
            type="number"
            placeholder="قیمت"
            value={newService.price}
            onChange={(e) => setNewService({ ...newService, price: e.target.value })}
            required
          />
          <input
            type="number"
            placeholder="مدت زمان (دقیقه)"
            value={newService.duration}
            onChange={(e) => setNewService({ ...newService, duration: e.target.value })}
            required
          />
          <button type="submit">اضافه کردن</button>
        </form>
      </div>

      <div className="list-section">
        <h3>لیست خدمات</h3>
        <ul>
          {services.map((service) => (
            <li key={service.id}>
              {service.name} - {service.price} تومان - {service.duration} دقیقه
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default ManageServices;