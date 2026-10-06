const express = require('express');
const controller = require('../controllers/order.controller');
const protect = require('../middleware/auth.middleware');
const adminOnly = require('../middleware/admin.middleware');
const validate = require('../middleware/validation.middleware');
const validators = require('../validators/order.validator');
const asyncHandler = require('../utils/asyncHandler');
const router = express.Router();

router.use(protect);
router.post('/', validators.common, validate, asyncHandler(controller.createOrder));
router.get('/my-orders', asyncHandler(controller.listOrders));
router.get('/', adminOnly, asyncHandler(controller.listOrders));
router.get('/:id', asyncHandler(controller.getOrder));
router.put('/:id/status', adminOnly, validators.status, validate, asyncHandler(controller.updateStatus));
router.patch('/:id/status', adminOnly, validators.status, validate, asyncHandler(controller.updateStatus));
router.delete('/:id', adminOnly, asyncHandler(controller.deleteOrder));
module.exports = router;
