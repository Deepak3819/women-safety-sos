# Women Safety SOS - Mobile & SMS Integration Guide

## Overview

The Women Safety SOS application is fully optimized for mobile users and includes SMS alert functionality for emergency notifications. This guide covers setup, usage, and testing.

---

## Table of Contents

1. [Mobile Optimization](#mobile-optimization)
2. [SMS Integration](#sms-integration)
3. [Configuration](#configuration)
4. [Testing SMS Alerts](#testing-sms-alerts)
5. [Troubleshooting](#troubleshooting)

---

## Mobile Optimization

### Responsive Design

The application is fully responsive and optimized for all device sizes:

#### **Mobile Devices (< 576px)**
- Large, easy-to-tap SOS button (140px diameter)
- Full-screen layout optimized for portrait orientation
- Touch-friendly navigation
- Optimized font sizes for readability
- Automatic scrolling to relevant content

#### **Tablets (576px - 768px)**
- Medium SOS button (160px diameter)
- Two-column layout on larger tablets
- Enhanced spacing for touch interaction
- Optimized navigation

#### **Desktop (> 768px)**
- Full dashboard with sidebar navigation
- Large SOS button (200px diameter)
- Multi-column layouts
- Full feature access

### Mobile Features

#### Location Services
```javascript
// Automatic geolocation detection
- Enabled via device location services
- High accuracy mode (enableHighAccuracy: true)
- Timeout: 10 seconds
- Caches last known position for offline usage
```

#### Geofencing (Permissions)
- Prompts user to enable location on first access
- Clear error messages for permission denial
- Offline fallback using last known location

#### Gesture Support
- **3-Second Press & Hold**: Trigger SOS alert
- Visual progress indicator (circular progress bar)
- Haptic feedback for hold confirmation
- Cancel by releasing button before 3 seconds

#### Optimized UI Elements
- Single-column navigation for mobile
- Sticky header navigation
- Bottom-aligned action buttons
- Large touch targets (minimum 44px)
- High contrast colors for visibility in sunlight

---

## SMS Integration

### Overview

The application sends SMS alerts to emergency contacts alongside email notifications. This dual notification approach ensures:

- **Immediate Notification**: SMS is often faster than email
- **Offline Capability**: Recipients can receive SMS without internet
- **Location Sharing**: SMS includes GPS coordinates and Google Maps link
- **Redundancy**: Multiple notification channels increase reliability

### How SMS Works

#### Trigger Flow
```
User Presses & Holds SOS Button (3 seconds)
    ↓
App Fetches Current Location (GPS)
    ↓
App Sends to Backend API
    ↓
Backend Creates Alert Record
    ↓
Email Notifications Sent (via Nodemailer)
    ↓
SMS Notifications Sent (via Twilio)
    ↓
Success Confirmation to User
```

#### SMS Message Format

```
EMERGENCY ALERT 🚨
[User Name] needs immediate help!
Location: [Latitude], [Longitude]
[Google Maps Link]
Status: ACTIVE
```

**Example:**
```
EMERGENCY ALERT 🚨
Priya Sharma needs immediate help!
Location: 28.704059, 77.102490
https://maps.google.com/?q=28.704059,77.102490
Status: ACTIVE
```

### SMS Notification Tracking

The database tracks SMS delivery status for each contact:

```javascript
emergencyContacts: [{
  name: "Mother",
  phone: "+919876543210",
  email: "mother@email.com",
  relationship: "Mother",
  notificationSent: true,    // Overall status
  emailSent: true,           // Email delivered
  smsSent: true              // SMS delivered
}]
```

---

## Configuration

### Prerequisites

#### For Email Notifications (Gmail)
1. Google Account with 2-Factor Authentication enabled
2. Google App Password (16 characters)
   - Go to: myaccount.google.com/apppasswords
   - Select "Mail" and "Windows Computer"
   - Copy the generated password

#### For SMS Notifications (Twilio)
1. Twilio Account (Free trial available)
   - Visit: https://www.twilio.com/console
   - Verify phone number
   - Get Twilio phone number
   - Copy Account SID and Auth Token

### Environment Setup

Create or update `.env` file in project root:

```env
# MongoDB Connection
MONGODB_URI=mongodb://localhost:27017/women-safety-sos

# Server Port
PORT=5000

# JWT Secret
JWT_SECRET=your_jwt_secret_key_change_this_in_production

# Email Configuration (Gmail)
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password

# SMS Configuration (Twilio)
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your_auth_token_here
TWILIO_PHONE_NUMBER=+1xxxxxxxxxx

# Environment
NODE_ENV=development
```

### Installation Steps

#### 1. Install Dependencies
```bash
npm install
npm install twilio  # Already included in package.json
```

#### 2. Configure Email (Gmail)
```bash
# Get App Password from Google Account
# Update EMAIL_USER and EMAIL_PASSWORD in .env
```

#### 3. Configure SMS (Twilio)
```bash
# Create Free Twilio Account
# Get Account SID, Auth Token, and Phone Number
# Update TWILIO_* variables in .env
```

#### 4. Restart Server
```bash
npm start
```

### Fallback Behavior

If SMS credentials are not configured:
- ✅ Email notifications still work
- ✅ SOS alert is triggered successfully
- ⚠️ SMS alerts are skipped with warning in logs
- 💡 User sees success notification
- 📝 Alert is recorded in database

---

## Testing SMS Alerts

### Test Scenario 1: With Valid Credentials

#### Prerequisites
- Valid Twilio account with funds
- Valid Gmail SMTP credentials
- Emergency contacts with phone numbers added

#### Steps
1. Register a test account at http://localhost:5000/register
2. Go to Dashboard → Emergency Contacts
3. Add test contacts with valid phone numbers
4. Navigate to SOS page
5. Press and hold SOS button for 3 seconds
6. Verify SMS received on test phone

#### Expected Results
- SMS received within 1-5 seconds
- SMS contains coordinates and Google Maps link
- Alert status shows "active"
- Email confirmation received
- Contact notification status shows emailSent: true, smsSent: true

### Test Scenario 2: Without SMS Credentials

#### Prerequisites
- Default placeholder Twilio credentials in .env
- Valid Gmail credentials configured

#### Steps
1. Register test account
2. Add emergency contacts (with phone numbers)
3. Navigate to SOS page
4. Trigger SOS alert
5. Check server logs and alert status

#### Expected Results
- Warning in logs: "Twilio not configured. SMS notifications will not be sent."
- Alert created successfully
- Emails sent to contacts
- Contact notification status shows emailSent: true, smsSent: false
- User sees success message

### Test Using Postman

#### Setup
```
1. Get JWT Token
   POST /api/auth/login
   Body: { "email": "test@test.com", "password": "password123" }
   Response: { "token": "eyJhbGc..." }

2. Add Test Contact
   POST /api/auth/emergency-contact
   Headers: Authorization: Bearer {token}
   Body: {
     "name": "Test Contact",
     "phone": "+919876543210",
     "email": "contact@test.com",
     "relationship": "Friend"
   }

3. Trigger SOS
   POST /api/sos/trigger
   Headers: Authorization: Bearer {token}
   Body: {
     "latitude": 28.704059,
     "longitude": 77.102490,
     "address": "Test Location",
     "accuracy": 10
   }
   Response will show: "contactsNotified": 1
```

#### Verify in Database
```
db.alerts.findOne({ userId: ObjectId("...") })
// Check: emergencyContacts[0].smsSent
```

---

## Troubleshooting

### SMS Not Sending

#### Issue: "Twilio not configured" warning in logs

**Solution:**
1. Verify .env file has valid Twilio credentials
2. Account SID must start with "AC"
3. Restart server: `npm start`

```env
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx  # Must start with AC
TWILIO_AUTH_TOKEN=your_valid_token_here                 # Must be 32 characters
TWILIO_PHONE_NUMBER=+1234567890                         # Must be valid Twilio number
```

#### Issue: Invalid phone number format

**Solution:**
1. Use international format: +[country code][number]
2. Examples:
   - India: +919876543210
   - US: +1234567890
   - UK: +441234567890

```javascript
// Verify phone format in emergency contact form
const phoneRegex = /^\+?[1-9]\d{1,14}$/; // E.164 format
if (!phoneRegex.test(phoneNumber)) {
  alert('Please use international format: +[country code][number]');
}
```

#### Issue: SMS delivery delays

**Solution:**
1. Check Twilio account balance (free trial may have limits)
2. Verify recipient phone is SMS-capable
3. Check network connectivity
4. Review Twilio logs at: https://www.twilio.com/console/sms/logs

### Mobile Location Issues

#### Issue: "Location services not available" on mobile

**Solution:**
1. Enable location services on device
2. Grant app permission to access location
3. Allow high accuracy location
4. Check browser supports Geolocation API

#### Issue: Inaccurate GPS coordinates

**Solution:**
1. Use high accuracy mode (already enabled)
2. Wait for GPS lock (usually 5-30 seconds)
3. Go outside for better satellite signal
4. Disable WiFi-only mode if available

### Email Issues

#### Issue: Emails not received

**Solution:**
1. Verify Gmail App Password (not regular password)
2. Enable "Less secure app access" in Gmail (if not using App Password)
3. Check spam/junk folder
4. Verify contact email addresses are correct

```
Gmail 2FA: myaccount.google.com/apppasswords
Generate 16-character app-specific password
Use this in EMAIL_PASSWORD, not your actual Gmail password
```

### Database Issues

#### Issue: Alert not recorded

**Solution:**
1. Verify MongoDB is running locally
2. Check MongoDB connection string in .env
3. Verify database permissions
4. Check MongoDB logs

```bash
# Start local MongoDB
mongod

# Or verify Atlas connection
# mongodb+srv://user:password@cluster.mongodb.net/dbname
```

---

## Performance Optimization

### Mobile Performance Tips

#### 1. Location Accuracy vs. Battery
```javascript
// Current setting (High Accuracy)
{
  enableHighAccuracy: true,  // Uses GPS + WiFi + Cell
  timeout: 10000,            // 10 second timeout
  maximumAge: 0              // Fresh position required
}

// For battery conservation
{
  enableHighAccuracy: false, // Uses WiFi + Cell only
  timeout: 10000,
  maximumAge: 3600000        // 1 hour cache
}
```

#### 2. Network Optimization
- SMS fallback when email fails
- Retry logic for failed API calls
- Offline alert storage (future feature)
- Progressive enhancement

#### 3. App Performance
- Lazy load dashboard images
- Minify CSS and JavaScript in production
- Enable caching headers
- Compress API responses

### SMS Cost Estimation (Twilio)

| Region | Cost per SMS | Monthly (100 alerts) |
|--------|-------------|----------------------|
| US/Canada | $0.0075 | $0.75 |
| India | $0.00 | $0 (receives only) |
| Europe | $0.10-0.20 | $10-20 |
| Global Average | $0.10 | $10 |

*Prices subject to change. Check Twilio pricing page.*

---

## Future Enhancements

### Phase 2: Advanced SMS Features
- [ ] SMS confirmation replies
- [ ] SMS-based alert acknowledgment
- [ ] Bulk SMS provider integration (faster/cheaper)
- [ ] SMS delivery reports and analytics
- [ ] Fallback SMS providers (AWS SNS, Firebase)

### Phase 3: Mobile App
- [ ] Native iOS app (React Native)
- [ ] Native Android app (React Native)
- [ ] Offline alert triggering
- [ ] Background location tracking
- [ ] Wearable integration (Apple Watch, Fitbit)
- [ ] Push notifications (FCM)

### Phase 4: Communication Channels
- [ ] WhatsApp alerts (Twilio WhatsApp API)
- [ ] Telegram bot integration
- [ ] Voice calls (Twilio Programmable Voice)
- [ ] In-app push notifications
- [ ] SOS beacon via Bluetooth

---

## FAQ

### Q: Will SMS work offline?
**A:** SMS requires cellular network. WiFi-only devices cannot receive SMS. The app requires internet for initial trigger.

### Q: How long until SMS is delivered?
**A:** Typically 1-5 seconds, but can vary by carrier and network congestion.

### Q: Can I customize SMS message?
**A:** Yes, edit SMS template in `/controllers/sosController.js` at the smsMessage variable.

### Q: What if contact doesn't have phone number?
**A:** SMS is skipped for that contact, but email is still sent.

### Q: Is SMS encrypted?
**A:** SMS is not encrypted in transit, but contains only location and alert status.

### Q: Can I use WhatsApp instead of SMS?
**A:** Yes, Twilio WhatsApp API can be integrated (see Phase 3 enhancements).

### Q: How do I test SMS without real phone?
**A:** Use Twilio test credentials with a test phone number, or use Postman API testing.

---

## Support & Resources

### Official Documentation
- [Twilio SMS API](https://www.twilio.com/docs/sms)
- [Nodemailer Email API](https://nodemailer.com/)
- [Geolocation API](https://developer.mozilla.org/en-US/docs/Web/API/Geolocation_API)

### Useful Links
- [Twilio Console](https://www.twilio.com/console)
- [Google App Passwords](https://myaccount.google.com/apppasswords)
- [E.164 Phone Format](https://en.wikipedia.org/wiki/E.164)
- [HTTP Status Codes](https://httpwg.org/specs/rfc7231.html#status.codes)

### Getting Help
1. Check server logs: Look for error messages and warnings
2. Enable debug mode: Set `NODE_ENV=development` in .env
3. Check MongoDB: Verify alert records are created
4. Test API endpoints: Use Postman or curl
5. Review Twilio logs: https://www.twilio.com/console/sms/logs

---

**Last Updated:** January 2025
**Version:** 2.0 (Mobile & SMS Edition)
