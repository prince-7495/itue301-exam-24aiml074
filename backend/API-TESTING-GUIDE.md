# SwiftParcel API Testing Guide

## Prerequisites
- MongoDB running on `mongodb://127.0.0.1:27017`
- Backend server running on `http://localhost:5000`
- Postman, Thunder Client, or cURL

---

## Base URL
```
http://localhost:5000/api/v1
```

---

## Test Sequence

### 1. Health Check (GET)
**URL:** `GET /api/v1/health`

**Expected Response (200):**
```json
{
  "success": true,
  "message": "SwiftParcel API is running",
  "timestamp": "2026-12-08T..."
}
```

---

### 2. Register Customer (POST)
**URL:** `POST /api/v1/auth/register`

**Body (JSON):**
```json
{
  "name": "Prince Kumar",
  "email": "prince@test.com",
  "password": "password123",
  "phone": "9876543210"
}
```

**Expected Response (201):**
```json
{
  "success": true,
  "message": "Customer registered successfully",
  "customer": {
    "id": "...",
    "name": "Prince Kumar",
    "email": "prince@test.com",
    "role": "customer"
  }
}
```

**Test Cases:**
- ✅ Duplicate email → 409 Conflict
- ✅ Missing fields → 400 Bad Request
- ✅ Password never returned in response

---

### 3. Register Agent (POST) — Manual DB Insert
Since registration always creates 'customer' role, create an agent manually:

**MongoDB Shell:**
```javascript
use swiftparcel
db.customers.insertOne({
  name: "Agent Smith",
  email: "agent@test.com",
  // password123 hashed with bcrypt
  password: "$2a$10$YourHashedPasswordHere",
  phone: "9123456789",
  role: "agent",
  createdAt: new Date(),
  updatedAt: new Date()
})
```

**Or use this pre-hashed password (password123):**
```
$2a$10$7EqJtq98hPqEX7fNZaFWoO7RWzL8c/.JQGQ3jqT.J9n6vgfOQyIyC
```

---

### 4. Login Customer (POST)
**URL:** `POST /api/v1/auth/login`

**Body:**
```json
{
  "email": "prince@test.com",
  "password": "password123"
}
```

**Expected Response (200):**
```json
{
  "success": true,
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "customer": {
    "id": "...",
    "name": "Prince Kumar",
    "email": "prince@test.com",
    "role": "customer"
  }
}
```

**Save the token for subsequent requests!**

**Test Cases:**
- ✅ Wrong password → 401 Unauthorized
- ✅ Non-existent email → 401 Unauthorized
- ✅ Token contains id and role (decode at jwt.io)
- ✅ Token expires in 1 hour

---

### 5. Login Agent (POST)
**URL:** `POST /api/v1/auth/login`

**Body:**
```json
{
  "email": "agent@test.com",
  "password": "password123"
}
```

**Save the agent token separately!**

---

### 6. Get All Hubs (GET) — Public
**URL:** `GET /api/v1/hubs`

**Expected Response (200):**
```json
{
  "success": true,
  "count": 0,
  "hubs": []
}
```

**Seed some hubs first (MongoDB Shell):**
```javascript
use swiftparcel
db.hubs.insertMany([
  { name: "Delhi Hub", city: "Delhi", address: "Connaught Place", isOperational: true, createdAt: new Date(), updatedAt: new Date() },
  { name: "Mumbai Hub", city: "Mumbai", address: "Andheri West", isOperational: true, createdAt: new Date(), updatedAt: new Date() },
  { name: "Bangalore Hub", city: "Bangalore", address: "Koramangala", isOperational: false, createdAt: new Date(), updatedAt: new Date() }
])
```

---

### 7. Toggle Hub Status (PATCH) — Agent Only
**URL:** `PATCH /api/v1/hubs/:hubId`

**Headers:**
```
Authorization: Bearer <AGENT_TOKEN>
```

**Expected Response (200):**
```json
{
  "success": true,
  "message": "Hub status updated successfully",
  "hub": {
    "_id": "...",
    "name": "Delhi Hub",
    "isOperational": false,
    ...
  }
}
```

**Test Cases:**
- ✅ Without token → 401
- ✅ With customer token → 403 Forbidden
- ✅ Invalid hub ID → 404

---

### 8. Book Parcel (POST) — Customer Only
**URL:** `POST /api/v1/parcels`

**Headers:**
```
Authorization: Bearer <CUSTOMER_TOKEN>
```

**Body:**
```json
{
  "originHubId": "<HUB_ID_FROM_HUBS_API>",
  "destinationCity": "Pune",
  "weightKg": 2.5,
  "serviceType": "standard"
}
```

