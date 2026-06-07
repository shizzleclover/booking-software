const express = require('express');
const router = express.Router();
const bookingController = require('./booking.controller');
const { protect } = require('../../core/middlewares/auth.middleware');

// Public route
router.get('/availability', bookingController.getPublicAvailability);

// Protected routes (Dashboard)
router.use(protect);

router.route('/')
  .get(bookingController.getSchedule)
  .post(bookingController.createBooking);

router.get('/metrics', bookingController.getDashboardMetrics);
router.post('/quick-input', bookingController.parseQuickInput);
router.put('/:id', bookingController.updateBookingStatus);

module.exports = router;
