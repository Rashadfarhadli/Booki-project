const express = require('express');
const controller = require('../controllers/subscription.controller');
const asyncHandler = require('../utils/asyncHandler');
const validate = require('../middleware/validation.middleware');
const validators = require('../validators/subscription.validator');

const router = express.Router();
router.post('/', validators.subscribe, validate, asyncHandler(controller.subscribe));

module.exports = router;