**Expected Response (201):**
```json
{
  "success": true,
  "message": "Parcel booked successfully",
  "parcel": {
    "_id": "...",
    "trackingId": "SPLX1Y2Z3A",
    "destinationCity": "Pune",
    "weightKg": 2.5,
    "serviceType": "standard",
    "status": "booked",
    "charge": 100,
    ...
  }
}
```

**Test Cases:**
- ✅ Missing destinationCity → 400 (validateParcel middleware)
- ✅ Invalid weightKg → 400
- ✅ Invalid serviceType → 400
- ✅ Without token → 401
- ✅ With agent token → 403
- ✅ Charge: standard 2.5kg = ₹100, express = ₹150

---

### 9. Get My Parcels (GET) — Customer Only
**URL:** `GET /api/v1/parcels/my`

**Headers:**
```
Authorization: Bearer <CUSTOMER_TOKEN>
```

**Expected Response (200):**
```json
{
  "success": true,
  "count": 1,
  "parcels": [
    {
      "_id": "...",
      "trackingId": "SPLX1Y2Z3A",
      "destinationCity": "Pune",
      ...
    }
  ]
}
```

**Test Cases:**
- ✅ Only returns logged-in customer's parcels
- ✅ Without token → 401
- ✅ With agent token → 403

---

### 10. Cancel Parcel (PATCH) — Owner Only
**URL:** `PATCH /api/v1/parcels/:parcelId/cancel`

**Headers:**
```
Authorization: Bearer <CUSTOMER_TOKEN>
```

**Expected Response (200):**
```json
{
  "success": true,
  "message": "Parcel cancelled successfully",
  "parcel": {
    "status": "cancelled",
    ...
  }
}
```

**Test Cases:**
- ✅ Owner can cancel their parcel
- ✅ Another customer → 403 Forbidden
- ✅ Non-existent parcel → 404

---

### 11. Update Parcel Status (PATCH) — Agent Only
**URL:** `PATCH /api/v1/parcels/:parcelId/status`

**Headers:**
```
Authorization: Bearer <AGENT_TOKEN>
```

**Body:**
```json
{
  "status": "in-transit"
}
```

**Expected Response (200):**
```json
{
  "success": true,
  "message": "Parcel status updated successfully",
  "parcel": {
    "status": "in-transit",
    ...
  }
}
```

**Test Cases:**
- ✅ Valid statuses: booked, in-transit, out-for-delivery, delivered, cancelled
- ✅ Invalid status → 400
- ✅ Customer token → 403
- ✅ Without token → 401

---

### 12. Test 404 Handler
**URL:** `GET /api/v1/nonexistent`

**Expected Response (404):**
```json
{
  "success": false,
  "message": "Route not found"
}
```

---

### 13. Test Request Logger
Check terminal output for every request:
```
[POST] [/api/v1/auth/register] [201] [45 ms]
[POST] [/api/v1/auth/login] [200] [123 ms]
[GET] [/api/v1/hubs] [200] [8 ms]
```

---

## JWT Testing

### Decode Token
Visit https://jwt.io and paste the token. Verify:
- **Payload contains:** `{ id: "...", role: "customer", iat: ..., exp: ... }`
- **Expiry:** `exp` timestamp is 1 hour (3600 seconds) from `iat`

### Test Expired Token
Wait 1 hour or manually set an expired token → 401 Unauthorized

### Test Invalid Token
Modify token string → 401 Unauthorized

---

## Summary Checklist

| Test | Expected Result |
|------|----------------|
| ✅ Register customer | 201, no password in response |
| ✅ Duplicate email | 409 Conflict |
| ✅ Login correct password | 200, JWT returned |
| ✅ Login wrong password | 401 Unauthorized |
| ✅ JWT contains id & role | Verified at jwt.io |
| ✅ JWT expires in 1 hour | exp - iat = 3600 |
| ✅ Protected route without token | 401 |
| ✅ Protected route with invalid token | 401 |
| ✅ Customer tries agent route | 403 Forbidden |
| ✅ Agent tries customer route | 403 Forbidden |
| ✅ Get all hubs (public) | 200 |
| ✅ Toggle hub (agent) | 200 |
| ✅ Toggle hub (customer) | 403 |
| ✅ Book parcel (customer) | 201, charge calculated |
| ✅ Book parcel invalid data | 400 (validateParcel) |
| ✅ Get my parcels | 200, only own parcels |
| ✅ Cancel own parcel | 200 |
| ✅ Cancel other's parcel | 403 |
| ✅ Update status (agent) | 200 |
| ✅ Update status (customer) | 403 |
| ✅ 404 for unknown route | 404 JSON response |
| ✅ Request logger | Console logs every request |
| ✅ No password hash exposed | Verified in all responses |

---

## Postman Collection Import

If you prefer a ready-made collection, create a file `SwiftParcel.postman_collection.json` with these endpoints pre-configured.

---

**Testing complete when all 20+ test cases pass! ✅**
