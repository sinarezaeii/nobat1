// src/pages/SalonAdmin/AdminDashboard.js (نسخه نهایی، کامل و جامع)

import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios'; // استفاده از axios برای مدیریت بهتر درخواست‌ها

// (اختیاری) اگر می‌خواهید از آیکون‌ها استفاده کنید، ابتدا پکیج آن را نصب کنید:
// npm install react-icons
import { FaUsers, FaTasks, FaDollarSign, FaChartLine } from 'react-icons/fa';

const AdminDashboard = () => {
  // State برای نگهداری داده‌های داشبورد
  const [dashboardData, setDashboardData] = useState(null);
  // State برای نمایش پیام در حال بارگذاری
  const [loading, setLoading] = useState(true);
  // State برای نمایش پیام خطا
  const [error, setError] = useState('');
  
  const navigate = useNavigate();

  // useCallback از ساخت مجدد این تابع در هر رندر جلوگیری می‌کند و کارایی را بهبود می‌بخشد
  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    setError(''); // پاک کردن خطاهای قبلی در هر بار تلاش مجدد
    const salonToken = localStorage.getItem('salonToken');

    // اگر توکن وجود نداشته باشد، کاربر به صفحه لاگین هدایت می‌شود
    if (!salonToken) {
      navigate('/salon-login');
      return;
    }

    try {
      // **مهم‌ترین بخش:** اتصال به آدرس API صحیح و کامل در بک‌اند
      const response = await axios.get('http://176.120.17.181:9200/api/admin/dashboard', {
        headers: {
          'Authorization': `Bearer ${salonToken}`, // ارسال توکن در هدر استاندارد
        },
      });

      // ذخیره داده‌های دریافت شده از سرور در state
      setDashboardData(response.data);

    } catch (err) {
      // مدیریت هوشمند خطاها
      if (err.response && (err.response.status === 401 || err.response.status === 403)) {
          // اگر خطای دسترسی یا توکن منقضی شده رخ دهد
          setError('نشست شما منقضی شده یا دسترسی ندارید. لطفاً دوباره وارد شوید.');
          localStorage.removeItem('salonToken'); // پاک کردن توکن نامعتبر
          setTimeout(() => navigate('/salon-login'), 2500);
      } else {
        // برای سایر خطاها (مانند خطای شبکه یا خطای 500 سرور)
        setError(err.response?.data?.message || 'خطا در دریافت اطلاعات داشبورد. لطفاً اتصال اینترنت خود را بررسی کنید.');
      }
    } finally {
      // در هر صورت (چه موفقیت‌آمیز و چه ناموفق)، حالت بارگذاری تمام می‌شود
      setLoading(false);
    }
  }, [navigate]); // navigate به عنوان dependency اضافه شد
  
  // این useEffect فقط یک بار پس از مانت شدن کامپوننت، تابع واکشی داده را اجرا می‌کند
  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  // نمایش پیام در حال بارگذاری تا زمانی که داده‌ها از سرور دریافت شوند
  if (loading) {
    return <div className="message message--loading">در حال بارگذاری اطلاعات داشبورد...</div>;
  }

  // نمایش پیام خطا در صورت بروز مشکل
  if (error) {
    return <div className="message message--error">{error}</div>;
  }
  
  // رندر اصلی کامپوننت پس از دریافت موفقیت‌آمیز داده‌ها
  return (
    // استفاده از کلاس‌های CSS یکپارچه برای ظاهر زیبا
    <div className="page-container" style={{maxWidth: "100%"}}>
      <h2>{`خلاصه عملکرد سالن ${dashboardData?.salonName || ''}`}</h2>
      
      {/* بخش خلاصه آمار و عملکرد (کارت‌های بالایی) */}
      {dashboardData && (
           <div className="summary-cards">
              <div className="card">
                  <FaTasks size={30} color="#007bff" />
                  <h3 className="card__title">نوبت‌های امروز</h3>
                  <p style={{fontSize: '2rem', fontWeight: 'bold'}}>{dashboardData.todaysBookingsCount}</p>
              </div>
              <div className="card">
                  <FaUsers size={30} color="#28a745" />
                  <h3 className="card__title">مشتریان جدید (۷ روز اخیر)</h3>
                  <p style={{fontSize: '2rem', fontWeight: 'bold'}}>{dashboardData.newCustomersCount}</p>
              </div>
              <div className="card">
                  <FaChartLine size={30} color="#ffc107" />
                  <h3 className="card__title">تعداد کل نوبت‌ها</h3>
                  <p style={{fontSize: '2rem', fontWeight: 'bold'}}>{dashboardData.totalBookingsCount}</p>
              </div>
               <div className="card">
                  <FaDollarSign size={30} color="#dc3545" />
                  <h3 className="card__title">خدمات فعال</h3>
                  <p style={{fontSize: '2rem', fontWeight: 'bold'}}>{dashboardData.activeServicesCount}</p>
              </div>
          </div>
      )}

      {/* بخش دسترسی سریع به سایر صفحات مدیریتی */}
      <h2 style={{marginTop: '3rem'}}>دسترسی سریع</h2>
      <div className="dashboard-grid">
        <Link to="/admin/bookings" className="card dashboard-card">
          <h3 className="card__title">مدیریت نوبت‌ها</h3>
          <p>مشاهده، تایید یا رد کردن رزروهای مشتریان.</p>
        </Link>
        <Link to="/admin/services" className="card dashboard-card">
          <h3 className="card__title">مدیریت خدمات</h3>
          <p>خدمات سالن خود را اضافه، ویرایش یا حذف کنید.</p>
        </Link>
        <Link to="/admin/staff" className="card dashboard-card">
          <h3 className="card__title">مدیریت کارکنان</h3>
          <p>کارمندان سالن و دسترسی‌های آن‌ها را مدیریت کنید.</p>
        </Link>
         <Link to="/admin/marketing" className="card dashboard-card">
          <h3 className="card__title">پنل بازاریابی پیامکی</h3>
          <p>ارسال پیامک‌های گروهی و تبلیغاتی برای مشتریان.</p>
        </Link>
      </div>
    </div>
  );
};

export default AdminDashboard;