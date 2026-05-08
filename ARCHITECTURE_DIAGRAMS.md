# Women Safety SOS - Architecture & Data Flow Diagrams

## 1. SMS Notification Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                   USER TRIGGERS SOS ALERT                       │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
        ┌─────────────────────────────────────────┐
        │  REQUEST GEOLOCATION PERMISSION         │
        │  (Browser Geolocation API)              │
        └─────────────────────────────────────────┘
                        │
        ┌───────────────┴───────────────┐
        │                               │
        ▼ (GRANTED)                     ▼ (DENIED)
     ✅ GPS                          ❌ ERROR
                                      Stop Alert
             │
             ▼
    ┌──────────────────────────────┐
    │  CAPTURE LOCATION DATA       │
    │  • Latitude                  │
    │  • Longitude                 │
    │  • Accuracy (meters)         │
    │  • Address                   │
    └──────────────────────────────┘
             │
             ▼
    ┌──────────────────────────────┐
    │  SEND TO BACKEND API         │
    │  POST /api/sos/trigger       │
    └──────────────────────────────┘
             │
             ▼
    ┌──────────────────────────────┐
    │  BACKEND PROCESSES ALERT     │
    │  • Create Alert Record       │
    │  • Get Emergency Contacts    │
    │  • Generate Maps Link        │
    └──────────────────────────────┘
             │
             ▼
    ┌────────────────────────────────────────────┐
    │              SEND NOTIFICATIONS            │
    └────────────────────────────────────────────┘
             │
    ┌────────┴────────┐
    │                 │
    ▼                 ▼
┌──────────────┐  ┌──────────────┐
│ EMAIL SEND   │  │ SMS SEND     │
│ (Nodemailer) │  │ (Twilio)     │
└──────────────┘  └──────────────┘
    │                 │
    ├─Append HTML  ├─Format Message
    ├─Location     ├─Add Maps Link
    ├─Maps Link    ├─Include Status
    └─Contact Info └─Send via Twilio
    │                 │
    ▼                 ▼
┌──────────────────────────────────┐
│  UPDATE DATABASE                 │
│  • Mark emails sent              │
│  • Mark SMS sent                 │
│  • Record timestamps             │
│  • Track delivery status         │
└──────────────────────────────────┘
             │
             ▼
┌──────────────────────────────────┐
│  SEND SUCCESS TO FRONTEND        │
│  • Alert ID                      │
│  • Contact count                 │
│  • Maps link                     │
│  • Delivery status               │
└──────────────────────────────────┘
             │
             ▼
┌──────────────────────────────────┐
│  SHOW SUCCESS CONFIRMATION       │
│  ✅ Alerts sent                  │
│  📧 Email delivered              │
│  📱 SMS delivered                │
│  📍 View Location on Maps        │
└──────────────────────────────────┘
```

---

## 2. Mobile Request Flow

```
┌─────────────────────────────────────────────────────────────────┐
│              MOBILE USER ACCESSES APPLICATION                   │
│             http://localhost:5000 or deployed URL               │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
                    ┌──────────────────┐
                    │  LOAD HOMEPAGE   │
                    │  index.html      │
                    └──────────────────┘
                              │
                              ▼
                    ┌──────────────────┐
                    │  AUTHENTICATE    │
                    │  Check JWT Token │
                    └──────────────────┘
                    │         │
        ┌───────────┴─────────┴─────────────┐
        │ (Logged In)         (Not Logged)  │
        ▼                     ▼
    DASHBOARD          LOGIN/REGISTER
        │                   │
        ▼                   ▼
┌─────────────────┐  ┌──────────────────┐
│  ADD CONTACTS   │  │  AUTH SCREEN     │
│  WITH PHONE     │  │  • Email input   │
│  • Name         │  │  • Password      │
│  • +[Country]   │  │  • Phone (10 dig)│
│  • Email        │  │  • Verify        │
│  • Relationship │  │  • Register      │
└─────────────────┘  └──────────────────┘
        │                   │
        ▼                   ▼
