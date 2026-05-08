# Women Safety SOS v2.0 - Quick Reference Card

## ⚡ Quick Start (5 Minutes)

### 1. Install & Run
```bash
npm install
npm start
# Server running at http://localhost:5000
```

### 2. Test Account
```
Email: test@example.com
Phone: 9876543210
Password: Test@123
```

### 3. Add Emergency Contact
```
Name: Test Contact
Phone: +919876543210  (include + and country code for SMS)
Email: contact@example.com
Relationship: Friend
```

### 4. Trigger SOS
1. Go to `/sos`
2. **Press & Hold** red button for 3 seconds
3. Allow location access
4. ✅ Alert sent! (Email + SMS if configured)

---

## 📱 Mobile Experience

| Device | SOS Button | Layout |
|--------|-----------|--------|
| Phone (<576px) | 140px | Full screen |
| Tablet (576-768px) | 160px | Two columns |
| Desktop (>768px) | 200px | Three columns |

**All devices**: Fully responsive, touch-optimized

---

## 📧 Notifications

### Email (Always Works)
- Sent via Gmail SMTP
- HTML formatted
- Includes: location, maps link, contact info

### SMS (Optional - Twilio)
```
EMERGENCY ALERT 🚨
[Name] needs immediate help!
Location: 28.704059, 77.102490
[Google Maps Link]
Status: ACTIVE
```

---

## ⚙️ Configuration

### Minimal (.env)
```env
MONGODB_URI=mongodb://localhost:27017/women-safety-sos
PORT=5000
JWT_SECRET=your_secret
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
```

### With SMS (.env)
```env
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your_auth_token_here
TWILIO_PHONE_NUMBER=+1234567890
```

---

## 🔌 API Endpoints (11 Total)

### Auth (6)
```
POST   /api/auth/register
POST   /api/auth/login
GET    /api/auth/profile
PUT    /api/auth/profile
POST   /api/auth/emergency-contact
DELETE /api/auth/emergency-contact/:id
```

### SOS (5)
```
POST   /api/sos/trigger          ← Sends Email + SMS
GET    /api/sos/my-alerts
GET    /api/sos/alert/:id
PUT    /api/sos/alert/:id
GET    /api/sos/all-alerts
```

---

## 📊 Tech Stack

```
Frontend:  HTML5, CSS3, JavaScript, Bootstrap 5
Backend:   Node.js, Express.js, MongoDB
Auth:      JWT, bcryptjs
Email:     Nodemailer, Gmail
SMS:       Twilio (NEW)
Location:  Geolocation API, Google Maps
```

---

## 🧪 Testing

### Manual
1. Register → Add Contacts → Trigger SOS
2. Check email & SMS received
3. View alert history in dashboard
4. Check database for delivery status

### API (Postman)
```bash
Login → Copy token → Add to Bearer header → Test endpoints
See API_TESTING_GUIDE.md for full examples
```

---

## 🚀 Deployment

### Before Production
```bash
# 1. Change JWT_SECRET
JWT_SECRET=generate_random_string

# 2. Setup MongoDB Atlas
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/dbname

# 3. Enable HTTPS/SSL
# Use certificate from Let's Encrypt or your provider

# 4. Test everything
npm start
# Test all features before deploying
```

### Hosting
- **Free**: Heroku, Replit
- **Paid**: AWS, Azure, DigitalOcean, Google Cloud

---

## 📚 Documentation Files

| File | Purpose |
|------|---------|
| QUICK_SMS_SETUP.md | SMS in 5 minutes |
| MOBILE_SMS_GUIDE.md | Complete SMS guide (1,200 lines) |
| API_TESTING_GUIDE.md | Test all endpoints |
| ARCHITECTURE_DIAGRAMS.md | Visual explanation |
| README.md | Full project overview |

---

## 🐛 Troubleshooting

### SMS Not Working
```
1. Verify Twilio credentials in .env
   - Account SID must start with "AC"
   - Auth Token is correct
   - Phone number is valid
2. Restart server: npm start
3. Check server logs for errors
4. Verify contact has phone number
```

### Location Not Working
```
1. Enable location services on device
2. Allow app to access location
3. Refresh browser (Ctrl+F5)
4. Try opening app in private/incognito mode
5. Check GPS signal (go outside if needed)
```

### Email Not Received
```
1. Check .env has valid Gmail app password
   - NOT your regular Gmail password
   - Must be app-specific password
2. Check spam/junk folder
3. Verify contact email address is correct
4. Check server logs for errors
```

---

## 💰 Costs

| Service | Cost |
|---------|------|
| Email (Gmail) | Free |
| SMS (Twilio) | $0-0.20 per SMS |
| Database (MongoDB Atlas) | Free (512MB) |
| Hosting (basic) | $5-50/month |
| Domain | $10-15/year |

---

## ⏱️ Performance

| Metric | Value |
|--------|-------|
| Location Capture | <5 sec |
| SOS API Call | <1 sec |
| Email Delivery | 30-60 sec |
| SMS Delivery | 1-5 sec |
| Data per Alert | ~7KB |

