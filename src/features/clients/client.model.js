const mongoose = require('mongoose');

const clientSchema = new mongoose.Schema({
  phone_number: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },
  name: {
    type: String,
    trim: true,
  },
  total_revenue: {
    type: Number,
    default: 0,
  },
  lifetime_bookings: {
    type: Number,
    default: 0,
  }
}, { timestamps: true });

module.exports = mongoose.model('Client', clientSchema);
