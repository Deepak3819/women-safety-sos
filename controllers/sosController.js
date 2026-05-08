const Alert = require('../models/Alert');
const User = require('../models/User');
const nodemailer = require('nodemailer');
const twilio = require('twilio');

// Configure email transporter (safe initialization)
let transporter = null;

if (process.env.EMAIL_USER && process.env.EMAIL_USER !== 'your-email@gmail.com' && 
    process.env.EMAIL_PASSWORD && process.env.EMAIL_PASSWORD !== 'your-app-password') {
  try {
    transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 587,
      secure: false, // Use TLS (not SSL)
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD
      },
      tls: {
        rejectUnauthorized: false
      }
    });
    console.log('✓ Email transporter configured successfully');
  } catch (error) {
    console.warn('Email transporter initialization error. Email notifications will be skipped:', error.message);
    transporter = null;
  }
} else {
  console.warn('⚠️ EMAIL_USER or EMAIL_PASSWORD not configured. Email notifications will be skipped.');
  console.warn('   Update .env with valid Gmail credentials to enable email alerts.');
}

// Configure Twilio for SMS (only if valid credentials provided)
let twilioClient = null;
const TWILIO_PHONE = process.env.TWILIO_PHONE_NUMBER || '+1234567890';

// Initialize Twilio safely
if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_ACCOUNT_SID.startsWith('AC')) {
  try {
    twilioClient = twilio(
      process.env.TWILIO_ACCOUNT_SID,
      process.env.TWILIO_AUTH_TOKEN
    );
  } catch (error) {
    console.warn('Twilio initialization error. SMS notifications will be skipped:', error.message);
  }
}

