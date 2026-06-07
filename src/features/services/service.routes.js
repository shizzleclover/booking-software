const express = require('express');
const router = express.Router();
const serviceController = require('./service.controller');
const { protect } = require('../../core/middlewares/auth.middleware');

// Public route to get services (for the public viewer to know what can be booked, though currently PRD says viewers just text Doyin)
// Let's make fetching all services public for the frontend to list, but modifying requires auth.
router.route('/')
  .get(serviceController.getServices)
  .post(protect, serviceController.createService);

router.route('/:id')
  .get(serviceController.getService)
  .put(protect, serviceController.updateService)
  .delete(protect, serviceController.deleteService);

module.exports = router;
