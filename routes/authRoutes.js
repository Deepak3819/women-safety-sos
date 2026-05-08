const express = require('express');
const authController = require('../controllers/authController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Public routes
router.post('/register', authController.register);
router.post('/login', authController.login);

// Protected routes
router.get('/profile', protect, authController.getProfile);
router.put('/profile', protect, authController.updateProfile);
router.post('/emergency-contact', protect, authController.addEmergencyContact);
router.delete('/emergency-contact/:contactId', protect, authController.deleteEmergencyContact);

module.exports = router;
