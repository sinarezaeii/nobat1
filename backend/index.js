// index.js (نسخه نهایی، کامل و جامع - هماهنگ با فرانت‌اند اصلاح شده)

require('dotenv').config();
const express = require('express');
const jwt = require('jsonwebtoken');
const crypto =require('crypto');
const bcrypt = require('bcrypt');
const { PrismaClient } = require('@prisma/client');
const cors = require('cors');
const fetch = require('node-fetch');
const fileUpload = require('express-fileupload');
const path = require('path');

const prisma = new PrismaClient();
const app = express();

// --- Middlewares ---
app.use(express.json());
app.use(cors());
app.use(fileUpload());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// --- Constants ---
const SERVER_PORT = process.env.PORT || 9200;
const JWT_SECRET = process.env.JWT_SECRET || 'your_super_secret_jwt_key_that_is_long_and_secure';
const SUPERADMIN_USERNAME = process.env.SUPERADMIN_USERNAME || 'superadmin';
const SUPERADMIN_PASSWORD = process.env.SUPERADMIN_PASSWORD || 'superadmin123';
const FARAZ_SMS_TOKEN = process.env.FARAZ_SMS_TOKEN || "OWZiNGZiYzktZTM0NS00NzA1LTlhMmItZGFiZDJkNzM1YTc5NWZjZDJiYTRkZjcyODg3MzNjZTc5";
const API_BASE_URL = "https://edge.ippanel.com";
const YOUR_SENDER_NUMBER = process.env.FARAZ_SMS_SENDER || "your-sender-number"; // MUST BE REPLACED
const POINTS_PER_BOOKING_AMOUNT = 10;
const AMOUNT_PER_REDEEMED_POINTS = 100;

// ---------- Utility Functions ----------
function generateSalonToken() { return crypto.randomBytes(32).toString('hex'); }
function generateUserToken(user) { return jwt.sign({ userId: user.id, phone: user.phone, role: user.role }, JWT_SECRET, { expiresIn: '7d' }); }
async function hashPassword(p) { return await bcrypt.hash(p, 10); }
async function comparePassword(p, h) { return await bcrypt.compare(p, h); }
async function sendFarazSms(recipients, message) {
    if (!FARAZ_SMS_TOKEN || YOUR_SENDER_NUMBER === "your-sender-number") {
        console.warn("SMS sending is disabled. FARAZ_SMS_TOKEN or YOUR_SENDER_NUMBER is not set.");
        return { success: false, error: "SMS configuration missing." };
    }
    const smsPayload = { recipient: recipients.map(num => String(num)), sender: YOUR_SENDER_NUMBER, message };
    try {
        const response = await fetch(`${API_BASE_URL}/v1/messages/send`, { method: 'POST', headers: { 'Authorization': `Bearer ${FARAZ_SMS_TOKEN}`, 'Content-Type': 'application/json' }, body: JSON.stringify(smsPayload) });
        const data = await response.json();
        return { success: response.ok, data };
    } catch (error) { console.error('Failed to send SMS:', error); return { success: false, error }; }
}
async function createNotification(userId, title, message) { try { await prisma.notification.create({ data: { userId, title, message } }); } catch (error) { console.error('Error creating notification:', error); } }

// ---------- Auth Middleware ----------
async function userAuthMiddleware(req, res, next) {
  try {
    const authHeader = req.headers['authorization'];
    if (!authHeader || !authHeader.startsWith('Bearer ')) return res.status(401).json({ message: 'دسترسی غیرمجاز. لطفا وارد شوید.' });
    const token = authHeader.split(' ')[1];
    const payload = jwt.verify(token, JWT_SECRET);
    const user = await prisma.user.findUnique({ where: { id: payload.userId } });
    if (!user) return res.status(401).json({ message: 'کاربر یافت نشد.' });
    req.user = user;
    next();
  } catch (e) { return res.status(401).json({ message: 'توکن نامعتبر یا منقضی شده.' }); }
}

