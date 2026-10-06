const { body } = require('express-validator');
const email = body('email').isEmail().withMessage('Valid email is required').normalizeEmail();
const password = body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters');
const phone = body('phone').matches(/^\+?[0-9 ()-]{7,20}$/).withMessage('Valid phone is required');
const register = [body('firstName').trim().isLength({ min: 2, max: 50 }), body('lastName').trim().isLength({ min: 2, max: 50 }), email, password, phone];
const login = [email, body('password').notEmpty().withMessage('Password is required')];
const resend = [email];
module.exports = { register, login, resend };
