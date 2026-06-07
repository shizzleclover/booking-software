const Booking = require('./booking.model');
const Service = require('../services/service.model');
const clientService = require('../clients/client.service');

const checkConflict = async (start_time, end_time, excludeBookingId = null) => {
  const query = {
    start_time: { $lt: end_time },
    end_time: { $gt: start_time },
    booking_status: { $in: ['Pending', 'Active'] }
  };
  
  if (excludeBookingId) {
    query._id = { $ne: excludeBookingId };
  }

  const conflict = await Booking.findOne(query);
  return conflict;
};

const createBooking = async (bookingData) => {
  const { client_phone, client_name, service_id, start_time, is_home_service, location_notes, total_price, deposit_paid } = bookingData;

  const service = await Service.findById(service_id);
  if (!service) throw new Error('Service not found');

  // Calculate End Time
  const startTimeObj = new Date(start_time);
  let durationMs = service.duration_minutes * 60 * 1000;
  
  // Lagos Traffic Buffer
  if (is_home_service) {
    durationMs += (60 * 60 * 1000); // Add 60 mins buffer
  }

  const end_time = new Date(startTimeObj.getTime() + durationMs);

  // Note: We don't block on conflict as per PRD (Doyin retains 100% control, we just warn).
  // The warning will be handled by the controller/frontend.

  let payment_status = 'Unpaid';
  if (deposit_paid >= total_price) payment_status = 'Fully_Paid';
  else if (deposit_paid > 0) payment_status = 'Deposit_Paid';

  const booking = await Booking.create({
    client_name,
    client_phone,
    service_id,
    start_time,
    end_time,
    is_home_service,
    location_notes,
    total_price: total_price || service.default_price,
    deposit_paid,
    payment_status,
  });

  // Automatically update CRM
  await clientService.createOrUpdateClient(client_phone, client_name, deposit_paid, true);

  return booking;
};

const updateBookingStatus = async (id, updates) => {
  const oldBooking = await Booking.findById(id);
  if (!oldBooking) throw new Error('Booking not found');

  const updated = await Booking.findByIdAndUpdate(id, updates, { new: true });
  
  // If payment changed, update CRM revenue (very simplified logic for MVP)
  if (updates.deposit_paid !== undefined && updates.deposit_paid > oldBooking.deposit_paid) {
     const difference = updates.deposit_paid - oldBooking.deposit_paid;
     await clientService.createOrUpdateClient(updated.client_phone, updated.client_name, difference, false);
  }

  return updated;
};

const getSchedule = async (start_date, end_date) => {
  return await Booking.find({
    start_time: { $gte: new Date(start_date) },
    end_time: { $lte: new Date(end_date) }
  }).populate('service_id', 'name duration_minutes').sort({ start_time: 1 });
};

// Public viewer logic: returns only busy blocks (start to end) without client names
const getPublicAvailability = async (start_date, end_date) => {
  const bookings = await Booking.find({
    start_time: { $gte: new Date(start_date) },
    end_time: { $lte: new Date(end_date) },
    booking_status: { $in: ['Pending', 'Active'] }
  }).sort({ start_time: 1 }).select('start_time end_time -_id');

  return bookings;
};

const getDashboardMetrics = async () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);

  // Today's Expected Revenue
  const todaysBookings = await Booking.find({
    start_time: { $gte: today, $lt: tomorrow },
    booking_status: { $in: ['Active', 'Pending'] }
  });
  const expectedToday = todaysBookings.reduce((sum, b) => sum + b.total_price, 0);

  // Total Outstanding Balances (across all time for active/pending bookings)
  const allActiveBookings = await Booking.find({
    payment_status: { $in: ['Unpaid', 'Deposit_Paid'] },
    booking_status: { $in: ['Active', 'Pending'] }
  });
  const totalOutstanding = allActiveBookings.reduce((sum, b) => sum + (b.total_price - b.deposit_paid), 0);

  // Total Monthly Revenue (based on fully paid or deposits of this month)
  // Simplified: sum of all deposit_paid for bookings this month
  const monthlyBookings = await Booking.find({
    start_time: { $gte: startOfMonth, $lte: endOfMonth },
    booking_status: { $in: ['Active', 'Pending'] }
  });
  const monthlyRevenue = monthlyBookings.reduce((sum, b) => sum + b.deposit_paid, 0); // Only counting what has been paid

  return {
    expected_today: expectedToday,
    total_outstanding: totalOutstanding,
    monthly_revenue: monthlyRevenue,
    todays_appointments: todaysBookings.length
  };
};

module.exports = {
  checkConflict,
  createBooking,
  updateBookingStatus,
  getSchedule,
  getPublicAvailability,
  getDashboardMetrics
};
