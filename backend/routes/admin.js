const router  = require('express').Router();
const jwt     = require('jsonwebtoken');
const path    = require('path');
const fs      = require('fs');
const Admin   = require('../models/Admin');
const User    = require('../models/User');
const Product = require('../models/Product');
const Order   = require('../models/Order');
const auth    = require('../middleware/adminMiddleware');
const upload  = require('../config/gridfs');

const signAdmin = (id, name) =>
  jwt.sign({ id, name, isAdmin: true }, process.env.JWT_SECRET, { expiresIn: '8h' });

// POST /api/admin/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ message: 'Email and password required' });
    const admin = await Admin.findOne({ email });
    if (!admin || !(await admin.matchPassword(password)))
      return res.status(401).json({ message: 'Invalid credentials' });
    res.json({
      token: signAdmin(admin._id, admin.name),
      admin: { name: admin.name, email: admin.email, role: admin.role },
    });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// POST /api/admin/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, superSecret } = req.body;
    if (superSecret !== process.env.ADMIN_SECRET)
      return res.status(403).json({ message: 'Forbidden' });
    if (await Admin.findOne({ email }))
      return res.status(400).json({ message: 'Email already registered' });
    const admin = await Admin.create({ name, email, password });
    res.json({ token: signAdmin(admin._id, admin.name), admin: { name: admin.name, email: admin.email } });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET /api/admin/me
router.get('/me', auth, async (req, res) => {
  try {
    const admin = await Admin.findById(req.admin.id).select('-password');
    res.json(admin);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

/* ─────────────────────────────────────
   PRODUCTS (full CRUD with GridFS images)
───────────────────────────────────── */

// GET /api/admin/products  (add pagination + search)
router.get('/products', auth, async (req, res) => {
  try {
    const { cat, search, page = 1, limit = 12 } = req.query;
    const filter = {};
    if (cat)    filter.cat  = cat;
    if (search) filter.name = { $regex: search, $options: 'i' };

    const total    = await Product.countDocuments(filter);
    const products = await Product.find(filter)
      .sort({ id: 1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const totalPages = Math.ceil(total / limit) || 1;
    res.json({
      products,
      pagination: {
        page: Number(page), totalPages, total,
        hasNext: page < totalPages, hasPrev: page > 1,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/admin/products
router.post('/products', auth, upload.single('image'), async (req, res) => {
  try {
    const { id, name, cat, price, emoji, desc } = req.body;
    if (!id || !name || !cat || !price || !desc)
      return res.status(400).json({ message: 'All fields are required' });

    if (await Product.findOne({ id: Number(id) }))
      return res.status(400).json({ message: 'Product ID already exists' });

    const product = await Product.create({
      id: Number(id), name, cat,
      price: Number(price),
      emoji: emoji || '📦', desc,
      imageName: req.file ? req.file.filename : null,
    });
    res.status(201).json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/admin/products/:productId
router.put('/products/:productId', auth, upload.single('image'), async (req, res) => {
  try {
    const { name, cat, price, emoji, desc } = req.body;
    const update = { name, cat, price: Number(price), emoji, desc };
    if (req.file) update.imageName = req.file.filename;

    // Delete old image if replacing
    if (req.file) {
      const old = await Product.findById(req.params.productId);
      if (old?.imageName) {
        const oldPath = path.join(__dirname, '..', 'uploads', old.imageName);
        if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      }
    }

    const product = await Product.findByIdAndUpdate(
      req.params.productId, update, { new: true }
    );
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/admin/products/:productId
router.delete('/products/:productId', auth, async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.productId);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    // Clean up image file
    if (product.imageName) {
      const imgPath = path.join(__dirname, '..', 'uploads', product.imageName);
      if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
    }
    res.json({ message: 'Product deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* ─────────────────────────────────────
   ORDERS
───────────────────────────────────── */
router.get('/orders', auth, async (req, res) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.search) filter.$or = [
      { orderId: { $regex: req.query.search, $options: 'i' } },
      { name:    { $regex: req.query.search, $options: 'i' } },
    ];
    const orders = await Order.find(filter).populate('user', 'name email').sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.get('/orders/:orderId', auth, async (req, res) => {
  try {
    const order = await Order.findOne({ orderId: req.params.orderId }).populate('user', 'name email');
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json(order);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.patch('/orders/:id/status', auth, async (req, res) => {
  try {
    const { status } = req.body;
    const valid = ['Pending','Processing','Shipped','Delivered'];
    if (!valid.includes(status))
      return res.status(400).json({ message: `Invalid status. Must be one of: ${valid.join(', ')}` });
    let order = await Order.findById(req.params.id).catch(() => null);
    if (!order) order = await Order.findOne({ orderId: req.params.id });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    order.status = status; await order.save();
    res.json({ message: 'Status updated', order });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.delete('/orders/:id', auth, async (req, res) => {
  try {
    let order = await Order.findByIdAndDelete(req.params.id).catch(() => null);
    if (!order) order = await Order.findOneAndDelete({ orderId: req.params.id });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json({ message: 'Order deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

/* ─────────────────────────────────────
   USERS
───────────────────────────────────── */
router.get('/users', auth, async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    const userIds = users.map(u => u._id);
    const orderCounts = await Order.aggregate([
      { $match: { user: { $in: userIds } } },
      { $group: { _id: '$user', count: { $sum: 1 } } },
    ]);
    const countMap = Object.fromEntries(orderCounts.map(o => [o._id.toString(), o.count]));
    res.json(users.map(u => ({ ...u.toObject(), orderCount: countMap[u._id.toString()] || 0 })));
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.get('/users/:id', auth, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    const orders = await Order.find({ user: req.params.id }).sort({ createdAt: -1 });
    res.json({ ...user.toObject(), orders });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

/* ─────────────────────────────────────
   DASHBOARD
───────────────────────────────────── */
router.get('/dashboard', auth, async (req, res) => {
  try {
    const [totalOrders, pendingOrders, totalUsers, totalProducts, revenueAgg] = await Promise.all([
      Order.countDocuments(),
      Order.countDocuments({ status: 'Pending' }),
      User.countDocuments(),
      Product.countDocuments(),
      Order.aggregate([{ $group: { _id: null, total: { $sum: '$total' } } }]),
    ]);
    const statusBreakdown = await Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]);
    res.json({ totalOrders, pendingOrders, totalUsers, totalProducts, totalRevenue: revenueAgg[0]?.total || 0, statusBreakdown });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;