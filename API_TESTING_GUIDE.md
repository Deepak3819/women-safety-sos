# 🧪 API TESTING GUIDE - Women Safety SOS

## 📌 Base URL
```
http://localhost:5000
```

---

## 🔑 Authentication

All protected endpoints require JWT token in Authorization header:
```
Authorization: Bearer <token>
```

---

## 📝 API Endpoints

### 1️⃣ USER REGISTRATION
**Endpoint**: `POST /api/auth/register`

**Request**:
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "phone": "9876543210",
  "password": "SecurePass123",
  "confirmPassword": "SecurePass123",
  "address": "New York, NY"
}
```

**Response** (Success):
```json
{
  "success": true,
  "message": "User registered successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "phone": "9876543210"
  }
}
```

**Testing with cURL**:
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "phone": "9876543210",
    "password": "SecurePass123",
    "confirmPassword": "SecurePass123",
    "address": "New York"
  }'
```

---

### 2️⃣ USER LOGIN
**Endpoint**: `POST /api/auth/login`

**Request**:
```json
{
  "email": "john@example.com",
  "password": "SecurePass123"
}
```

**Response** (Success):
```json
{
  "success": true,
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "phone": "9876543210",
    "emergencyContacts": []
  }
}
```

**Testing with cURL**:
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "SecurePass123"
  }'
```

---

### 3️⃣ GET USER PROFILE
**Endpoint**: `GET /api/auth/profile`  
**Authentication**: Required ✅

**Response** (Success):
```json
{
  "success": true,
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "phone": "9876543210",
    "address": "New York, NY",
    "emergencyContacts": [
      {
        "_id": "507f1f77bcf86cd799439012",
        "name": "Jane Doe",
        "phone": "9876543211",
        "email": "jane@example.com",
        "relationship": "Sister"
      }
    ],
    "isActive": true,
    "createdAt": "2024-01-18T10:00:00.000Z",
    "lastLogin": "2024-01-18T12:30:00.000Z"
  }
}
```

**Testing with cURL**:
```bash
curl -X GET http://localhost:5000/api/auth/profile \
  -H "Authorization: Bearer <your_token>"
```

---

### 4️⃣ UPDATE USER PROFILE
**Endpoint**: `PUT /api/auth/profile`  
**Authentication**: Required ✅

**Request**:
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "phone": "9876543210",
  "address": "Los Angeles, CA"
}
```

**Response** (Success):
```json
{
  "success": true,
  "message": "Profile updated successfully",
  "user": { ... }
}
```

---

### 5️⃣ ADD EMERGENCY CONTACT
**Endpoint**: `POST /api/auth/emergency-contact`  
**Authentication**: Required ✅

**Request**:
```json
{
  "name": "Jane Doe",
  "phone": "9876543211",
  "email": "jane@example.com",
  "relationship": "Sister"
}
```

**Response** (Success):
```json
{
  "success": true,
  "message": "Emergency contact added successfully",
  "user": { ... }
}
```

**Testing with cURL**:
```bash
curl -X POST http://localhost:5000/api/auth/emergency-contact \
  -H "Authorization: Bearer <your_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Jane Doe",
    "phone": "9876543211",
    "email": "jane@example.com",
    "relationship": "Sister"
  }'
```

---

### 6️⃣ DELETE EMERGENCY CONTACT
**Endpoint**: `DELETE /api/auth/emergency-contact/:contactId`  
**Authentication**: Required ✅

**Response** (Success):
```json
{
  "success": true,
  "message": "Emergency contact deleted successfully",
  "user": { ... }
}
```

---

### 7️⃣ TRIGGER SOS ALERT
**Endpoint**: `POST /api/sos/trigger`  
**Authentication**: Required ✅  
**Important**: Requires location permission

**Request**:
```json
{
  "latitude": 28.6139,
  "longitude": 77.2090,
  "address": "Delhi, India",
  "accuracy": 15
}
```

**Response** (Success):
```json
{
  "success": true,
  "message": "SOS alert triggered successfully",
  "alert": {
    "id": "507f1f77bcf86cd799439013",
    "status": "active",
    "contactsNotified": 3,
    "location": {
      "latitude": 28.6139,
      "longitude": 77.2090,
      "address": "Delhi, India",
      "accuracy": 15
    },
    "googleMapsLink": "https://maps.google.com/?q=28.6139,77.2090"
  }
}
```

**Testing with cURL**:
```bash
curl -X POST http://localhost:5000/api/sos/trigger \
  -H "Authorization: Bearer <your_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "latitude": 28.6139,
    "longitude": 77.2090,
    "address": "Delhi, India",
    "accuracy": 15
  }'
```

---

### 8️⃣ GET MY ALERTS
**Endpoint**: `GET /api/sos/my-alerts`  
**Authentication**: Required ✅

