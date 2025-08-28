import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import '../../styles/Header.css';

const Header = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const role = localStorage.getItem('role');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('salonToken');
    navigate('/auth');
  };

  return (
    <header className="main-header">
      <nav>
        <Link to="/">صفحه اصلی</Link>
        {token ? (
          <>
            {role === 'customer' && (
              <Link to="/customer/appointments">نوبت‌های من</Link>
            )}
            {role === 'admin' && (
              <Link to="/admin/dashboard">داشبورد ادمین</Link>
            )}
            <button onClick={handleLogout}>خروج</button>
          </>
        ) : (
          <Link to="/auth">ورود/ثبت‌نام</Link>
        )}
      </nav>
    </header>
  );
};

export default Header;
