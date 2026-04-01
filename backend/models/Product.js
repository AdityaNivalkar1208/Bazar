const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  id:        { type: Number, required: true, unique: true },
  name:      { type: String, required: true },
  cat:       { type: String, required: true },
  price:     { type: Number, required: true },
  emoji:     { type: String, default: '📦' },
  desc:      { type: String, default: '' },
  imageName: { type: String, default: null },                         
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);