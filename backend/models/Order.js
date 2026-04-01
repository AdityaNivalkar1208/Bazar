const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  user:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  orderId: { type: String, unique: true },
  items:   [{ productId: Number, name: String, emoji: String, price: Number, qty: Number }],
  total:   Number,
  address: String,
  name:    String,
  phone:   String,
  payment: String,
  status:  { type: String, enum: ['Pending','Processing','Shipped','Delivered'], default: 'Pending' },
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);