const { body } = require('express-validator');
const slug = body('slug').optional({ values: 'falsy' }).trim().matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/i).withMessage('Slug format is invalid');
const create = [body('name').trim().notEmpty().withMessage('Name is required'), slug];
const update = [body('name').optional().trim().notEmpty(), slug];
module.exports = { create, update };