// @desc    Trigger SOS alert
// @route   POST /api/sos/trigger
exports.triggerSOS = async (req, res) => {
  try {
    const { latitude, longitude, address, accuracy } = req.body;

    if (!latitude || !longitude) {
      return res.status(400).json({
        success: false,
        message: 'Location coordinates are required'
      });
    }

    const user = await User.findById(req.userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Create Google Maps link
    const googleMapsLink = `https://maps.google.com/?q=${latitude},${longitude}`;

    // Create alert
    const alert = await Alert.create({
      userId: user._id,
      userName: `${user.firstName} ${user.lastName}`,
      userEmail: user.email,
      userPhone: user.phone,
      location: {
        latitude,
        longitude,
        address: address || 'Location detected',
        accuracy
      },
      emergencyContacts: user.emergencyContacts,
      googleMapsLink,
      description: 'Emergency SOS Alert - Immediate Response Required'
    });

    // Send emails and SMS to emergency contacts
    if (user.emergencyContacts && user.emergencyContacts.length > 0) {
      const emailPromises = [];
      
      // Only attempt email if transporter is configured
      if (transporter) {
        user.emergencyContacts.forEach(contact => {
          const emailContent = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: linear-gradient(135deg, #e74c3c 0%, #c0392b 100%); color: white; padding: 20px; border-radius: 10px 10px 0 0;">
              <h2 style="margin: 0; font-size: 28px;">🚨 EMERGENCY SOS ALERT 🚨</h2>
            </div>
            <div style="background: #f8f9fa; padding: 20px; border: 1px solid #dee2e6;">
              <p style="color: #333; font-size: 16px; margin-bottom: 15px;">
                <strong>Dear ${contact.name},</strong>
              </p>
              <p style="color: #e74c3c; font-size: 14px; font-weight: bold; margin-bottom: 20px;">
                ${user.firstName} ${user.lastName} has triggered an emergency SOS alert. This is an urgent request for immediate assistance.
              </p>
              
              <div style="background: white; padding: 15px; border-left: 4px solid #e74c3c; margin-bottom: 20px;">
                <p style="margin: 5px 0;"><strong>Name:</strong> ${user.firstName} ${user.lastName}</p>
                <p style="margin: 5px 0;"><strong>Phone:</strong> ${user.phone}</p>
                <p style="margin: 5px 0;"><strong>Email:</strong> ${user.email}</p>
                <p style="margin: 5px 0;"><strong>Relationship:</strong> ${contact.relationship || 'Emergency Contact'}</p>
                <p style="margin: 5px 0;"><strong>Alert Time:</strong> ${new Date().toLocaleString()}</p>
              </div>

              <div style="background: #fff3cd; padding: 15px; border-left: 4px solid #ffc107; margin-bottom: 20px; border-radius: 4px;">
                <p style="margin: 5px 0;"><strong>Location Details:</strong></p>
                <p style="margin: 5px 0;">Latitude: ${latitude.toFixed(6)}</p>
                <p style="margin: 5px 0;">Longitude: ${longitude.toFixed(6)}</p>
                <p style="margin: 5px 0;">Accuracy: ${accuracy ? accuracy.toFixed(2) + ' meters' : 'N/A'}</p>
                <p style="margin: 5px 0;">${address || 'Location detected'}</p>
              </div>

              <a href="${googleMapsLink}" style="display: inline-block; background: #e74c3c; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-weight: bold; margin-bottom: 20px;">
                📍 View Location on Google Maps
              </a>

              <p style="color: #666; font-size: 13px; margin-bottom: 10px;">
                <strong>Important:</strong> Please respond immediately and contact the person or local authorities if needed. Share the location with nearby help services if required.
              </p>

              <hr style="border: none; border-top: 1px solid #dee2e6; margin: 20px 0;">
              
              <p style="color: #999; font-size: 12px; margin: 0;">
                Alert ID: ${alert._id}<br>
                This is an automated emergency alert system. Please treat this with utmost urgency.
              </p>
            </div>
            <div style="background: #e74c3c; color: white; padding: 10px; text-align: center; font-size: 12px; border-radius: 0 0 10px 10px;">
              Women Safety SOS System - Emergency Alert Network
            </div>
          </div>
        `;

          emailPromises.push(
            transporter.sendMail({
              from: process.env.EMAIL_USER,
              to: contact.email,
              subject: '🚨 URGENT: Emergency SOS Alert - Immediate Assistance Needed',
              html: emailContent
            }).catch(error => {
              console.warn(`Email failed for ${contact.email}:`, error.message);
              return null;
            })
          );
        });
      } else {
        console.warn('Email transporter not configured. Email notifications will not be sent.');
      }

      // Send SMS to contacts with phone numbers (only if Twilio is configured)
      const smsPromises = [];
      
      if (twilioClient) {
        smsPromises.push(...user.emergencyContacts.map(contact => {
          if (contact.phone) {
            const smsMessage = `EMERGENCY ALERT 🚨\n${user.firstName} ${user.lastName} needs immediate help!\nLocation: ${latitude.toFixed(6)}, ${longitude.toFixed(6)}\n${googleMapsLink}\nStatus: ACTIVE`;
            
            // Convert phone number to international format for Twilio (+91 for India)
            let phoneNumber = contact.phone.trim();
            if (!phoneNumber.startsWith('+')) {
              // Assume India country code if not already in international format
              phoneNumber = '+91' + phoneNumber.replace(/[^0-9]/g, '').slice(-10);
            }
            
            return twilioClient.messages.create({
              body: smsMessage,
              from: TWILIO_PHONE,
              to: phoneNumber
            }).catch(error => {
              console.warn(`SMS failed for ${phoneNumber}:`, error.message);
              return null;
            });
          }
          return Promise.resolve(null);
        }));
      } else {
        console.warn('Twilio not configured. SMS notifications will not be sent.');
      }

      try {
        await Promise.all([...emailPromises, ...smsPromises]);
        
        // Update alert to mark notifications as sent
        alert.emergencyContacts = alert.emergencyContacts.map(contact => ({
          ...contact,
          notificationSent: true,
          emailSent: true,
          smsSent: (twilioClient && contact.phone) ? true : false
        }));
        await alert.save();
      } catch (notificationError) {
        console.error('Error sending notifications:', notificationError);
        // Continue even if some notifications fail
      }
    }

    // Send notification email to user
    const userEmailContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #27ae60 0%, #229954 100%); color: white; padding: 20px; border-radius: 10px 10px 0 0;">
          <h2 style="margin: 0; font-size: 24px;">✓ SOS Alert Sent Successfully</h2>
        </div>
        <div style="background: #f8f9fa; padding: 20px;">
          <p style="color: #333; font-size: 16px;">
            Your emergency SOS alert has been successfully triggered and sent to ${user.emergencyContacts.length} emergency contact(s).
          </p>
          <p style="color: #666; margin-top: 20px;">
            <strong>Location Coordinates:</strong><br>
            Latitude: ${latitude.toFixed(6)}<br>
            Longitude: ${longitude.toFixed(6)}
          </p>
          <p style="color: #e74c3c; font-weight: bold; margin-top: 20px;">
            Help is on the way. Stay safe!
          </p>
        </div>
      </div>
    `;

    // Send user notification email if transporter is configured
    if (transporter) {
      try {
        await transporter.sendMail({
          from: process.env.EMAIL_USER,
          to: user.email,
          subject: '✓ Your SOS Alert Has Been Sent',
          html: userEmailContent
        });
      } catch (error) {
        console.warn('Failed to send user notification email:', error.message);
      }
    }

    res.status(201).json({
      success: true,
      message: 'SOS alert triggered successfully',
      alert: {
        id: alert._id,
        status: alert.status,
        contactsNotified: user.emergencyContacts.length,
        location: alert.location,
        googleMapsLink: alert.googleMapsLink
      }
    });
  } catch (error) {
    console.error('Trigger SOS error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error while triggering SOS'
    });
  }
};

// @desc    Get all alerts for a user
// @route   GET /api/sos/my-alerts
exports.getMyAlerts = async (req, res) => {
  try {
    const alerts = await Alert.find({ userId: req.userId }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: alerts.length,
      alerts
    });
  } catch (error) {
    console.error('Get alerts error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error'
    });
  }
};

// @desc    Get alert by ID
// @route   GET /api/sos/alert/:alertId
exports.getAlertById = async (req, res) => {
  try {
    const alert = await Alert.findById(req.params.alertId).populate('userId', 'firstName lastName email phone');

    if (!alert) {
      return res.status(404).json({
        success: false,
        message: 'Alert not found'
      });
    }

    // Check if user has access to this alert
    if (alert.userId._id.toString() !== req.userId && req.userRole !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this alert'
      });
    }

    res.status(200).json({
      success: true,
      alert
    });
  } catch (error) {
    console.error('Get alert error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error'
    });
  }
};

