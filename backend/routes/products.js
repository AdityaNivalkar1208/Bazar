const router = require('express').Router();
const Product = require('../models/Product');

router.get('/', async (req, res) => {
  try {
    const { cat, search, page = 1, limit = 8 } = req.query;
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
        hasNext: Number(page) < totalPages,
        hasPrev: Number(page) > 1,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;