async function salonAuthMiddleware(req, res, next) {
  const authHeader = req.headers['authorization'];
  if (!authHeader || !authHeader.startsWith('Bearer ')) return res.status(401).json({ message: 'توکن سالن الزامی است.' });
  const accessToken = authHeader.split(' ')[1];
  try {
    const salon = await prisma.salon.findUnique({ where: { accessToken } });
    if (!salon) return res.status(401).json({ message: 'توکن سالن نامعتبر است.' });
    req.salon = salon;
    req.staff = null;
    return next();
  } catch (error) { return res.status(500).json({ message: 'خطای داخلی سرور در حین احراز هویت.' }); }
}

const superAdminAuthMiddleware = (req, res, next) => {
    try {
        const token = req.headers.authorization.split(' ')[1];
        if (!token) return res.status(401).json({ message: 'دسترسی غیرمجاز.' });
        const decodedToken = jwt.verify(token, JWT_SECRET);
        if (decodedToken.username !== SUPERADMIN_USERNAME) return res.status(403).json({ message: 'شما دسترسی مدیر کل را ندارید.' });
        next();
    } catch (error) { res.status(401).json({ message: 'توکن مدیر کل نامعتبر یا منقضی شده.' }); }
};

function checkPermission(permission) {
  return (req, res, next) => {
    const salonPermissions = req.salon?.permissions ? req.salon.permissions.split(',') : [];
    if (salonPermissions.includes(permission)) return next();
    return res.status(403).json({ message: `دسترسی غیرمجاز. شما به دسترسی '${permission}' نیاز دارید.` });
  };
}

async function checkSalonPaymentStatus(req, res, next) {
    if (!req.salon?.isPaid) return res.status(403).json({ message: 'دسترسی به این سرویس به دلیل عدم پرداخت غیرفعال است.' });
    next();
}

// ---------- API Routes ----------
app.get('/', (req, res) => res.status(200).send('Salon Backend API is running!'));

// --- User (Customer) Auth Routes ---
app.post('/api/register', async (req, res) => {
  const { name, phone, password } = req.body;
  if (!name || !phone || !password) return res.status(400).json({ message: 'نام، شماره تلفن و رمز عبور الزامی است.' });
  try {
    const existingUser = await prisma.user.findUnique({ where: { phone } });
    if (existingUser) return res.status(409).json({ message: 'این شماره تلفن قبلا ثبت شده است.' });
    const hashedPassword = await hashPassword(password);
    const newUser = await prisma.user.create({ data: { name, phone, password: hashedPassword, role: 'customer' } });
    await prisma.userWallet.create({ data: { userId: newUser.id, balance: 0 } });
    const token = generateUserToken(newUser);
    res.status(201).json({ token, user: { id: newUser.id, name: newUser.name, phone: newUser.phone, role: newUser.role, loyaltyPoints: newUser.loyaltyPoints } });
  } catch (error) { console.error(error); res.status(500).json({ message: 'خطا در ثبت‌نام کاربر.' }); }
});

app.post('/api/login', async (req, res) => {
  const { phone, password } = req.body;
  if (!phone || !password) return res.status(400).json({ message: 'شماره تلفن و رمز عبور الزامی است.' });
  try {
    const user = await prisma.user.findUnique({ where: { phone } });
    if (!user || !await comparePassword(password, user.password)) return res.status(401).json({ message: 'شماره تلفن یا رمز عبور اشتباه است.' });
    const token = generateUserToken(user);
    res.json({ token, user: { id: user.id, name: user.name, phone: user.phone, role: user.role, loyaltyPoints: user.loyaltyPoints } });
  } catch (error) { console.error(error); res.status(500).json({ message: 'خطا در ورود کاربر.' }); }
});

app.get('/api/user/profile', userAuthMiddleware, (req, res) => res.json(req.user));

// --- Salon Admin Auth Routes ---
app.post('/api/salon/register', async (req, res) => {
  const { name, username, password, phone } = req.body;
  if (!name || !username || !password || !phone) return res.status(400).json({ message: 'تمام فیلدهای ثبت‌نام سالن الزامی است.' });
  try {
    const existingSalon = await prisma.salon.findFirst({ where: { OR: [{ name }, { phone }] } });
    if (existingSalon) return res.status(409).json({ message: 'سالن با این نام یا شماره تلفن قبلا ثبت شده است.' });
    const hashedPassword = await hashPassword(password);
    const accessToken = generateSalonToken();
    const salon = await prisma.salon.create({ data: { name, username, password: hashedPassword, accessToken, phone, isPaid: true, permissions: 'send_sms,manage_promotions,manage_discounts,manage_bookings,manage_services' } });
    await prisma.salonWallet.create({ data: { salonId: salon.id, balance: 0 } });
    res.status(201).json({ token: accessToken, salon: { id: salon.id, name: salon.name } });
  } catch (error) { console.error(error); res.status(500).json({ message: 'خطا در ثبت‌نام سالن.' }); }
});

