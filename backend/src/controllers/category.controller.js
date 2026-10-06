const Category = require('../models/Category');

const slugify = (value) => value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

async function listCategories(req, res) {
  res.json({ success: true, data: await Category.find().sort({ name: 1 }) });
}
async function getCategory(req, res) {
  const category = await Category.findById(req.params.id);
  if (!category) return res.status(404).json({ success: false, message: 'Category not found' });
  res.json({ success: true, data: category });
}
async function createCategory(req, res) {
  const data = { ...req.body, slug: req.body.slug || slugify(req.body.name) };
  const category = await Category.create(data);
  res.status(201).json({ success: true, message: 'Category created successfully', data: category });
}
async function updateCategory(req, res) {
  const data = { ...req.body };
  if (data.name && !data.slug) data.slug = slugify(data.name);
  const category = await Category.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true });
  if (!category) return res.status(404).json({ success: false, message: 'Category not found' });
  res.json({ success: true, message: 'Category updated successfully', data: category });
}
async function deleteCategory(req, res) {
  const category = await Category.findByIdAndDelete(req.params.id);
  if (!category) return res.status(404).json({ success: false, message: 'Category not found' });
  res.json({ success: true, message: 'Category deleted successfully' });
}
module.exports = { listCategories, getCategory, createCategory, updateCategory, deleteCategory };
