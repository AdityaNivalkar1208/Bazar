const router = require('express').Router();
const auth  = require('../middleware/authMiddleware');
const Order = require('../models/Order');
const Cart  = require('../models/Cart');

// Place order
router.post('/', auth, async (req, res) => {
  const { items, total, address, name, phone, payment } = req.body;
  const orderId = 'BZR' + Date.now().toString().slice(-6);
  const order = await Order.create({
    user: req.user.id, orderId, items, total, address, name, phone, payment
  });
  // Clear cart
  await Cart.findOneAndUpdate({ user: req.user.id }, { items: [] });
  res.json(order);
});

// Get all orders for user
router.get('/', auth, async (req, res) => {
  const orders = await Order.find({ user: req.user.id }).sort({ createdAt: -1 });
  res.json(orders);
});

// Track single order
router.get('/:id', auth, async (req, res) => {
  const order = await Order.findOne({ orderId: req.params.id, user: req.user.id });
  if (!order) return res.status(404).json({ message: 'Order not found' });
  res.json(order);
});

module.exports = router;