// @desc    Update alert status
// @route   PUT /api/sos/alert/:alertId
exports.updateAlert = async (req, res) => {
  try {
    const { status, responseNotes, responderName } = req.body;

    let alert = await Alert.findById(req.params.alertId);

    if (!alert) {
      return res.status(404).json({
        success: false,
        message: 'Alert not found'
      });
    }

    if (status) {
      alert.status = status;
      
      if (status === 'acknowledged') {
        alert.acknowledgedAt = new Date();
      } else if (status === 'resolved') {
        alert.resolvedAt = new Date();
      }
    }

    if (responseNotes) alert.responseNotes = responseNotes;
    if (responderName) alert.responderName = responderName;

    await alert.save();

    res.status(200).json({
      success: true,
      message: 'Alert updated successfully',
      alert
    });
  } catch (error) {
    console.error('Update alert error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error'
    });
  }
};

// @desc    Get all alerts (Admin only)
// @route   GET /api/sos/all-alerts
exports.getAllAlerts = async (req, res) => {
  try {
    const { status, days } = req.query;
    let query = {};

    if (status) {
      query.status = status;
    }

    if (days) {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - parseInt(days));
      query.createdAt = { $gte: startDate };
    }

    const alerts = await Alert.find(query)
      .populate('userId', 'firstName lastName email phone')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: alerts.length,
      alerts
    });
  } catch (error) {
    console.error('Get all alerts error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error'
    });
  }
};
