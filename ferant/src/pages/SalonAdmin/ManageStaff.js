// src/pages/SalonAdmin/ManageStaff.js

import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import '../../styles/Admin.css';

const ManageStaff = () => {
  const [staffList, setStaffList] = useState([]);
  const [newStaff, setNewStaff] = useState({ name: '', role: '' });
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
    fetchStaff();
  }, [salonToken, navigate]);

  const fetchStaff = async () => {
    try {
      const response = await fetch(`${apiBaseUrl}/api/staff`, {
        headers: { 'Authorization': `Bearer ${salonToken}` }, // اصلاح شد
      });
      if (!response.ok) {
        throw new Error('Failed to fetch staff');
      }
      const data = await response.json();
      setStaffList(data);
    } catch (err) {
      setError('خطا در دریافت لیست کارکنان.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddStaff = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(`${apiBaseUrl}/api/staff`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${salonToken}`, // اصلاح شد
        },
        body: JSON.stringify(newStaff),
      });
      if (!response.ok) {
        throw new Error('Failed to add staff');
      }
      const data = await response.json();
      setStaffList([...staffList, data]);
      setNewStaff({ name: '', role: '' });
      setMessage('کارمند جدید با موفقیت اضافه شد.');
    } catch (err) {
      setError('خطا در اضافه کردن کارمند.');
    }
  };

  if (loading) return <div className="loading-message">در حال بارگذاری...</div>;
  if (error) return <div className="error-message">{error}</div>;

  return (
    <div className="admin-container">
      <h2>مدیریت کارکنان</h2>
      <Link to="/admin/dashboard" className="back-link">
        بازگشت به داشبورد
      </Link>
      
      {message && <p className="success-message">{message}</p>}

      <div className="form-section">
        <h3>اضافه کردن کارمند جدید</h3>
        <form onSubmit={handleAddStaff}>
          <input
            type="text"
            placeholder="نام کارمند"
            value={newStaff.name}
            onChange={(e) => setNewStaff({ ...newStaff, name: e.target.value })}
            required
          />
          <input
            type="text"
            placeholder="نقش (مثلا: آرایشگر)"
            value={newStaff.role}
            onChange={(e) => setNewStaff({ ...newStaff, role: e.target.value })}
            required
          />
          <button type="submit">اضافه کردن</button>
        </form>
      </div>

      <div className="list-section">
        <h3>لیست کارکنان</h3>
        <ul>
          {staffList.map((staff) => (
            <li key={staff.id}>
              {staff.name} ({staff.role})
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default ManageStaff;