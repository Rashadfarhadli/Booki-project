const express = require('express');
const controller = require('../controllers/book.controller');
const protect = require('../middleware/auth.middleware');
const adminOnly = require('../middleware/admin.middleware');
const validate = require('../middleware/validation.middleware');
const validators = require('../validators/book.validator');
const asyncHandler = require('../utils/asyncHandler');
const router = express.Router();

router.get('/', asyncHandler(controller.listBooks));
router.get('/:id', asyncHandler(controller.getBook));
router.post('/', protect, adminOnly, validators.create, validate, asyncHandler(controller.createBook));
router.put('/:id', protect, adminOnly, validators.create, validate, asyncHandler(controller.updateBook));
router.patch('/:id', protect, adminOnly, validators.update, validate, asyncHandler(controller.updateBook));
router.delete('/:id', protect, adminOnly, asyncHandler(controller.deleteBook));
module.exports = router;
