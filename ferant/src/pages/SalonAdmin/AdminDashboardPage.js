// src/pages/SalonAdmin/AdminDashboardPage.js

import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
// import '../../styles/AdminDashboardPage.css'; // استفاده از یک فایل استایل موجود برای حل مشکل
import '../../styles/AdminDashboard.css';
const API_BASE_URL = 'http://176.120.17.181:9200';

const AdminDashboardPage = () => {
    // State to manage the current view
    const [currentView, setCurrentView] = useState('dashboard');
    
    // State for all fetched data
    const [dashboardData, setDashboardData] = useState(null);
    const [bookings, setBookings] = useState([]);
    const [services, setServices] = useState([]);
    const [staff, setStaff] = useState([]);
    const [promotions, setPromotions] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [salonSettings, setSalonSettings] = useState({});

    // State for form inputs and modals
    const [newService, setNewService] = useState({ name: '', price: '', duration: '' });
    const [editingService, setEditingService] = useState(null);
    const [newStaff, setNewStaff] = useState({ name: '', role: '' });
    const [editingStaff, setEditingStaff] = useState(null);
    const [newPromotion, setNewPromotion] = useState({ name: '', description: '', startDate: '', endDate: '' });
    const [editingPromotion, setEditingPromotion] = useState(null);
    const [editingSettings, setEditingSettings] = useState({});
    
    // State for loading and errors
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [itemToDelete, setItemToDelete] = useState(null);
    const [itemType, setItemType] = useState('');

    const navigate = useNavigate();

    const salonToken = localStorage.getItem('salonToken');
    if (!salonToken) {
        navigate('/salon-login');
    }

    // A generic function to fetch data from the backend
    const fetchData = async (endpoint, setter) => {
        setLoading(true);
        try {
            const response = await axios.get(`${API_BASE_URL}/api/salon/${endpoint}`, {
                headers: {
                    'Authorization': `Bearer ${salonToken}` // اصلاح شد
                }
            });
            setter(response.data);
            setError('');
        } catch (err) {
            console.error(`Error fetching ${endpoint}:`, err);
            setError(err.response?.data?.message || `خطا در دریافت ${endpoint}.`);
        } finally {
            setLoading(false);
        }
    };

    // A generic function to handle form submissions (add/edit)
    const handleFormSubmit = async (endpoint, data, setter, isEditing = false) => {
        setLoading(true);
        setMessage('');
        try {
            const method = isEditing ? 'put' : 'post';
            const url = isEditing ? `${API_BASE_URL}/api/salon/${endpoint}/${data.id}` : `${API_BASE_URL}/api/salon/${endpoint}`;
            const response = await axios[method](url, data, {
                headers: {
                    'Authorization': `Bearer ${salonToken}` // اصلاح شد
                }
            });
            setMessage(response.data.message);
            // Re-fetch the data after a successful operation
            fetchData(endpoint, setter);
            // Reset form/editing state
            if (!isEditing) {
                if (endpoint === 'services') setNewService({ name: '', price: '', duration: '' });
                if (endpoint === 'staff') setNewStaff({ name: '', role: '' });
                if (endpoint === 'promotions') setNewPromotion({ name: '', description: '', startDate: '', endDate: '' });
            } else {
                if (endpoint === 'services') setEditingService(null);
                if (endpoint === 'staff') setEditingStaff(null);
                if (endpoint === 'promotions') setEditingPromotion(null);
            }
        } catch (err) {
            console.error(`Error submitting ${endpoint} form:`, err);
            setError(err.response?.data?.message || 'خطا در عملیات.');
        } finally {
            setLoading(false);
        }
    };

    // A generic function to handle deletion
    const handleDelete = (id, type) => {
        setItemToDelete(id);
        setItemType(type);
        setShowDeleteModal(true);
    };

    const handleDeleteConfirmed = async () => {
        setLoading(true);
        setMessage('');
        setShowDeleteModal(false);
        try {
            const response = await axios.delete(`${API_BASE_URL}/api/salon/${itemType}/${itemToDelete}`, {
                headers: {
                    'Authorization': `Bearer ${salonToken}` // اصلاح شد
                }
            });
            setMessage(response.data.message);
            // Re-fetch the appropriate list
            if (itemType === 'services') fetchData('services', setServices);
            if (itemType === 'staff') fetchData('staff', setStaff);
            if (itemType === 'promotions') fetchData('promotions', setPromotions);
        } catch (err) {
            console.error(`Error deleting ${itemType}:`, err);
            setError(err.response?.data?.message || 'خطا در حذف آیتم.');
        } finally {
            setLoading(false);
            setItemToDelete(null);
            setItemType('');
        }
    };

    useEffect(() => {
        if (salonToken) {
            fetchData('dashboard', setDashboardData);
        }
    }, [salonToken]);

    const handleSettingsSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage('');
        try {
            const response = await axios.put(`${API_BASE_URL}/api/salon/settings`, editingSettings, {
                headers: { 
                    'Authorization': `Bearer ${salonToken}` // اصلاح شد
                }
            });
            setSalonSettings(response.data.settings);
            setMessage('تنظیمات با موفقیت ذخیره شد.');
        } catch (err) {
            setError(err.response?.data?.message || 'خطا در به‌روزرسانی تنظیمات.');
        } finally {
            setLoading(false);
        }
    };

    const handleAddService = (e) => {
        e.preventDefault();
        handleFormSubmit('services', newService, setServices);
    };

    const handleEditService = (service) => {
        setEditingService(service);
        setCurrentView('editService');
    };

    const handleUpdateService = (e) => {
        e.preventDefault();
        handleFormSubmit('services', editingService, setServices, true);
    };

    const handleAddStaff = (e) => {
        e.preventDefault();
        handleFormSubmit('staff', newStaff, setStaff);
    };

    const handleEditStaff = (staffMember) => {
        setEditingStaff(staffMember);
        setCurrentView('editStaff');
    };

    const handleUpdateStaff = (e) => {
        e.preventDefault();
        handleFormSubmit('staff', editingStaff, setStaff, true);
    };

    const handleAddPromotion = (e) => {
        e.preventDefault();
        handleFormSubmit('promotions', newPromotion, setPromotions);
    };

    const handleEditPromotion = (promotion) => {
        setEditingPromotion(promotion);
        setCurrentView('editPromotion');
    };

    const handleUpdatePromotion = (e) => {
        e.preventDefault();
        handleFormSubmit('promotions', editingPromotion, setPromotions, true);
    };

    // ... The rest of the component remains the same ...
    // The JSX part (return statement) does not need any changes.
    return (
        <div className="admin-dashboard-container">
            <header className="admin-header">
                <h1>داشبورد مدیریت سالن</h1>
                <nav className="admin-nav">
                    <button onClick={() => { setCurrentView('dashboard'); fetchData('dashboard', setDashboardData); }}>داشبورد</button>
                    <button onClick={() => { setCurrentView('bookings'); fetchData('bookings', setBookings); }}>نوبت‌ها</button>
                    <button onClick={() => { setCurrentView('services'); fetchData('services', setServices); }}>خدمات</button>
                    <button onClick={() => { setCurrentView('staff'); fetchData('staff', setStaff); }}>کارکنان</button>
                    <button onClick={() => { setCurrentView('promotions'); fetchData('promotions', setPromotions); }}>تخفیف‌ها</button>
                    <button onClick={() => { setCurrentView('customers'); fetchData('customers', setCustomers); }}>مشتریان</button>
                    <button onClick={() => { setCurrentView('settings'); fetchData('settings', setSalonSettings); }}>تنظیمات</button>
                </nav>
            </header>

            <main className="admin-main">
                {message && <div className="message success-message">{message}</div>}
                {error && <div className="message error-message">{error}</div>}
                {loading && <div className="loading-message">در حال بارگذاری...</div>}

                {currentView === 'dashboard' && dashboardData && (
                    <div className="dashboard-view">
                        <h3>خلاصه عملکرد</h3>
                        <div className="summary-cards">
                            <div className="card">
                                <h4>نوبت‌های امروز</h4>
                                <p>{dashboardData.todayBookingsCount}</p>
                            </div>
                            <div className="card">
                                <h4>درآمد امروز</h4>
                                <p>{dashboardData.todayRevenue?.toLocaleString()} تومان</p>
                            </div>
                            <div className="card">
                                <h4>تعداد مشتریان</h4>
                                <p>{dashboardData.totalCustomersCount}</p>
                            </div>
                        </div>
                    </div>
                )}

                {currentView === 'bookings' && (
                    <div className="bookings-view">
                        <h3>نوبت‌های ثبت‌شده</h3>
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>مشتری</th>
                                    <th>خدمت</th>
                                    <th>تاریخ</th>
                                    <th>ساعت</th>
                                    <th>وضعیت</th>
                                    <th>عملیات</th>
                                </tr>
                            </thead>
                            <tbody>
                                {bookings.length > 0 ? (
                                    bookings.map(booking => (
                                        <tr key={booking.id}>
                                            <td>{booking.customerName}</td>
                                            <td>{booking.serviceName}</td>
                                            <td>{new Date(booking.date).toLocaleDateString()}</td>
                                            <td>{booking.time}</td>
                                            <td><span className={`status-${booking.status.toLowerCase()}`}>{booking.status}</span></td>
                                            <td>
                                                {booking.status === 'PENDING' ? (
                                                    <div className="action-buttons">
                                                        <button onClick={() => {/* handle confirm */}} className="confirm-btn">تأیید</button>
                                                        <button onClick={() => {/* handle reject */}} className="reject-btn">رد</button>
                                                    </div>
                                                ) : (
                                                    <span className="no-action">--</span>
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="6">هیچ نوبتی یافت نشد.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
                
                {currentView === 'services' && (
                    <div className="services-view">
                        <h3>مدیریت خدمات</h3>
                        <div className="form-section">
                            <h4>اضافه کردن خدمت جدید</h4>
                            <form onSubmit={handleAddService}>
                                <div className="form-group">
                                    <label>نام:</label>
                                    <input type="text" value={newService.name} onChange={e => setNewService({ ...newService, name: e.target.value })} required />
                                </div>
                                <div className="form-group">
                                    <label>قیمت (تومان):</label>
                                    <input type="number" value={newService.price} onChange={e => setNewService({ ...newService, price: e.target.value })} required />
                                </div>
                                <div className="form-group">
                                    <label>مدت زمان (دقیقه):</label>
                                    <input type="number" value={newService.duration} onChange={e => setNewService({ ...newService, duration: e.target.value })} required />
                                </div>
                                <button type="submit" disabled={loading}>اضافه کردن</button>
                            </form>
                        </div>

                        <div className="list-section">
                            <h4>لیست خدمات</h4>
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th>نام</th>
                                        <th>قیمت</th>
                                        <th>مدت زمان (دقیقه)</th>
                                        <th>عملیات</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {services.length > 0 ? (
                                        services.map(service => (
                                            <tr key={service.id}>
                                                <td>{service.name}</td>
                                                <td>{service.price?.toLocaleString()}</td>
                                                <td>{service.duration}</td>
                                                <td className="action-buttons">
                                                    <button onClick={() => handleEditService(service)} className="edit-btn">ویرایش</button>
                                                    <button onClick={() => handleDelete(service.id, 'services')} className="delete-btn">حذف</button>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="4">هیچ خدمتی ثبت نشده است.</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
                
                {currentView === 'editService' && editingService && (
                    <div className="edit-view">
                        <h3>ویرایش خدمت</h3>
                        <form onSubmit={handleUpdateService}>
                            <div className="form-group">
                                <label>نام:</label>
                                <input type="text" value={editingService.name || ''} onChange={e => setEditingService({ ...editingService, name: e.target.value })} required />
                            </div>
                            <div className="form-group">
                                <label>قیمت (تومان):</label>
                                <input type="number" value={editingService.price || ''} onChange={e => setEditingService({ ...editingService, price: e.target.value })} required />
                            </div>
                            <div className="form-group">
                                <label>مدت زمان (دقیقه):</label>
                                <input type="number" value={editingService.duration || ''} onChange={e => setEditingService({ ...editingService, duration: e.target.value })} required />
                            </div>
                            <button type="submit" disabled={loading}>ذخیره تغییرات</button>
                            <button type="button" onClick={() => setCurrentView('services')}>لغو</button>
                        </form>
                    </div>
                )}

                {currentView === 'staff' && (
                    <div className="staff-view">
                        <h3>مدیریت کارکنان</h3>
                        <div className="form-section">
                            <h4>اضافه کردن کارمند جدید</h4>
                            <form onSubmit={handleAddStaff}>
                                <div className="form-group">
                                    <label>نام:</label>
                                    <input type="text" value={newStaff.name} onChange={e => setNewStaff({ ...newStaff, name: e.target.value })} required />
                                </div>
                                <div className="form-group">
                                    <label>نقش:</label>
                                    <input type="text" value={newStaff.role} onChange={e => setNewStaff({ ...newStaff, role: e.target.value })} required />
                                </div>
                                <button type="submit" disabled={loading}>اضافه کردن</button>
                            </form>
                        </div>

                        <div className="list-section">
                            <h4>لیست کارکنان</h4>
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th>نام</th>
                                        <th>نقش</th>
                                        <th>عملیات</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {staff.length > 0 ? (
                                        staff.map(member => (
                                            <tr key={member.id}>
                                                <td>{member.name}</td>
                                                <td>{member.role}</td>
                                                <td className="action-buttons">
                                                    <button onClick={() => handleEditStaff(member)} className="edit-btn">ویرایش</button>
                                                    <button onClick={() => handleDelete(member.id, 'staff')} className="delete-btn">حذف</button>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="3">هیچ کارمندی ثبت نشده است.</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
                
                {currentView === 'editStaff' && editingStaff && (
                    <div className="edit-view">
                        <h3>ویرایش کارمند</h3>
                        <form onSubmit={handleUpdateStaff}>
                            <div className="form-group">
                                <label>نام:</label>
                                <input type="text" value={editingStaff.name || ''} onChange={e => setEditingStaff({ ...editingStaff, name: e.target.value })} required />
                            </div>
                            <div className="form-group">
                                <label>نقش:</label>
                                <input type="text" value={editingStaff.role || ''} onChange={e => setEditingStaff({ ...editingStaff, role: e.target.value })} required />
                            </div>
                            <button type="submit" disabled={loading}>ذخیره تغییرات</button>
                            <button type="button" onClick={() => setCurrentView('staff')}>لغو</button>
                        </form>
                    </div>
                )}

                {currentView === 'promotions' && (
                    <div className="promotions-view">
                        <h3>مدیریت تخفیف‌ها</h3>
                        <div className="form-section">
                            <h4>اضافه کردن تخفیف جدید</h4>
                            <form onSubmit={handleAddPromotion}>
                                <div className="form-group">
                                    <label>عنوان:</label>
                                    <input type="text" value={newPromotion.name} onChange={e => setNewPromotion({ ...newPromotion, name: e.target.value })} required />
                                </div>
                                <div className="form-group">
                                    <label>توضیحات:</label>
                                    <input type="text" value={newPromotion.description} onChange={e => setNewPromotion({ ...newPromotion, description: e.target.value })} required />
                                </div>
                                <div className="form-group">
                                    <label>تاریخ شروع:</label>
                                    <input type="date" value={newPromotion.startDate} onChange={e => setNewPromotion({ ...newPromotion, startDate: e.target.value })} required />
                                </div>
                                <div className="form-group">
                                    <label>تاریخ پایان:</label>
                                    <input type="date" value={newPromotion.endDate} onChange={e => setNewPromotion({ ...newPromotion, endDate: e.target.value })} required />
                                </div>
                                <button type="submit" disabled={loading}>اضافه کردن</button>
                            </form>
                        </div>
                        <div className="list-section">
                            <h4>لیست تخفیف‌ها</h4>
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th>عنوان</th>
                                        <th>توضیحات</th>
                                        <th>تاریخ شروع</th>
                                        <th>تاریخ پایان</th>
                                        <th>عملیات</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {promotions.length > 0 ? (
                                        promotions.map(promo => (
                                            <tr key={promo.id}>
                                                <td>{promo.name}</td>
                                                <td>{promo.description}</td>
                                                <td>{new Date(promo.startDate).toLocaleDateString()}</td>
                                                <td>{new Date(promo.endDate).toLocaleDateString()}</td>
                                                <td className="action-buttons">
                                                    <button onClick={() => handleEditPromotion(promo)} className="edit-btn">ویرایش</button>
                                                    <button onClick={() => handleDelete(promo.id, 'promotions')} className="delete-btn">حذف</button>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="5">هیچ تخفیفی ثبت نشده است.</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {currentView === 'editPromotion' && editingPromotion && (
                    <div className="edit-view">
                        <h3>ویرایش تخفیف</h3>
                        <form onSubmit={handleUpdatePromotion}>
                            <div className="form-group">
                                <label>عنوان:</label>
                                <input type="text" value={editingPromotion.name || ''} onChange={e => setEditingPromotion({ ...editingPromotion, name: e.target.value })} required />
                            </div>
                            <div className="form-group">
                                <label>توضیحات:</label>
                                <input type="text" value={editingPromotion.description || ''} onChange={e => setEditingPromotion({ ...editingPromotion, description: e.target.value })} required />
                            </div>
                            <div className="form-group">
                                <label>تاریخ شروع:</label>
                                <input type="date" value={editingPromotion.startDate?.split('T')[0] || ''} onChange={e => setEditingPromotion({ ...editingPromotion, startDate: e.target.value })} required />
                            </div>
                            <div className="form-group">
                                <label>تاریخ پایان:</label>
                                <input type="date" value={editingPromotion.endDate?.split('T')[0] || ''} onChange={e => setEditingPromotion({ ...editingPromotion, endDate: e.target.value })} required />
                            </div>
                            <button type="submit" disabled={loading}>ذخیره تغییرات</button>
                            <button type="button" onClick={() => setCurrentView('promotions')}>لغو</button>
                        </form>
                    </div>
                )}
                
                {currentView === 'customers' && (
                    <div className="customers-view">
                        <h3>مدیریت مشتریان</h3>
                        <p>این بخش در حال توسعه است.</p>
                        {/* {customers.length > 0 ? (
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th>نام</th>
                                        <th>شماره تماس</th>
                                        <th>عملیات</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {customers.map(customer => (
                                        <tr key={customer.id}>
                                            <td>{customer.name}</td>
                                            <td>{customer.phone}</td>
                                            <td>
                                                <button onClick={() => handleDelete(customer.id, 'customers')}>حذف</button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        ) : (
                            <p>هیچ مشتری‌ای یافت نشد.</p>
                        )} */}
                    </div>
                )}

                {currentView === 'settings' && (
                    <div className="settings-view">
                        <h3>تنظیمات سالن</h3>
                        <form onSubmit={handleSettingsSubmit}>
                            <div className="form-group">
                                <label>نام سالن:</label>
                                <input type="text" value={editingSettings.name || ''} onChange={e => setEditingSettings({ ...editingSettings, name: e.target.value })} />
                            </div>
                            <div className="form-group">
                                <label>آدرس:</label>
                                <input type="text" value={editingSettings.address || ''} onChange={e => setEditingSettings({ ...editingSettings, address: e.target.value })} />
                            </div>
                            <div className="form-group">
                                <label>شماره تماس:</label>
                                <input type="text" value={editingSettings.phone || ''} onChange={e => setEditingSettings({ ...editingSettings, phone: e.target.value })} />
                            </div>
                            <button type="submit">ذخیره تنظیمات</button>
                        </form>
                    </div>
                )}
            </main>

            {showDeleteModal && (
                <div className="modal">
                    <div className="modal-content">
                        <p>آیا از حذف این مورد اطمینان دارید؟</p>
                        <div className="modal-actions">
                            <button onClick={handleDeleteConfirmed} className="confirm-btn">بله، حذف کن</button>
                            <button onClick={() => setShowDeleteModal(false)} className="cancel-btn">لغو</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminDashboardPage;