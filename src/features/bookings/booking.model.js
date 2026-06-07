const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  client_name: {
    type: String,
    required: true,
    trim: true,
  },
  client_phone: {
    type: String,
    required: true,
    trim: true,
  },
  service_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Service',
    required: true,
  },
  start_time: {
    type: Date,
    required: true,
  },
  end_time: {
    type: Date,
    required: true,
  },
  is_home_service: {
    type: Boolean,
    default: false,
  },
  location_notes: {
    type: String,
    trim: true,
  },
  total_price: {
    type: Number,
    required: true,
  },
  deposit_paid: {
    type: Number,
    default: 0,
  },
  payment_status: {
    type: String,
    enum: ['Unpaid', 'Deposit_Paid', 'Fully_Paid'],
    default: 'Unpaid',
  },
  booking_status: {
    type: String,
    enum: ['Pending', 'Active', 'Cancelled', 'No_Show'],
    default: 'Pending',
  }
}, { timestamps: true });

module.exports = mongoose.model('Booking', bookingSchema);
