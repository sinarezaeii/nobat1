// src/App.js
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// General Pages
import HomePage from './pages/HomePage';
import SalonsPage from './pages/SalonsPage';
import SalonDetailPage from './pages/SalonDetailPage';
import NotFoundPage from './pages/NotFoundPage';

// Customer Specific Pages
import CustomerRegisterPage from './pages/Customer/CustomerRegisterPage.js';
import CustomerLoginPage from './pages/Customer/CustomerLoginPage.js';
import CustomerBookings from './pages/Customer/CustomerBookings.js';
import BookingForm from './pages/Customer/BookingForm.js';
import CustomerWallet from './pages/Customer/CustomerWallet';

// Salon Admin Specific Pages
import SalonRegisterPage from './pages/SalonAdmin/SalonRegisterPage.js';
import SalonLoginPage from './pages/SalonAdmin/SalonLoginPage.js';
import AdminLayout from './pages/SalonAdmin/AdminLayout'; // قالب اصلی پنل ادمین
import AdminDashboard from './pages/SalonAdmin/AdminDashboard';
import AdminBookings from './pages/SalonAdmin/AdminBookings.js';
import ManageServices from './pages/SalonAdmin/ManageServices.js';
import ManageStaff from './pages/SalonAdmin/ManageStaff.js';
import AdminSettlement from './pages/SalonAdmin/AdminSettlement.js';
import MarketingPanel from './pages/SalonAdmin/MarketingPanel.js';

// Super Admin Pages
import SuperAdminAuthPage from './pages/SuperAdmin/SuperAdminAuthPage.js';
import SuperAdminPanel from './pages/SuperAdmin/SuperAdminPanel.js';

// Global Styles
import './styles/base.css';
import './styles/utilities.css';
import './styles/forms.css';
import './styles/buttons.css';
import './styles/AdminDashboard.css';
import './styles/AuthPage.css';

// --- Helper Component for Protected Routing ---
const PrivateRoute = ({ children, tokenName, loginPath }) => {
    const token = localStorage.getItem(tokenName);
    return token ? children : <Navigate to={loginPath} />;
};


function App() {
    return (
        <Router>
            <div className="App">
                <Routes>
                    {/* --- Public & Customer Routes --- */}
                    <Route path="/" element={<HomePage />} />
                    <Route path="/salons" element={<SalonsPage />} />
                    <Route path="/salon/:name" element={<SalonDetailPage />} />

                    {/* Customer Auth Routes */}
                    <Route path="/register" element={<CustomerRegisterPage />} />
                    <Route path="/login" element={<CustomerLoginPage />} />

                    {/* Customer Protected Routes */}
                    <Route path="/book/:salonName" element={<PrivateRoute tokenName="userToken" loginPath="/login"><BookingForm /></PrivateRoute>} />
                    <Route path="/my-bookings" element={<PrivateRoute tokenName="userToken" loginPath="/login"><CustomerBookings /></PrivateRoute>} />
                    <Route path="/my-wallet" element={<PrivateRoute tokenName="userToken" loginPath="/login"><CustomerWallet /></PrivateRoute>} />


                    {/* --- Salon Admin Routes --- */}
                    <Route path="/salon-register" element={<SalonRegisterPage />} />
                    <Route path="/salon-login" element={<SalonLoginPage />} />

                    {/* Protected Salon Admin Panel with Nested Routes */}
                    <Route 
                        path="/admin" 
                        element={<PrivateRoute tokenName="salonToken" loginPath="/salon-login"><AdminLayout /></PrivateRoute>}
                    >
                        <Route index element={<Navigate to="dashboard" />} /> 
                        <Route path="dashboard" element={<AdminDashboard />} />
                        <Route path="bookings" element={<AdminBookings />} />
                        <Route path="services" element={<ManageServices />} />
                        <Route path="staff" element={<ManageStaff />} />
                        <Route path="settlement" element={<AdminSettlement />} />
                        <Route path="marketing" element={<MarketingPanel />} />
                    </Route>


                    {/* --- Super Admin Routes --- */}
                    <Route path="/superadmin-login" element={<SuperAdminAuthPage />} />
                    <Route 
                        path="/superadmin-panel" 
                        element={<PrivateRoute tokenName="superAdminToken" loginPath="/superadmin-login"><SuperAdminPanel /></PrivateRoute>} 
                    />

                    {/* --- Not Found Route --- */}
                    <Route path="*" element={<NotFoundPage />} />
                </Routes>
            </div>
        </Router>
    );
}

export default App;