const express = require('express');
const router = express.Router();
const clientController = require('./client.controller');
const { protect } = require('../../core/middlewares/auth.middleware');

// All client routes are protected (internal dashboard use only)
router.use(protect);

router.get('/', clientController.getClients);
router.get('/:phone', clientController.getClient);

module.exports = router;
