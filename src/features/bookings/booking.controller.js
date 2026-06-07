const bookingService = require('./booking.service');
const aiParser = require('../../core/utils/aiParser');

const createBooking = async (req, res, next) => {
  try {
    const booking = await bookingService.createBooking(req.body);
    const conflict = await bookingService.checkConflict(booking.start_time, booking.end_time, booking._id);
    
    res.status(201).json({ 
      success: true, 
      data: booking,
      warning: conflict ? `Overlaps with another booking (Ends at ${conflict.end_time})` : null
    });
  } catch (error) {
    next(error);
  }
};

const updateBookingStatus = async (req, res, next) => {
  try {
    const updatedBooking = await bookingService.updateBookingStatus(req.params.id, req.body);
    res.status(200).json({ success: true, data: updatedBooking });
  } catch (error) {
    next(error);
  }
};

const getSchedule = async (req, res, next) => {
  try {
    const { start_date, end_date } = req.query;
    if (!start_date || !end_date) {
      return res.status(400).json({ success: false, message: 'Please provide start_date and end_date' });
    }
    const schedule = await bookingService.getSchedule(start_date, end_date);
    res.status(200).json({ success: true, data: schedule });
  } catch (error) {
    next(error);
  }
};

const getPublicAvailability = async (req, res, next) => {
  try {
    const { start_date, end_date } = req.query;
    if (!start_date || !end_date) {
      return res.status(400).json({ success: false, message: 'Please provide start_date and end_date' });
    }
    const availability = await bookingService.getPublicAvailability(start_date, end_date);
    res.status(200).json({ success: true, data: availability });
  } catch (error) {
    next(error);
  }
};

const parseQuickInput = async (req, res, next) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ success: false, message: 'Text input required' });

    // Call AI parsing utility
    const parsedData = await aiParser.parseBookingText(text);
    
    // Instead of creating directly, we return parsed data so Doyin can review, OR we create it directly.
    // PRD: "System parses the text, checks for overlaps... and logs the booking as Pending Deposit."
    // Let's create it directly
    const booking = await bookingService.createBooking(parsedData);
    const conflict = await bookingService.checkConflict(booking.start_time, booking.end_time, booking._id);

    res.status(201).json({ 
      success: true, 
      data: booking,
      warning: conflict ? `Overlaps with another booking (Ends at ${conflict.end_time})` : null
    });
  } catch (error) {
    next(error);
  }
};

const getDashboardMetrics = async (req, res, next) => {
  try {
    const metrics = await bookingService.getDashboardMetrics();
    res.status(200).json({ success: true, data: metrics });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createBooking,
  updateBookingStatus,
  getSchedule,
  getPublicAvailability,
  parseQuickInput,
  getDashboardMetrics
};
