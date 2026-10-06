const express = require('express');
const controller = require('../controllers/category.controller');
const protect = require('../middleware/auth.middleware');
const adminOnly = require('../middleware/admin.middleware');
const validate = require('../middleware/validation.middleware');
const validators = require('../validators/category.validator');
const asyncHandler = require('../utils/asyncHandler');
const router = express.Router();

router.get('/', asyncHandler(controller.listCategories));
router.get('/:id', asyncHandler(controller.getCategory));
router.post('/', protect, adminOnly, validators.create, validate, asyncHandler(controller.createCategory));
router.put('/:id', protect, adminOnly, validators.update, validate, asyncHandler(controller.updateCategory));
router.patch('/:id', protect, adminOnly, validators.update, validate, asyncHandler(controller.updateCategory));
router.delete('/:id', protect, adminOnly, asyncHandler(controller.deleteCategory));
module.exports = router;
