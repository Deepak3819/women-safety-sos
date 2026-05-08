# Fix Email Alerts - Quick Setup Guide

## Problem
The SOS alerts are failing with error: **"Invalid login: 535-5.7.8 Username and Password not accepted"**

**Root Cause**: Your `.env` file has placeholder credentials instead of real Gmail credentials.

## Solution - 3 Simple Steps

### Step 1: Get Gmail App Password

Gmail doesn't allow regular passwords for third-party apps. You need an "App Password":

1. **Go to**: https://myaccount.google.com/apppasswords
   - You must have 2-Factor Authentication (2FA) enabled
   - If not enabled, enable it first: https://myaccount.google.com/security

2. **In App Passwords page**:
   - Select "Mail" in the first dropdown
   - Select "Windows Computer" in the second dropdown
   - Click "Generate"

3. **Copy the 16-character password** shown (format: `xxxx xxxx xxxx xxxx`)

### Step 2: Update .env File

Replace the placeholder values:

**Current (❌ BROKEN)**:
```env
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
```

**New (✅ WORKING)**:
```env
EMAIL_USER=your.actual.email@gmail.com
EMAIL_PASSWORD=xyzw abcd efgh ijkl
```

**Example** (with made-up credentials):
```env
EMAIL_USER=deepa.sharma@gmail.com
EMAIL_PASSWORD=abcd efgh ijkl mnop
```

### Step 3: Restart Server

```bash
npm start
```

The server will now be able to send email alerts! ✅

---

## Optional: Configure SMS (Twilio)

For SMS alerts, you also need:

1. **Create Twilio Account**:
   - Go to: https://www.twilio.com/console
   - Sign up (free trial available)

2. **Get Your Credentials**:
   - Account SID (starts with "AC...")
   - Auth Token
   - Twilio Phone Number

3. **Update .env**:
```env
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your-auth-token-here
TWILIO_PHONE_NUMBER=+1234567890
```

4. **Add Phone Numbers to Emergency Contacts**
   - When adding emergency contacts, include phone numbers
   - Format: `+1XXXXXXXXXX` (with country code)

---

## Testing

After updating `.env` and restarting:

1. **Register a new account**
2. **Add emergency contact** with:
   - Name
   - Email (required)
   - Phone (optional, for SMS)
3. **Trigger SOS alert**
4. **Check if email/SMS arrives** ✅

---

## Troubleshooting

### "Still getting email errors"
- ✅ Verify you used the **App Password**, not your regular Gmail password
- ✅ Make sure you copied all 16 characters (including spaces)
- ✅ Restart the server after updating `.env`
- ✅ Check .env file is saved

### "Email works but SMS doesn't"
- ✅ Twilio credentials not configured yet
- ✅ Contact phone numbers must have country code (e.g., `+91...` for India)

### "Server won't start"
- ✅ Make sure MongoDB is running
- ✅ Check `.env` file syntax (no extra spaces, proper format)

---

## Security Notes

⚠️ **Never commit .env to Git** - it contains sensitive credentials

This file should be in `.gitignore`:
```
.env
.env.local
```

For production, use environment variables set on the server itself.
