const { body } = require('express-validator');

const subscribe = [
  body('email').isEmail().withMessage('Valid email is required').normalizeEmail()
];

module.exports = { subscribe };
