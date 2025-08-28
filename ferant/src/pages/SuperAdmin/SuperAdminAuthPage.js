// SuperAdminAuthPage.js

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Link } from 'react-router-dom';

const API_BASE_URL = 'http://176.120.17.181:9200';

const SuperAdminAuthPage = () => {
  // State variables for form inputs and UI messages
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Function to handle form submission
  const handleLogin = async (e) => {
    e.preventDefault();
    setMessage('');
    setLoading(true);

    try {
      const response = await axios.post(`${API_BASE_URL}/api/superadmin/login`, {
        username,
        password,
      });

      if (response.status === 200) {
        // On successful login, save the token and redirect
        localStorage.setItem('superAdminToken', response.data.token);
        setMessage('ورود موفقیت‌آمیز بود!');
        // Redirect to a super admin dashboard page
        navigate('/superadmin-panel');
      }
    } catch (error) {
      console.error('Login failed:', error);
      setMessage(error.response?.data?.message || 'نام کاربری یا رمز عبور نامعتبر است.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-xl shadow-md border border-gray-200">
        <h2 className="text-3xl font-bold text-center text-gray-800">ورود سوپر ادمین</h2>
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label htmlFor="username" className="block text-sm font-medium text-gray-700">
              نام کاربری:
            </label>
            <input
              id="username"
              name="username"
              type="text"
              required
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="superadmin"
            />
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700">
              رمز عبور:
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="superadmin123"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors duration-200"
          >
            {loading ? 'در حال ورود...' : 'ورود'}
          </button>
        </form>
        {message && (
          <div className={`mt-4 text-center ${message.includes('موفق') ? 'text-green-600' : 'text-red-600'}`}>
            {message}
          </div>
        )}
        <div className="text-center text-gray-500 text-sm mt-4">
          <p>
            نام کاربری و رمز عبور پیش‌فرض: `superadmin` و `superadmin123`
            <br />
            این مقادیر در فایل `index.js` قابل تغییر هستند.
          </p>
        </div>
      </div>
    </div>
  );
};

export default SuperAdminAuthPage;