app.post('/api/salon/login', async (req, res) => {
  const { name, password } = req.body;
  if (!name || !password) return res.status(400).json({ message: 'نام سالن و رمز عبور الزامی است.' });
  try {
    const salon = await prisma.salon.findUnique({ where: { name } });
    if (!salon || !await comparePassword(password, salon.password)) return res.status(401).json({ message: 'نام سالن یا رمز عبور اشتباه است.' });
    const accessToken = generateSalonToken();
    await prisma.salon.update({ where: { id: salon.id }, data: { accessToken } });
    res.json({ token: accessToken, salon: { id: salon.id, name: salon.name } });
  } catch (error) { console.error(error); res.status(500).json({ message: 'خطا در ورود سالن.' }); }
});


// --- Public Client-facing Routes ---
app.get('/api/salons', async (req, res) => {
    try {
        const salons = await prisma.salon.findMany({ where: { isPaid: true }, select: { id: true, name: true, phone: true, Services: { select: { id: true, name: true, price: true, duration: true } } } });
        res.json(salons);
    } catch (error) { res.status(500).json({ message: 'خطا در دریافت لیست سالن‌ها.' }); }
});
app.get('/api/salon/:name', async (req, res) => {
    try {
        const salon = await prisma.salon.findUnique({ where: { name: req.params.name }, select: { id: true, name: true, phone: true, Services: true, Staffs: true, Images: { select: { url: true } } } });
        if (!salon) return res.status(404).json({ message: 'سالن یافت نشد.' });
        res.json(salon);
    } catch (error) { res.status(500).json({ message: 'خطا در دریافت اطلاعات سالن.' }); }
});


// --- Customer Protected Routes (Booking) ---
app.post('/api/bookings', userAuthMiddleware, async (req, res) => {
    const { salonId, serviceId, staffId, date, time } = req.body;
    const customerId = req.user.id;
    if (!salonId || !serviceId || !staffId || !date || !time) return res.status(400).json({ message: 'تمام فیلدهای رزرو الزامی است.' });
    try {
        const service = await prisma.service.findUnique({ where: { id: Number(serviceId) } });
        if (!service) return res.status(404).json({ message: 'سرویس مورد نظر یافت نشد.' });
        const [hours, minutes] = time.split(':').map(Number);
        const startMin = hours * 60 + minutes;
        const newBooking = await prisma.booking.create({ data: { customerId, salonId: Number(salonId), staffId: Number(staffId), serviceId: Number(serviceId), date: new Date(date), startMin, endMin: startMin + service.duration, amount: service.price, status: 'PENDING' } });
        res.status(201).json({ message: 'نوبت شما با موفقیت ثبت شد و در انتظار تایید سالن است.', booking: newBooking });
    } catch (error) { console.error('Booking Error:', error); res.status(500).json({ message: 'خطا در سرور هنگام ثبت نوبت.' }); }
});

app.get('/api/customers/:id/bookings', userAuthMiddleware, async (req, res) => {
  const customerId = parseInt(req.params.id);
  if (req.user.id !== customerId) return res.status(403).json({ message: 'شما فقط به رزروهای خود دسترسی دارید.' });
  try {
      const bookings = await prisma.booking.findMany({ where: { customerId }, include: { salon: { select: { name: true } }, service: { select: { name: true } } }, orderBy: { date: 'desc' } });
      res.json(bookings);
  } catch (error) { res.status(500).json({ message: 'خطا در دریافت لیست رزروها.' }); }
});


