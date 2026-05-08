# ⚡ QUICK START GUIDE - Women Safety SOS

## 🚀 5-Minute Setup

### Step 1: Install Dependencies (1 minute)
```bash
npm install
```

### Step 2: Configure Environment (1 minute)
Create `.env` file with:
```
MONGODB_URI=mongodb://localhost:27017/women-safety-sos
PORT=5000
JWT_SECRET=your_secret_key_123
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
NODE_ENV=development
```

### Step 3: Start MongoDB (1 minute)
```bash
# Terminal 1 - MongoDB
mongod
```

### Step 4: Start Server (1 minute)
```bash
# Terminal 2 - Server
npm start
# or with auto-reload
npm run dev
```

### Step 5: Access Application (1 minute)
- Open: http://localhost:5000
- Register: http://localhost:5000/register
- Login: http://localhost:5000/login

---

## 🧪 Testing the System

### Test User Account
```
Email: test@example.com
Password: Test@123
```

### Test Flow
1. ✅ Go to `/register`
2. ✅ Fill form and create account
3. ✅ Go to `/login` and login
4. ✅ Add emergency contacts in dashboard
5. ✅ Go to `/sos` and trigger alert
6. ✅ Check email for notifications

---

## 📱 Features to Test

- [ ] **Registration** - Create new account
- [ ] **Login** - Access your account
- [ ] **Dashboard** - View profile and alerts
- [ ] **Emergency Contacts** - Add/manage contacts
- [ ] **SOS Alert** - Trigger emergency alert
- [ ] **Alert History** - View past alerts
- [ ] **Email Notifications** - Receive alerts
- [ ] **Location Sharing** - GPS coordinates

---

## 🔧 Configuration

### Gmail Setup (For Emails)
1. Enable 2-Factor Authentication
2. Generate App Password
3. Add to `.env`:
```
EMAIL_USER=your-gmail@gmail.com
EMAIL_PASSWORD=xxxx xxxx xxxx xxxx
```

### MongoDB Atlas (Cloud Database)
```
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/women-safety-sos
```

---

## 📊 Project Statistics

- **Files**: 25+
- **Lines of Code**: 3300+
- **Database Collections**: 2
- **API Endpoints**: 11
- **UI Pages**: 5

---

## 🆘 Troubleshooting

| Issue | Solution |
|-------|----------|
| Port 5000 in use | Change PORT in .env |
| MongoDB connection error | Check MONGODB_URI |
| Emails not sending | Verify Gmail credentials |
| Location not detected | Enable browser location permission |
| CORS error | Ensure server is running |

---

## 📚 Documentation Files

1. **README.md** - Complete documentation
2. **PROJECT_DOCUMENTATION.md** - Detailed project info
3. **CHANGELOG.md** - Version history
4. **This file** - Quick start guide

---

## 🎯 Next Steps

### For Development
- [ ] Install Node.js dependencies
- [ ] Configure MongoDB
- [ ] Setup email service
- [ ] Run application
- [ ] Test all features

### For Deployment
- [ ] Change JWT_SECRET
- [ ] Use HTTPS
- [ ] Configure domain
- [ ] Setup monitoring
- [ ] Enable backups

---

## 💻 System Requirements

- Node.js v14+
- MongoDB v4.4+
- Modern browser (Chrome, Firefox, Safari, Edge)
- Internet connection

---

## 📞 Quick Links

- **GitHub**: [Repository]
- **Issues**: [Report Bug]
- **Email**: support@womensafetysis.com
- **Emergency**: 911

---

## ✨ Key Features Overview

```
┌─────────────────────────────────────────┐
│   Women Safety SOS System               │
├─────────────────────────────────────────┤
│                                         │
│  🔐 User Auth          → JWT Tokens    │
│  📱 Dashboard          → Statistics    │
│  👥 Contacts           → Management    │
│  🆘 SOS Alert          → GPS Enabled   │
│  📧 Email Notify       → HTML Format   │
│  📊 Alert History      → Tracked       │
│  🎨 Modern UI          → Responsive    │
│                                         │
└─────────────────────────────────────────┘
```

---

**Ready to Use! Start with Step 1 above.** 🚀

Last Updated: January 2024
