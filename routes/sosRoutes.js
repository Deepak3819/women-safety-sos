const express = require('express');
const sosController = require('../controllers/sosController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Protected routes
router.post('/trigger', protect, sosController.triggerSOS);
router.get('/my-alerts', protect, sosController.getMyAlerts);
router.get('/alert/:alertId', protect, sosController.getAlertById);
router.put('/alert/:alertId', protect, sosController.updateAlert);

// Admin routes
router.get('/all-alerts', protect, sosController.getAllAlerts);

module.exports = router;