┌─────────────────────────────────────────┐
│        NAVIGATE TO SOS PAGE             │
│              /sos                       │
└─────────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────┐
│         LOAD SOS.HTML PAGE              │
│  Responsive Design:                     │
│  • Mobile: Full screen (≤576px)        │
│  • Tablet: Two columns (576-768px)     │
│  • Desktop: Three columns (>768px)     │
└─────────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────┐
│  DISPLAY SOS BUTTON              │
│  Size Responsive:                │
│  • Mobile: 140px diameter        │
│  • Tablet: 160px diameter        │
│  • Desktop: 200px diameter       │
└──────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────┐
│  SHOW EMERGENCY CONTACTS         │
│  • Load from API                 │
│  • Display preview               │
│  • Show relationships            │
└──────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────┐
│  USER PRESSES & HOLDS BUTTON     │
│  Duration: 3 seconds             │
│  Progress: Circular bar fills    │
└──────────────────────────────────┘
         │
         ├─Release Early? → Cancel (No alert)
         │
         └─Hold 3 seconds → Trigger SOS
                  │
                  ▼
          [SMS NOTIFICATION FLOW]
           (See Diagram 1)
```

---

## 3. Database Schema & Relationships

```
┌──────────────────────────────────────────────────────────────┐
│                     USERS COLLECTION                         │
├──────────────────────────────────────────────────────────────┤
│                                                              │
│  _id: ObjectId                                              │
│  firstName: String                                          │
│  lastName: String                                           │
│  email: String (UNIQUE)                                     │
│  phone: String (10-digit)                                   │
│  password: String (bcrypt hashed)                           │
│  address: String                                            │
│  isActive: Boolean                                          │
│  createdAt: Date                                            │
│  lastLogin: Date                                            │
│                                                             │
│  ┌─ emergencyContacts: [{                                   │
│  │    name: String                                          │
│  │    phone: String (+country code)                         │
│  │    email: String                                         │
│  │    relationship: String                                  │
│  │  }]                                                       │
│  └─ (Array of embedded documents)                            │
│                                                              │
└──────────────────────────────────────────────────────────────┘
           │
           │ (References)
           │
           ▼
