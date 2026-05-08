# Quick SMS & Mobile Setup (5 Minutes)

## For Mobile Users

### Step 1: Access on Mobile
- Open browser on smartphone
- Navigate to: `http://localhost:5000` (if testing locally)
- Or your deployed URL

### Step 2: Register & Login
```
Email: your-email@gmail.com
Password: secure-password
Phone: 10-digit number
```

### Step 3: Add Emergency Contacts
**IMPORTANT: Include phone numbers with country code**
```
Name: Mother
Phone: +919876543210  ← Include + and country code (91 for India)
Email: mother@email.com
Relationship: Mother
```

### Step 4: Test SOS Alert
1. Go to SOS page
2. **Press and hold** the red button for 3 seconds
3. Watch progress bar fill
4. Get location permission popup
5. Alert sent!

---

## For SMS Setup (10 Minutes)

### Option 1: Using Twilio (Recommended)

#### Step 1: Create Twilio Account
- Go to: https://www.twilio.com/console
- Sign up for free account
- Verify phone number

#### Step 2: Get Credentials
1. Dashboard → Account SID (starts with AC)
2. Copy "Auth Token"
3. Get a Twilio phone number (auto-assigned on signup)

#### Step 3: Update .env File
```env
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your_auth_token_here
TWILIO_PHONE_NUMBER=+1234567890
```

#### Step 4: Restart Server
```bash
npm start
```

#### Step 5: Test SMS
1. Add contact with phone number
2. Trigger SOS alert
3. Check phone for SMS!

### Option 2: Without SMS (Email Only)

If you don't want SMS:
1. Keep .env with placeholder Twilio values
2. Email notifications will still work
3. SMS simply won't be sent (with warning in logs)

---

## Mobile Features Guide

### What Works on Mobile

✅ **Geolocation**
- Automatic GPS capture
- High accuracy location
- Address detection
- Google Maps link generation

✅ **Notifications**
- Email to all contacts
- SMS to contacts with phone numbers
- Real-time success confirmation
- Error notifications

✅ **Responsive Design**
- Large SOS button for easy tapping
- Full-screen optimized layout
- Touch-friendly interface
- Automatic scrolling

✅ **Battery & Network**
- Efficient location fetching
- Minimal data usage
- Works on 4G, 3G, WiFi
- Offline fallback (last known location)

### SOS Alert Flow

```
📱 Press & Hold SOS Button (3 seconds)
   ↓
🔍 Request Location Permission
   ↓
📍 Capture GPS Coordinates
   ↓
🌐 Send to Server
   ↓
📧 Email Sent to All Contacts
   ↓
📱 SMS Sent to Contacts (if Twilio configured)
   ↓
✅ Success! Help on the way
```

### Emergency Contacts Features

Each contact can have:
- **Name**: Contact's name
- **Phone**: +[Country Code][Number]
- **Email**: For email notifications
- **Relationship**: Mother, Father, Friend, Police, etc.

Example:
```
Name: Police Station
Phone: +91-9876543210
Email: police@station.com
Relationship: Police
```

---

## Troubleshooting (2 Minutes)

### Problem: "Location services not available"
**Fix:** 
- Enable location on phone
- Allow app to access location
- Try WiFi + mobile data together

### Problem: SMS not received
**Fix:**
- Check .env has valid Twilio credentials
- Verify contact phone number format: `+[country][number]`
- Check server logs for "Twilio not configured" message
- Test at: https://www.twilio.com/console/sms/logs

### Problem: App won't load on phone
**Fix:**
- Check phone is connected to same WiFi (for localhost testing)
- Or use deployed URL, not localhost
- Ensure server is running: `npm start`

### Problem: Contact didn't receive alert
**Fix:**
- Verify phone number: should be 10+ digits with country code
- Check email too - at least email should work
- Verify Twilio account has credits (free trial may be exhausted)

---

## Performance Tips

### For Battery Life
- Disable high accuracy after first use
- Close app after alert sent
- Clear browser cache regularly

### For Data Usage
- SMS is ~160 bytes (very small)
- Location data is ~1KB
- Alert record: ~5KB
- **Total per alert: ~7KB (minimal)**

### For Reliability
- Add 3-5 emergency contacts
- Mix SMS and email addresses
- Add police station phone if available
- Update contacts monthly

---

## Testing Checklist

- [ ] Account registered
- [ ] Emergency contacts added (with phone numbers)
- [ ] Location services enabled
- [ ] Can access SOS page
- [ ] Can hold SOS button 3 seconds
- [ ] Received confirmation (alert, email, or SMS)
- [ ] Alert visible in dashboard history
- [ ] Can see location on Google Maps link

---

## Numbers to Know

| Metric | Value |
|--------|-------|
| SOS Hold Duration | 3 seconds |
| Location Timeout | 10 seconds |
| SMS Delivery Time | 1-5 seconds |
| Email Delivery Time | 30-60 seconds |
| Data per Alert | ~7KB |
| SMS Cost (India) | Free (receive only) |
| SMS Cost (US) | $0.0075/SMS |

---

## Common SMS Messages

### What Users Receive (Email)
```
EMERGENCY SOS ALERT

Dear [Contact Name],

[User Name] has triggered an emergency SOS alert. 
This is an urgent request for immediate assistance.

Name: [User Name]
Phone: [User Phone]
Email: [User Email]

Location Details:
Latitude: 28.704059
Longitude: 77.102490
Accuracy: 12 meters

📍 View Location on Google Maps: [Link]

Please respond immediately!
```

### What Users Receive (SMS)
```
EMERGENCY ALERT 🚨
[User Name] needs immediate help!
Location: 28.704059, 77.102490
[Google Maps Link]
Status: ACTIVE
```

---

## Important Notes

⚠️ **Privacy**
- Location is only shared in emergency
- Never stored permanently without alert
- SMS contains only location & alert status
- Email sent to trusted contacts only

⚠️ **Security**
- Use strong passwords
- Keep Twilio/Gmail credentials secret
- Don't commit .env to Git
- Change JWT_SECRET in production

⚠️ **Legal**
- Verify SMS is legal in your region
- Get consent before adding contacts
- Keep contact list updated
- Document all SOS triggers

---

## Next Steps

1. **Setup Phase**
   - Configure Twilio or use email-only
   - Add 3-5 emergency contacts
   - Test SOS alert

2. **Testing Phase**
   - Verify location accuracy
   - Check email notifications
   - Confirm SMS delivery
   - Test on actual phone

3. **Deployment Phase**
   - Deploy to cloud (Heroku, AWS, etc)
   - Update .env with production credentials
   - Enable HTTPS/SSL
   - Monitor logs and alerts

---

**Questions?** Check MOBILE_SMS_GUIDE.md for detailed documentation.

**Last Updated:** January 2025
