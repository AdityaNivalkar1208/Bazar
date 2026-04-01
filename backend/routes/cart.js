const router = require('express').Router();
const auth = require('../middleware/authMiddleware');
const Cart = require('../models/Cart');

// Get cart
router.get('/', auth, async (req, res) => {
  const cart = await Cart.findOne({ user: req.user.id }) || { items: [] };
  res.json(cart.items);
});

// Sync full cart (called on every change from frontend)
router.put('/', auth, async (req, res) => {
  const cart = await Cart.findOneAndUpdate(
    { user: req.user.id },
    { items: req.body.items },
    { upsert: true, new: true }
  );
  res.json(cart.items);
});

// Clear after order placed
router.delete('/', auth, async (req, res) => {
  await Cart.findOneAndUpdate({ user: req.user.id }, { items: [] });
  res.json({ message: 'Cart cleared' });
});

module.exports = router;