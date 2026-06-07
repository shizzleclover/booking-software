const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  default_price: {
    type: Number,
    required: true,
  },
  duration_minutes: {
    type: Number,
    required: true,
  }
}, { timestamps: true });

module.exports = mongoose.model('Service', serviceSchema);
