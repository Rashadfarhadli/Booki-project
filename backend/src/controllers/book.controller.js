const mongoose = require('mongoose');
const Book = require('../models/Book');
const Subscription = require('../models/Subscription');
const { sendNewBookNotification } = require('../services/email.service');
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

async function listBooks(req, res) {
  const { search, category, author, minPrice, maxPrice, sort = 'newest' } = req.query;
  const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 12, 1), 100);
  const query = {};
  if (search) query.$or = [{ title: new RegExp(escapeRegex(search), 'i') }, { author: new RegExp(escapeRegex(search), 'i') }, { description: new RegExp(escapeRegex(search), 'i') }];
  if (category) query.category = mongoose.isValidObjectId(category) ? category : null;
  if (author) query.author = new RegExp(escapeRegex(author), 'i');
  if (minPrice !== undefined || maxPrice !== undefined) {
    query.price = {};
    if (minPrice !== undefined) query.price.$gte = Number(minPrice);
    if (maxPrice !== undefined) query.price.$lte = Number(maxPrice);
  }
  const sortMap = { price_asc: { price: 1 }, price_desc: { price: -1 }, newest: { createdAt: -1 } };
  const [books, total] = await Promise.all([
    Book.find(query).populate('category', 'name slug').sort(sortMap[sort] || sortMap.newest).skip((page - 1) * limit).limit(limit),
    Book.countDocuments(query)
  ]);
  res.json({ success: true, message: 'Books fetched successfully', books, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
}

async function getBook(req, res) {
  const book = await Book.findById(req.params.id).populate('category', 'name slug');
  if (!book) return res.status(404).json({ success: false, message: 'Book not found' });
  res.json({ success: true, data: book });
}

async function createBook(req, res) {
  const book = await Book.create(req.body);
  const subscribers = await Subscription.find({}, 'email').lean();
  let notified = 0;
  for (const subscriber of subscribers) {
    try {
      await sendNewBookNotification(subscriber.email, book);
      notified += 1;
    } catch (error) {
      console.error(`New book notification failed for ${subscriber.email}:`, error.message);
    }
  }
  res.status(201).json({ success: true, message: 'Book created successfully', data: book, notificationsSent: notified });
}

async function updateBook(req, res) {
  const updates = { ...req.body };
  if (updates.discountPrice === null) {
    delete updates.discountPrice;
    updates.$unset = { discountPrice: 1 };
  }
  const book = await Book.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
  if (!book) return res.status(404).json({ success: false, message: 'Book not found' });
  res.json({ success: true, message: 'Book updated successfully', data: book });
}

async function deleteBook(req, res) {
  const book = await Book.findByIdAndDelete(req.params.id);
  if (!book) return res.status(404).json({ success: false, message: 'Book not found' });
  res.json({ success: true, message: 'Book deleted successfully' });
}

module.exports = { listBooks, getBook, createBook, updateBook, deleteBook };