**Response** (Success):
```json
{
  "success": true,
  "count": 2,
  "alerts": [
    {
      "_id": "507f1f77bcf86cd799439013",
      "userId": "507f1f77bcf86cd799439011",
      "userName": "John Doe",
      "userEmail": "john@example.com",
      "userPhone": "9876543210",
      "location": {
        "latitude": 28.6139,
        "longitude": 77.2090,
        "address": "Delhi, India",
        "accuracy": 15
      },
      "status": "active",
      "severity": "high",
      "description": "Emergency SOS Alert",
      "googleMapsLink": "https://maps.google.com/?q=28.6139,77.2090",
      "createdAt": "2024-01-18T14:30:00.000Z"
    }
  ]
}
```

---

### 9️⃣ GET ALERT BY ID
**Endpoint**: `GET /api/sos/alert/:alertId`  
**Authentication**: Required ✅

**Response** (Success):
```json
{
  "success": true,
  "alert": { ... }
}
```

---

### 🔟 UPDATE ALERT
**Endpoint**: `PUT /api/sos/alert/:alertId`  
**Authentication**: Required ✅

**Request**:
```json
{
  "status": "resolved",
  "responseNotes": "Help arrived on time",
  "responderName": "Officer Smith"
}
```

**Response** (Success):
```json
{
  "success": true,
  "message": "Alert updated successfully",
  "alert": { ... }
}
```

---

### 1️⃣1️⃣ GET ALL ALERTS (Admin)
**Endpoint**: `GET /api/sos/all-alerts`  
**Authentication**: Required ✅

**Query Parameters**:
- `status`: active|acknowledged|resolved|cancelled (optional)
- `days`: Number of days to filter (optional)

**Example**:
```
GET /api/sos/all-alerts?status=active&days=7
```

**Response** (Success):
```json
{
  "success": true,
  "count": 5,
  "alerts": [ ... ]
}
```

---

## ✅ Status Codes

| Code | Meaning | Example |
|------|---------|---------|
| 200 | OK | Successful GET/PUT request |
| 201 | Created | Successful POST request |
| 400 | Bad Request | Invalid input data |
| 401 | Unauthorized | Missing or invalid token |
| 403 | Forbidden | User doesn't have access |
| 404 | Not Found | Resource not found |
| 500 | Server Error | Internal server error |

---

## 🧪 Testing Tools

### Postman
1. Import collection from API
2. Set variables: `{{base_url}}`, `{{token}}`
3. Run tests in sequence

### Insomnia
Similar to Postman - import and test

### cURL (Command Line)
See examples above for each endpoint

### Thunder Client (VS Code)
Built-in VS Code extension for API testing

---

## 📊 Test Scenarios

### Scenario 1: Complete User Journey
```
1. Register → Get token
2. Add emergency contact
3. View profile
4. Trigger SOS alert
5. View alert history
6. Update alert status
```

### Scenario 2: Authentication Tests
```
1. Login with correct credentials → Success
2. Login with wrong password → Fail (401)
3. Register duplicate email → Fail (400)
4. Access protected endpoint without token → Fail (401)
```

### Scenario 3: Emergency Alert Tests
```
1. Trigger SOS with valid location → Success
2. Trigger SOS without location → Fail
3. View own alerts → Success
4. View others' alerts → Fail (403)
```

---

## 📧 Email Testing

When testing email functionality:

1. Check spam/promotions folder
2. Verify sender email
3. Check email content
4. Click location link
5. Verify contact information

---

## 🔍 Common Issues & Solutions

| Issue | Solution |
|-------|----------|
| 401 Unauthorized | Check token format, ensure Bearer prefix |
| 404 Not Found | Verify endpoint URL spelling |
| 400 Bad Request | Check JSON syntax, required fields |
| 500 Server Error | Check server logs, verify .env |
| CORS Error | Ensure server is running |

---

## 💡 Testing Tips

1. **Save Token**: Copy token after login for protected endpoints
2. **Test Order**: Register → Login → Add Contact → Trigger Alert
3. **Location Data**: Use real coordinates or test with fixed values
4. **Email**: Use test email addresses
5. **Batch Testing**: Use Postman collections for automation

---

## 📋 Test Checklist

- [ ] Register new user
- [ ] Login with valid credentials
- [ ] Login with invalid credentials
- [ ] Get user profile
- [ ] Update profile
- [ ] Add emergency contact
- [ ] Delete emergency contact
- [ ] Trigger SOS alert
- [ ] Get my alerts
- [ ] View specific alert
- [ ] Update alert status
- [ ] Get all alerts
- [ ] Test error handling
- [ ] Verify email notifications

---

**Happy Testing!** 🚀

