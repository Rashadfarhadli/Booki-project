const { body } = require('express-validator');
const common = [
  body('items').isArray({ min: 1 }).withMessage('At least one item is required'),
  body('items.*.book').isMongoId().withMessage('Each item needs a valid book id'),
  body('items.*.quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
  body('shippingAddress').trim().notEmpty().withMessage('Shipping address is required'),
  body('phone').matches(/^\+?[0-9 ()-]{7,20}$/).withMessage('Valid phone is required'),
  body('paymentMethod').optional().isIn(['cash_on_delivery', 'card'])
];
const status = [body('status').isIn(['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'])];
module.exports = { common, status };
