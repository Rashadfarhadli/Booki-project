const { body } = require('express-validator');
const objectId = body('category').isMongoId().withMessage('Valid category is required');
const common = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('author').trim().notEmpty().withMessage('Author is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('price').optional().isFloat({ min: 0 }).withMessage('Price must be a non-negative number'),
  body('discountPrice').isFloat({ min: 0 }).withMessage('Discount price must be a non-negative number'),
  body('stock').isInt({ min: 0 }).withMessage('Stock must be a non-negative integer'),
  objectId
];
const create = common;
const update = [body('title').optional().trim().notEmpty(), body('author').optional().trim().notEmpty(), body('description').optional().trim().notEmpty(), body('price').optional().isFloat({ min: 0 }), body('discountPrice').isFloat({ min: 0 }), body('stock').optional().isInt({ min: 0 }), body('category').optional().isMongoId()];
module.exports = { create, update };
