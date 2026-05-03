 const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name:        { type: String, required: true, trim: true },
  price:       { type: Number, required: true, min: 0 },
  available:   { type: Boolean, default: true },
  category:    { type: String, trim: true },
  description: { type: String, trim: true },
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);
