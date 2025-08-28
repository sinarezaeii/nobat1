// generate-jwt.js
const crypto = require('crypto');

// تولید رشته تصادفی 32 بایتی و تبدیل به hex
const secret = crypto.randomBytes(32).toString('hex');

console.log("JWT_SECRET:", secret);