---

## 🔒 Security

✅ Passwords: Hashed with bcryptjs (10 rounds)
✅ Auth: JWT tokens (7-day expiry)
✅ Routes: Protected with JWT middleware
✅ Secrets: Stored in .env (not in code)
✅ HTTPS: Ready for production SSL/TLS
✅ Validation: Input validated on all endpoints
✅ Privacy: Location shared only in emergency

---

## 📞 Quick Commands

```bash
# Start server
npm start

# Install package
npm install [package-name]

# Check dependencies
npm list

# Run with auto-reload (if nodemon installed)
npm run dev

# Check vulnerabilities
npm audit
```

---

## 🎯 SOS Button Features

- **Hold Duration**: 3 seconds
- **Progress Indicator**: Circular progress bar
- **Mobile Size**: 140px (optimized for touch)
- **Desktop Size**: 200px (prominent)
- **Features**:
  - Visual feedback during hold
  - Auto-cancel if released early
  - Geolocation automatic
  - Success confirmation
  - Error notifications

---

## 👥 Emergency Contacts

### Required Fields
- Name
- Relationship (Mother, Father, Friend, Police, etc.)

### Optional Fields for SMS
- Phone (with country code: +[country][number])
- Email (required for email notifications)

### Example
```
Name: Mother
Phone: +919876543210
Email: mother@gmail.com
Relationship: Mother
```

---

## 📍 Location Data

### Captured
- Latitude (decimal degrees)
- Longitude (decimal degrees)
- Accuracy (in meters)
- Address (reverse geocoded)

### Shared Via
- Email: Full details + Google Maps link
- SMS: Coordinates + Google Maps link

### Privacy
- Only shared in emergency
- Only with trusted contacts
- Not stored permanently without alert
- User consent required for access

---

## 🔄 Alert Status Flow

```
INITIAL
  ↓ (User creates alert)
ACTIVE
  ↓ (Contact acknowledges)
ACKNOWLEDGED
  ↓ (Emergency resolved)
RESOLVED
  ↓ (or CANCELLED)
CLOSED
```

---

## 📈 Database Stats

- **Users**: ~2KB per user
- **Alerts**: ~5KB per alert
- **Contacts**: ~500 bytes per contact
- **Indexes**: userId, email, createdAt, status

---

## 🌐 Browser Support

✅ Chrome 65+
✅ Firefox 60+
✅ Safari 11+
✅ Edge 79+
✅ Mobile browsers (all modern)

**Requirements**: Geolocation API, HTTPS (for location)

---

## 📱 Mobile Tips

1. **Enable Location**: Settings → Location → ON
2. **Grant Permission**: Allow app to access location
3. **Network**: Use 4G/WiFi for fastest alerts
4. **Battery**: Location uses battery - OK for emergencies
5. **Testing**: Keep 3-5 test contacts

---

## 🆚 Version Comparison

| Feature | v1.0 | v2.0 |
|---------|------|------|
| Email Alerts | ✅ | ✅ |
| SMS Alerts | ❌ | ✅ (NEW) |
| Mobile UI | Basic | ✅ Optimized |
| GPS Tracking | ✅ | ✅ |
| Contact Mgmt | ✅ | ✅ |
| Responsive | ❌ | ✅ (NEW) |
| Documentation | 2 files | 9 files (NEW) |

---

## 📞 Support Resources

### For Setup
→ QUICK_SMS_SETUP.md

### For SMS Detailed
→ MOBILE_SMS_GUIDE.md

### For API Testing
→ API_TESTING_GUIDE.md

### For Architecture
→ ARCHITECTURE_DIAGRAMS.md

### For Everything
→ README.md

---

## ✅ Verification Checklist

- [ ] Server running on port 5000
- [ ] MongoDB connected
- [ ] Can register account
- [ ] Can login
- [ ] Can add emergency contacts
- [ ] Location services work
- [ ] SOS button triggers
- [ ] Email received
- [ ] SMS received (if configured)
- [ ] Alert in database
- [ ] Dashboard shows alert

---

## 🎓 Learning Path

1. **Start**: QUICK_SMS_SETUP.md (5 min)
2. **Understand**: ARCHITECTURE_DIAGRAMS.md (15 min)
3. **Configure**: Update .env (5 min)
4. **Test**: Trigger SOS alert (10 min)
5. **Deploy**: Follow PROJECT_DOCUMENTATION.md (30 min)
6. **Deep Dive**: MOBILE_SMS_GUIDE.md (1 hour)

---

## 🎉 You're All Set!

✅ SMS system integrated
✅ Mobile optimized
✅ Fully documented
✅ Ready to test
✅ Ready to deploy

**Next Step**: Open http://localhost:5000 and start testing!

---

**Questions?** Check the documentation files listed above.

**Problem?** See the "Troubleshooting" section or relevant guide.

**Ready to deploy?** Follow the deployment checklist in PROJECT_DOCUMENTATION.md

---

**Version**: 2.0 (SMS & Mobile Edition)
**Status**: 🟢 Production Ready
**Last Updated**: January 18, 2025

