const express = require('express');
const controller = require('../controllers/auth.controller');
const protect = require('../middleware/auth.middleware');
const validate = require('../middleware/validation.middleware');
const validators = require('../validators/auth.validator');
const asyncHandler = require('../utils/asyncHandler');
const router = express.Router();

router.post('/register', validators.register, validate, asyncHandler(controller.register));
router.post('/login', validators.login, validate, asyncHandler(controller.login));
router.get('/verify-email', asyncHandler(controller.verifyEmail));
router.post('/resend-verification', validators.resend, validate, asyncHandler(controller.resendVerification));
router.get('/me', protect, asyncHandler(controller.currentUser));
module.exports = router;