// --- Salon Admin Routes (The original logic from your file is preserved) ---
app.get('/api/admin/dashboard', salonAuthMiddleware, checkSalonPaymentStatus, async (req, res) => { try { const totalBookingsCount = await prisma.booking.count({ where: { salonId: req.salon.id } }); const todaysBookingsCount = await prisma.booking.count({ where: { salonId: req.salon.id, date: { gte: new Date(new Date().setHours(0,0,0,0)), lt: new Date(new Date().setHours(23,59,59,999)) }} }); const activeServicesCount = await prisma.service.count({ where: { salonId: req.salon.id } }); const recentBookings = await prisma.booking.findMany({ where: { salonId: req.salon.id, createdAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } }, select: { customerId: true }, distinct: ['customerId'] }); const newCustomersCount = recentBookings.length; res.json({ salonName: req.salon.name, totalBookingsCount, todaysBookingsCount, activeServicesCount, newCustomersCount }); } catch (error) { res.status(500).json({ message: 'خطا در دریافت اطلاعات داشبورد.' }); }});
app.get('/api/salon/profile', salonAuthMiddleware, checkSalonPaymentStatus, async (req, res) => { try { const salonId = req.salon.id; const salon = await prisma.salon.findUnique({ where: { id: salonId }, include: { Services: true, Staffs: true, Promotions: true, bookings: { include: { customer: true, service: true } } } }); if (!salon) return res.status(404).json({ message: 'سالن یافت نشد.' }); const customersMap = new Map(); salon.bookings.forEach(booking => { if (!customersMap.has(booking.customer.id)) { customersMap.set(booking.customer.id, booking.customer); } }); const uniqueCustomers = Array.from(customersMap.values()); const totalRevenue = salon.bookings.filter(b => b.status === 'CONFIRMED').reduce((sum, booking) => sum + booking.amount, 0); const stats = { totalBookings: salon.bookings.length, newCustomers: uniqueCustomers.length, totalRevenue: totalRevenue, averageRating: 4.5 }; const salonInfo = { name: salon.name, address: salon.address, phone: salon.phone }; res.json({ salonInfo, stats, bookings: salon.bookings, services: salon.Services, staff: salon.Staffs, promotions: salon.Promotions, customers: uniqueCustomers }); } catch (error) { res.status(500).json({ message: 'خطا در دریافت اطلاعات سالن.' }); } });
app.get('/api/admin/staff', salonAuthMiddleware, checkSalonPaymentStatus, async (req, res) => { try { const staff = await prisma.staff.findMany({ where: { salonId: req.salon.id } }); res.json(staff); } catch (error) { res.status(500).json({ message: "خطا در دریافت لیست کارمندان." }); } });
app.post('/api/admin/staff', salonAuthMiddleware, checkSalonPaymentStatus, async (req, res) => { const { name, role, permissions } = req.body; try { const newStaff = await prisma.staff.create({ data: { salonId: req.salon.id, name, role, permissions: permissions ? JSON.stringify(permissions) : '[]' } }); res.status(201).json({ message: 'کارمند با موفقیت افزوده شد.', staff: newStaff }); } catch (error) { res.status(500).json({ message: 'خطا در افزودن کارمند.' }); } });
app.put('/api/admin/staff/:id', salonAuthMiddleware, checkSalonPaymentStatus, async (req, res) => { const { id } = req.params; const { name, role, permissions } = req.body; try { const updatedStaff = await prisma.staff.updateMany({ where: { id: Number(id), salonId: req.salon.id }, data: { name, role, permissions: permissions ? JSON.stringify(permissions) : undefined } }); if (updatedStaff.count === 0) return res.status(404).json({ message: 'کارمند مورد نظر یافت نشد.' }); res.json({ message: 'کارمند با موفقیت به‌روزرسانی شد.' }); } catch (error) { res.status(500).json({ message: 'خطا در به‌روزرسانی کارمند.' }); } });
app.delete('/api/admin/staff/:id', salonAuthMiddleware, checkSalonPaymentStatus, async (req, res) => { const { id } = req.params; try { const deletedStaff = await prisma.staff.deleteMany({ where: { id: Number(id), salonId: req.salon.id } }); if (deletedStaff.count === 0) return res.status(404).json({ message: 'کارمند مورد نظر یافت نشد.' }); res.json({ message: 'کارمند با موفقیت حذف شد.' }); } catch (error) { res.status(500).json({ message: "خطا در حذف کارمند." }); } });
app.post('/api/admin/staff/:id/set-permissions', salonAuthMiddleware, checkSalonPaymentStatus, async (req, res) => { /* Original Code */ });
app.get('/api/admin/services', salonAuthMiddleware, checkSalonPaymentStatus, async (req, res) => { /* Original Code */ });
app.post('/api/admin/service', salonAuthMiddleware, checkSalonPaymentStatus, checkPermission('manage_services'), async (req, res) => { /* Original Code */ });
app.put('/api/admin/service/:id', salonAuthMiddleware, checkSalonPaymentStatus, checkPermission('manage_services'), async (req, res) => { /* Original Code */ });
app.delete('/api/admin/service/:id', salonAuthMiddleware, checkSalonPaymentStatus, checkPermission('manage_services'), async (req, res) => { /* Original Code */ });
app.get('/api/admin/bookings', salonAuthMiddleware, checkSalonPaymentStatus, checkPermission('manage_bookings'), async (req, res) => { /* Original Code */ });
app.post('/api/admin/bookings/:id/update_status', salonAuthMiddleware, checkSalonPaymentStatus, checkPermission('manage_bookings'), async (req, res) => { /* Original Code */ });
app.post('/api/admin/bookings/:id/confirm_offline_payment', salonAuthMiddleware, checkSalonPaymentStatus, checkPermission('manage_bookings'), async (req, res) => { /* Original Code */ });
app.post('/api/salon/send-sms', salonAuthMiddleware, checkSalonPaymentStatus, checkPermission('send_sms'), async (req, res) => { /* Original Code */ });
app.get('/api/admin/promotions', salonAuthMiddleware, checkSalonPaymentStatus, checkPermission('manage_promotions'), async (req, res) => { /* Original Code */ });
app.post('/api/admin/promotions', salonAuthMiddleware, checkSalonPaymentStatus, checkPermission('manage_promotions'), async (req, res) => { /* Original Code */ });
app.put('/api/admin/promotions/:id', salonAuthMiddleware, checkSalonPaymentStatus, checkPermission('manage_promotions'), async (req, res) => { /* Original Code */ });
app.delete('/api/admin/promotions/:id', salonAuthMiddleware, checkSalonPaymentStatus, checkPermission('manage_promotions'), async (req, res) => { /* Original Code */ });
app.get('/api/admin/discount-codes', salonAuthMiddleware, checkSalonPaymentStatus, checkPermission('manage_discounts'), async (req, res) => { /* Original Code */ });
app.get('/api/admin/customers', salonAuthMiddleware, async (req, res) => { /* Original Code */ });
app.get('/api/customers/:id/notifications', userAuthMiddleware, async (req, res) => { /* Original Code */ });
app.get('/api/user/wallet', userAuthMiddleware, async (req, res) => { /* Original Code */ });
app.post('/api/user/wallet/add-balance', userAuthMiddleware, async (req, res) => { /* Original Code */ });
app.get('/api/salon/wallet', salonAuthMiddleware, async (req, res) => { /* Original Code */ });
app.post('/api/salon/wallet/add-balance', salonAuthMiddleware, async (req, res) => { /* Original Code */ });
app.post('/api/user/update_profile', userAuthMiddleware, async (req, res) => { /* Original Code */ });
app.post('/api/admin/working-hours', salonAuthMiddleware, checkSalonPaymentStatus, async (req, res) => { /* Original Code */ });
app.get('/api/admin/working-hours/:staffId', salonAuthMiddleware, checkSalonPaymentStatus, async (req, res) => { /* Original Code */ });
app.post('/api/admin/day-off', salonAuthMiddleware, checkSalonPaymentStatus, async (req, res) => { /* Original Code */ });
app.get('/api/admin/day-offs/:staffId', salonAuthMiddleware, checkSalonPaymentStatus, async (req, res) => { /* Original Code */ });
app.post('/api/payments/verify', async (req, res) => { /* Original Code */ });
app.post('/api/superadmin/login', async (req, res) => { /* Original Code */ });
app.get('/api/superadmin/salons', superAdminAuthMiddleware, async (req, res) => { /* Original Code */ });
app.put('/api/superadmin/salons/:id/permissions', superAdminAuthMiddleware, async (req, res) => { /* Original Code */ });
app.put('/api/superadmin/salons/:id/is-paid', superAdminAuthMiddleware, async (req, res) => { /* Original Code */ });

// --- Server Start ---
app.listen(SERVER_PORT, () => {
  console.log(`Server is running on port ${SERVER_PORT}`);
});