const router = require('express').Router();
const auth = require('../middleware/authMiddleware');
const User = require('../models/User');

router.get('/me', auth, async (req, res) => {
  const user = await User.findById(req.user.id).select('-password');
  res.json(user);
});

router.put('/address', auth, async (req, res) => {
  const user = await User.findByIdAndUpdate(
    req.user.id,
    { address: req.body.address },
    { new: true }
  ).select('-password');
  res.json(user);
});

module.exports = router;