const Book = require('../models/Book');
const Order = require('../models/Order');
const User = require('../models/User');
const { sendOrderStatusEmail } = require('../services/email.service');

const statusLabels = {
  pending: 'Gözləyir',
  confirmed: 'Təsdiqlənib',
  shipped: 'Göndərilib',
  delivered: 'Çatdırılıb',
  cancelled: 'Ləğv edilib'
};

async function createOrder(req, res) {
  const requested = req.body.items;
  const ids = requested.map((item) => item.book);
  const books = await Book.find({ _id: { $in: ids } });
  if (books.length !== new Set(ids.map(String)).size) return res.status(400).json({ success: false, message: 'One or more books were not found' });
  const byId = new Map(books.map((book) => [book.id, book]));
  let totalPrice = 0;
  const items = requested.map(({ book, quantity }) => {
    const product = byId.get(String(book));
    if (product.stock < quantity) {
      const error = new Error(`"${product.title}" kitabından kifayət qədər stok yoxdur.`);
      error.statusCode = 400;
      throw error;
    }
    const price = product.discountPrice ?? product.price;
    totalPrice += price * quantity;
    return { book: product._id, quantity, price };
  });
  const order = await Order.create({ ...req.body, user: req.user._id, items, totalPrice });
  const decremented = [];
  try {
    for (const item of items) {
      const result = await Book.updateOne({ _id: item.book, stock: { $gte: item.quantity } }, { $inc: { stock: -item.quantity } });
      if (result.modifiedCount !== 1) {
        const error = new Error('Sifariş yaradılarkən stok dəyişdi. Zəhmət olmasa yenidən cəhd edin.');
        error.statusCode = 409;
        throw error;
      }
      decremented.push(item);
    }
  } catch (error) {
    await Promise.all(decremented.map((item) => Book.updateOne({ _id: item.book }, { $inc: { stock: item.quantity } })));
    await Order.findByIdAndDelete(order._id);
    throw error;
  }
  res.status(201).json({ success: true, message: 'Order created successfully', data: order });
}
async function listOrders(req, res) {
  const filter = req.user.role === 'admin' ? {} : { user: req.user._id };
  res.json({ success: true, data: await Order.find(filter).populate('user', 'firstName lastName email phone').populate('items.book', 'title image').sort({ createdAt: -1 }) });
}
async function getOrder(req, res) {
  const order = await Order.findById(req.params.id).populate('items.book', 'title image').populate('user', 'firstName lastName email phone');
  if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
  if (req.user.role !== 'admin' && order.user._id.toString() !== req.user._id.toString()) return res.status(403).json({ success: false, message: 'Access denied' });
  res.json({ success: true, data: order });
}
async function updateStatus(req, res) {
  const currentOrder = await Order.findById(req.params.id);
  if (!currentOrder) return res.status(404).json({ success: false, message: 'Order not found' });
  const previousStatus = currentOrder.status;
  const order = await Order.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true, runValidators: true });
  if (previousStatus !== order.status) {
    const user = await User.findById(order.user).select('email');
    if (user) {
      try {
        await sendOrderStatusEmail(user.email, order, statusLabels[order.status]);
      } catch (error) {
        console.error(`Order status email failed for ${user.email}:`, error.message);
      }
    }
  }
  res.json({ success: true, message: 'Order status updated successfully', data: order });
}
async function deleteOrder(req, res) {
  const order = await Order.findByIdAndDelete(req.params.id);
  if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
  res.json({ success: true, message: 'Order deleted successfully' });
}
module.exports = { createOrder, listOrders, getOrder, updateStatus, deleteOrder };
