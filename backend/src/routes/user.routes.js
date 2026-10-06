const express = require('express');
const controller = require('../controllers/user.controller');
const protect = require('../middleware/auth.middleware');
const adminOnly = require('../middleware/admin.middleware');
const validate = require('../middleware/validation.middleware');
const { body } = require('express-validator');
const asyncHandler = require('../utils/asyncHandler');
const router = express.Router();
const profileValidation = [
  body('firstName').optional().isLength({ min: 2 }).withMessage('First name must be at least 2 characters'),
  body('lastName').optional().isLength({ min: 2 }).withMessage('Last name must be at least 2 characters'),
  body('phone').optional().matches(/^\+?[0-9 ()-]{7,20}$/).withMessage('Valid phone is required'),
  body('email').optional().isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('currentPassword').optional().isLength({ min: 8 }).withMessage('Current password is required'),
  body('password').optional().isLength({ min: 8 }).withMessage('New password must be at least 8 characters')
];

router.use(protect);
router.get('/me', (req, res) => res.json({ success: true, data: req.user }));
router.put('/me', profileValidation, validate, asyncHandler(controller.updateMe));
router.patch('/me', profileValidation, validate, asyncHandler(controller.updateMe));
router.get('/', adminOnly, asyncHandler(controller.listUsers));
router.post('/admins', adminOnly, [
  body('firstName').trim().isLength({ min: 2, max: 50 }),
  body('lastName').trim().isLength({ min: 2, max: 50 }),
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 8 }),
  body('phone').matches(/^\+?[0-9 ()-]{7,20}$/)
], validate, asyncHandler(controller.createAdmin));
router.get('/:id', adminOnly, asyncHandler(controller.getUser));
router.delete('/me', asyncHandler(controller.deleteUser));
router.delete('/:id', adminOnly, asyncHandler(controller.deleteUser));
module.exports = router;