┌──────────────────────────────────────────────────────────────┐
│                    ALERTS COLLECTION                         │
├──────────────────────────────────────────────────────────────┤
│                                                              │
│  _id: ObjectId                                              │
│  userId: ObjectId (FK to Users)                             │
│  userName: String (Denormalized)                            │
│  userEmail: String (Denormalized)                           │
│  userPhone: String (Denormalized)                           │
│  status: String (ENUM: active|acknowledged|resolved)        │
│  severity: String (ENUM: low|medium|high|critical)          │
│  description: String                                        │
│  googleMapsLink: String                                     │
│  createdAt: Date (Indexed)                                  │
│  acknowledgedAt: Date                                       │
│  resolvedAt: Date                                           │
│                                                              │
│  ┌─ location: {                                              │
│  │    latitude: Number                                      │
│  │    longitude: Number                                     │
│  │    accuracy: Number (meters)                             │
│  │    address: String                                       │
│  │  }                                                        │
│  └─ (Embedded document)                                      │
│                                                              │
│  ┌─ emergencyContacts: [{              (Copy from User)     │
│  │    name: String                                          │
│  │    phone: String                                         │
│  │    email: String                                         │
│  │    relationship: String                                  │
│  │    notificationSent: Boolean                             │
│  │    emailSent: Boolean        (NEW)                       │
│  │    smsSent: Boolean          (NEW)                       │
│  │  }]                                                       │
│  └─ (Array with tracking fields)                            │
│                                                              │
└──────────────────────────────────────────────────────────────┘
```

---

## 4. Component Architecture

```
┌────────────────────────────────────────────────────────────────┐
│                    FRONTEND LAYER                              │
├────────────────────────────────────────────────────────────────┤
│                                                                │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │ index.html   │  │ register.html │  │ login.html   │         │
│  │ (Landing)    │  │ (Auth Form)   │  │ (Auth Form)  │         │
│  └──────────────┘  └──────────────┘  └──────────────┘         │
│                                                                │
│  ┌──────────────┐  ┌──────────────────────────────────────┐   │
│  │ sos.html     │  │ dashboard.html                       │   │
│  │              │  │ • Profile Tab                        │   │
│  │ • SOS Button │  │ • Alerts Tab                         │   │
│  │ • Hold Timer │  │ • Contacts Tab                       │   │
│  │ • Progress   │  │ • Settings Tab                       │   │
│  │ • Success    │  │ • Sidebar Navigation                 │   │
│  │ • Maps Link  │  │                                      │   │
│  └──────────────┘  └──────────────────────────────────────┘   │
│         │                       │                              │
│         └───────────┬───────────┘                              │
│                     ▼                                          │
│  ┌──────────────────────────────────────────────────────┐    │
│  │            CSS STYLING (style.css)                   │    │
│  │  • Responsive Breakpoints (<576px, 576-768px, >768px)│    │
│  │  • Mobile Optimizations                              │    │
│  │  • Animations & Transitions                          │    │
│  │  • Color Scheme (Red for emergency)                  │    │
│  └──────────────────────────────────────────────────────┘    │
│         │                                                     │
│         ▼                                                     │
│  ┌──────────────────────────────────────────────────────┐    │
│  │          JAVASCRIPT MODULES                         │    │
│  │                                                      │    │
│  │  ┌────────────────────────────────────────────┐    │    │
│  │  │ auth.js                                    │    │    │
│  │  │ • Login/Register Form Handling             │    │    │
│  │  │ • Token Management (localStorage)          │    │    │
│  │  │ • API Calls to /api/auth/*                 │    │    │
│  │  │ • Form Validation                          │    │    │
│  │  └────────────────────────────────────────────┘    │    │
│  │                                                      │    │
│  │  ┌────────────────────────────────────────────┐    │    │
│  │  │ dashboard.js                               │    │    │
│  │  │ • Load User Profile                        │    │    │
│  │  │ • Fetch Alerts & Contacts                  │    │    │
│  │  │ • Add/Delete Contacts                      │    │    │
│  │  │ • Tab Navigation                           │    │    │
│  │  │ • Form Submissions                         │    │    │
│  │  └────────────────────────────────────────────┘    │    │
│  │                                                      │    │
│  │  ┌────────────────────────────────────────────┐    │    │
│  │  │ sos.js                                     │    │    │
│  │  │ • Geolocation Check                        │    │    │
│  │  │ • SOS Button Press/Hold Detection          │    │    │
│  │  │ • 3-Second Timer Management                │    │    │
│  │  │ • Progress Bar Animation                   │    │    │
│  │  │ • API Call to /api/sos/trigger             │    │    │
│  │  │ • Success/Error State Display              │    │    │
│  │  │ • Contact Preview Loading                  │    │    │
│  │  └────────────────────────────────────────────┘    │    │
│  └──────────────────────────────────────────────────────┘    │
│                     │                                         │
└─────────────────────┼─────────────────────────────────────────┘
                      │
                      │ HTTP/HTTPS Requests
                      │
                      ▼
┌────────────────────────────────────────────────────────────────┐
│                    BACKEND LAYER (Node.js/Express)            │
├────────────────────────────────────────────────────────────────┤
│                                                                │
│  ┌──────────────────────────────────────────────────────┐    │
│  │ app.js - Main Server                                │    │
│  │ • Express server setup                              │    │
│  │ • Route mounting                                    │    │
│  │ • Middleware stack (CORS, bodyParser, auth)         │    │
│  │ • Static file serving (public folder)               │    │
│  │ • Error handling                                    │    │
│  └──────────────────────────────────────────────────────┘    │
│         │                                                     │
│         ▼                                                     │
│  ┌──────────────────────────────────────────────────────┐    │
│  │ ROUTES & CONTROLLERS                                │    │
│  │                                                      │    │
│  │  ┌─────────────────────────────────────────────┐   │    │
│  │  │ authRoutes.js → authController.js           │   │    │
│  │  │ • POST /register     → User.create          │   │    │
│  │  │ • POST /login        → User.findOne         │   │    │
│  │  │ • GET /profile       → User.findById        │   │    │
│  │  │ • PUT /profile       → User.findByIdUpdate  │   │    │
│  │  │ • POST /emergency-contact                   │   │    │
│  │  │ • DELETE /emergency-contact/:id             │   │    │
│  │  └─────────────────────────────────────────────┘   │    │
│  │                                                      │    │
│  │  ┌─────────────────────────────────────────────┐   │    │
│  │  │ sosRoutes.js → sosController.js             │   │    │
│  │  │ • POST /trigger      → Create Alert + Send  │   │    │
│  │  │ • GET /my-alerts     → Fetch User Alerts    │   │    │
│  │  │ • GET /alert/:id     → Get Specific Alert   │   │    │
│  │  │ • PUT /alert/:id     → Update Alert Status  │   │    │
│  │  │ • GET /all-alerts    → Admin Function       │   │    │
│  │  └─────────────────────────────────────────────┘   │    │
│  └──────────────────────────────────────────────────────┘    │
│         │                                                     │
│         ▼                                                     │
│  ┌──────────────────────────────────────────────────────┐    │
│  │ MIDDLEWARE                                           │    │
│  │ • middleware/auth.js - JWT Verification             │    │
│  └──────────────────────────────────────────────────────┘    │
│         │                                                     │
└─────────┼──────────────────────────────────────────────────────┘
          │
          ▼
┌────────────────────────────────────────────────────────────────┐
│                 NOTIFICATION LAYER                             │
├────────────────────────────────────────────────────────────────┤
│                                                                │
│  ┌──────────────────────┐      ┌──────────────────────┐       │
│  │ NODEMAILER + GMAIL   │      │ TWILIO SMS API       │       │
│  │                      │      │                      │       │
│  │ • Email Setup        │      │ • SMS Setup          │       │
│  │ • Auth Tokens        │      │ • Phone Numbers      │       │
│  │ • HTML Templates     │      │ • Message Formatting │       │
│  │ • Send Emails        │      │ • Send SMS           │       │
│  │ • Track Status       │      │ • Track Delivery     │       │
│  └──────────────────────┘      └──────────────────────┘       │
│         │                              │                      │
│         └──────────────┬───────────────┘                       │
│                        ▼                                       │
│              EXTERNAL SERVICES                                │
│              • Google Gmail SMTP                              │
│              • Twilio SMS Service                             │
│              • Google Maps API                                │
└────────────────────────────────────────────────────────────────┘
          │                          │
          ▼                          ▼
    RECIPIENTS                  RECIPIENTS
    Email Inbox             SMS Phone Device
```

---

## 5. Mobile Responsive Breakpoints

```
┌──────────────────────────────────────────────────────────────┐
│                  RESPONSIVE BREAKPOINTS                       │
├──────────────────────────────────────────────────────────────┤
│                                                              │
│  MOBILE PHONES (< 576px)                                     │
│  ┌────────────────────────────────────────────────────┐     │
│  │  Device Examples: iPhone SE, Galaxy S10, OnePlus  │     │
│  │  Screen Width: 280px - 575px                      │     │
│  │                                                    │     │
│  │  Layout:                                           │     │
│  │  • Full-screen single column                      │     │
│  │  • No sidebar (hidden)                            │     │
│  │  • SOS Button: 140px diameter                     │     │
│  │  • Touch targets: 44px minimum                    │     │
│  │  • Fonts: 14px-16px body text                     │     │
│  │  • Padding: 15px all sides                        │     │
│  │  • Sticky navbar: 56px height                     │     │
│  │                                                    │     │
│  │  CSS Applied:                                      │     │
│  │  @media (max-width: 576px) { }                    │     │
│  └────────────────────────────────────────────────────┘     │
│                                                              │
│  TABLETS (576px - 768px)                                     │
│  ┌────────────────────────────────────────────────────┐     │
│  │  Device Examples: iPad Mini, Galaxy Tab S6        │     │
│  │  Screen Width: 576px - 767px                      │     │
│  │                                                    │     │
│  │  Layout:                                           │     │
│  │  • Two-column layout option                       │     │
│  │  • No sidebar (hidden)                            │     │
│  │  • SOS Button: 160px diameter                     │     │
│  │  • Enhanced spacing: 20px padding                 │     │
│  │  • Fonts: 15px-18px body text                     │     │
│  │  • Card layout: Grid with 2 columns               │     │
│  │                                                    │     │
│  │  CSS Applied:                                      │     │
│  │  @media (max-width: 768px) { }                    │     │
│  └────────────────────────────────────────────────────┘     │
│                                                              │
│  DESKTOP (> 768px)                                           │
│  ┌────────────────────────────────────────────────────┐     │
│  │  Device Examples: Laptops, Desktop PCs, iPads     │     │
│  │  Screen Width: 768px+                             │     │
│  │                                                    │     │
│  │  Layout:                                           │     │
│  │  • Three-column layout (sidebar + content)        │     │
│  │  • Sidebar visible: 300px width                   │     │
│  │  • SOS Button: 200px diameter                     │     │
│  │  • Full padding: 40px all sides                   │     │
│  │  • Fonts: 16px body text                          │     │
│  │  • Card layout: Grid with 3+ columns              │     │
│  │  • Hover effects enabled                          │     │
│  │  • Multi-column dashboard                         │     │
│  │                                                    │     │
│  │  CSS Applied:                                      │     │
│  │  Default (no media query)                         │     │
│  └────────────────────────────────────────────────────┘     │
│                                                              │
└──────────────────────────────────────────────────────────────┘

Visual Scale:
─────────────────────────────────────────────────────────────

< 576px              576px              768px              1200px
│                    │                  │                  │
└────────────────────┴──────────────────┴──────────────────┴────
  MOBILE              TABLET             LAPTOP          DESKTOP
                                        LARGE TABLET
```

---

## 6. State Management Flow

```
┌────────────────────────────────────────────────────────┐
│              FRONTEND STATE MANAGEMENT                 │
├────────────────────────────────────────────────────────┤
│                                                        │
│  localStorage                                         │
│  ├─ JWT Token (from login)                           │
│  ├─ User ID                                           │
│  └─ Auth Status                                       │
│       │                                               │
│       ▼                                               │
│  Page Load                                            │
│  ├─ Check Token Exists                               │
│  ├─ Validate Not Expired                             │
│  └─ Redirect if Needed                               │
│       │                                               │
│       ├─ Token Valid → Load Dashboard                │
│       └─ Token Expired → Login Page                  │
│                                                        │
│  During Alert:                                        │
│  ├─ sosTriggered = false (initial)                   │
│  ├─ currentPosition = null                           │
│  ├─ sosTimer = null                                  │
│  ├─ sosProgress = 0                                  │
│  └─ isHolding = false                                │
│       │                                               │
│       ├─ User Presses Button                         │
│       │  ├─ isHolding = true                         │
│       │  └─ sosTimer starts                          │
│       │                                               │
│       ├─ sosProgress increments (0-3000ms)           │
│       │  └─ Progress bar updates visually            │
│       │                                               │
│       └─ At 3000ms                                   │
│          ├─ isHolding = false                        │
│          ├─ sosTriggered = true                      │
│          └─ Trigger SOS Function                    │
│                                                        │
└────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────┐
│              BACKEND STATE MANAGEMENT                  │
├────────────────────────────────────────────────────────┤
│                                                        │
│  Request Validation                                   │
│  ├─ JWT Token Check                                  │
│  ├─ User Exists Check                                │
│  ├─ Location Data Check                              │
│  └─ Emergency Contacts Check                         │
│       │                                               │
│       ▼                                               │
│  Alert Creation                                       │
│  ├─ Create Alert Record (status: "active")           │
│  ├─ Capture Timestamp                                │
│  ├─ Generate Maps Link                               │
│  └─ Copy Emergency Contacts                          │
│       │                                              │
│       ▼                                              │
│  Notification Process                                │
│  ├─ Email Send Attempts (parallel)                   │
│  │  ├─ Success: Mark emailSent = true                │
│  │  └─ Error: Log & Continue                         │
│  │                                                   │
│  └─ SMS Send Attempts (parallel, if Twilio enabled)  │
│     ├─ Success: Mark smsSent = true                  │
│     └─ Error: Log & Continue                         │
│                                                      │
│  Response                                            │
│  ├─ Return Alert ID                                  │
│  ├─ Return Contact Count                             │
│  ├─ Return Maps Link                                 │
│  └─ Return Success Status                            │
│                                                      │
│  Database Update                                     │
│  ├─ Alert Record Saved                               │
│  ├─ notificationSent = true                          │
│  ├─ emailSent = true/false                           │
│  └─ smsSent = true/false                             │
│                                                        │
└────────────────────────────────────────────────────────┘
```

---

## 7. Security & Encryption Flow

```
┌──────────────────────────────────────────────────────────┐
│                   AUTHENTICATION FLOW                     │
├──────────────────────────────────────────────────────────┤
│                                                          │
│  User Registration:                                      │
│                                                          │
│  Plain Text Password (user input)                        │
│           │                                              │
│           ▼                                              │
│  Bcryptjs Hashing (10 salt rounds)                      │
│           │                                              │
│           ▼                                              │
│  Hashed Password (stored in database)                   │
│  Example: $2a$10$x7J8kL9...                             │
│           │                                              │
│           ├─ Never logged                               │
│           ├─ Never transmitted                          │
│           └─ Never stored in plain text                 │
│                                                          │
│  User Login:                                             │
│                                                          │
│  User Input: password123                                │
│           │                                              │
│           ▼                                              │
│  Backend Comparison:                                    │
│  bcrypt.compare(input, hashedFromDB)                    │
│           │                                              │
│           ├─ Matches → Generate JWT                     │
│           └─ No Match → Return 401 Unauthorized         │
│                                                          │
│  JWT Generation:                                        │
│  { userId, email, iat, exp }                            │
│           │                                              │
│           ▼                                              │
│  Sign with Secret Key                                   │
│  (stored in environment variable)                       │
│           │                                              │
│           ▼                                              │
│  JWT Token (7-day expiry)                               │
│  eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...                │
│           │                                              │
│           ├─ Stored in localStorage (client)            │
│           └─ Sent in Authorization header               │
│                                                          │
│  Protected API Requests:                                │
│                                                          │
│  Headers: { Authorization: "Bearer [JWT]" }             │
│           │                                              │
│           ▼                                              │
│  Backend Middleware: auth.js                            │
│           │                                              │
│           ├─ Extract token from header                  │
│           ├─ Verify signature                           │
│           ├─ Check expiration                           │
│           ├─ Get userId from payload                    │
│           │                                              │
│           ├─ Valid → Continue to endpoint               │
│           └─ Invalid → Return 401 Unauthorized          │
│                                                          │
└──────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────┐
│                DATA TRANSMISSION SECURITY                │
├──────────────────────────────────────────────────────────┤
│                                                          │
│  HTTP (Development)                                      │
│  ├─ Unencrypted transmission                            │
│  ├─ Use for localhost testing only                      │
│  └─ NEVER in production                                 │
│                                                          │
│  HTTPS (Production)                                      │
│  ├─ SSL/TLS encryption                                  │
│  ├─ Certificate required                                │
│  ├─ All data encrypted in transit                       │
│  └─ Domain verification                                 │
│                                                          │
│  Request/Response Encryption:                            │
│                                                          │
│  Client                                 Server         │
│  ├─ Prepare Data                                        │
│  ├─ HTTPS Encrypt                                       │
│  ├─ Send Request ──────────────────────>                │
│  │                                    ├─ HTTPS Decrypt │
│  │                                    ├─ Process Data  │
│  │                                    ├─ Check Auth    │
│  │                                    ├─ Validate      │
│  │                                    ├─ Query DB      │
│  │                                    ├─ Prepare Resp  │
│  │  <───────────────────── Send Response               │
│  │                    ├─ HTTPS Encrypt                 │
│  ├─ HTTPS Decrypt                                       │
│  └─ Process Response                                    │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

---

## 8. Performance Optimization Strategies

```
┌──────────────────────────────────────────────────────────┐
│             FRONTEND OPTIMIZATION                         │
├──────────────────────────────────────────────────────────┤
│                                                          │
│  1. Lazy Loading                                         │
│     ├─ Load images on demand                            │
│     ├─ Defer non-critical JS                            │
│     └─ Load CSS asynchronously                          │
│                                                          │
│  2. Minification                                         │
│     ├─ Minify CSS (~40% size reduction)                 │
│     ├─ Minify JS (~25% size reduction)                  │
│     └─ Minify HTML (~15% size reduction)                │
│                                                          │
│  3. Compression                                          │
│     ├─ Enable gzip (standard)                           │
│     ├─ Compress images (WebP format)                    │
│     └─ Compress fonts (WOFF2)                           │
│                                                          │
│  4. Caching                                              │
│     ├─ Browser cache (localStorage for tokens)          │
│     ├─ HTTP cache headers                               │
│     └─ Service Worker (offline support)                 │
│                                                          │
│  5. Resource Optimization                                │
│     ├─ Remove unused CSS/JS                             │
│     ├─ Optimize critical path                           │
│     ├─ Defer non-critical scripts                       │
│     └─ Inline critical CSS                              │
│                                                          │
└──────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────┐
│             BACKEND OPTIMIZATION                          │
├──────────────────────────────────────────────────────────┤
│                                                          │
│  1. Database Optimization                                │
│     ├─ Index frequently queried fields                  │
│     │  ├─ userId                                        │
│     │  ├─ email                                         │
│     │  ├─ createdAt                                     │
│     │  └─ status                                        │
│     ├─ Denormalize data (copy in alerts)                │
│     ├─ Connection pooling                               │
│     └─ Query optimization                               │
│                                                          │
│  2. API Optimization                                     │
│     ├─ Response compression (gzip)                      │
│     ├─ Pagination for large datasets                    │
│     ├─ Field selection (?fields=field1,field2)          │
│     ├─ Caching headers                                  │
│     └─ Rate limiting                                    │
│                                                          │
│  3. Parallel Processing                                  │
│     ├─ Send emails in parallel (Promise.all)            │
│     ├─ Send SMS in parallel (Promise.all)               │
│     ├─ Non-blocking operations                          │
│     └─ Async/await for better control                   │
│                                                          │
│  4. Memory Optimization                                  │
│     ├─ Reuse database connections                       │
│     ├─ Stream large files                               │
│     ├─ Clean up timers/intervals                        │
│     └─ Monitor memory leaks                             │
│                                                          │
└──────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────┐
│             DEPLOYMENT OPTIMIZATION                       │
├──────────────────────────────────────────────────────────┤
│                                                          │
│  1. Infrastructure                                       │
│     ├─ Use CDN for static assets                        │
│     ├─ Load balancing for high traffic                  │
│     ├─ Database replication                             │
│     └─ Geographic distribution                          │
│                                                          │
│  2. Monitoring                                           │
│     ├─ Uptime monitoring (99.9% target)                 │
│     ├─ Error tracking (Sentry, LogRocket)               │
│     ├─ Performance monitoring (NewRelic)                │
│     └─ Analytics (Google Analytics, custom)             │
│                                                          │
│  3. Scaling                                              │
│     ├─ Horizontal scaling (multiple servers)            │
│     ├─ Vertical scaling (more powerful server)          │
│     ├─ Auto-scaling (based on load)                     │
│     └─ Queue system (Bull, Celery)                      │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

---

**Diagram Summary**: These 8 diagrams show the complete flow of the Women Safety SOS system, from user interaction on mobile devices through SMS notifications, database storage, component architecture, responsive design, state management, security, and performance optimization.

