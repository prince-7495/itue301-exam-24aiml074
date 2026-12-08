# Phase 4 — Live Test Results (MongoDB Atlas)

**SwiftParcel Courier Booking System**  
**Student:** 24AIML074  
**Date:** December 8, 2026  
**Database:** MongoDB Atlas — Cluster0 (swiftparcel)  
**Server:** http://localhost:5000

---

## MongoDB Atlas Connection ✅

```
✅ MongoDB Connected: ac-sdyse8a-shard-00-02.zencimb.mongodb.net
📊 Database: swiftparcel
🚀 Server running on port 5000
```

---

## Seed Results ✅

```
npm run seed

✅ MongoDB connected for seeding
📊 Database: swiftparcel
  🔄 Updated : Surat Hub (Surat) [Operational]
  🔄 Updated : Ahmedabad Hub (Ahmedabad) [Operational]
  🔄 Updated : Vadodara Hub (Vadodara) [NOT Operational]
  🔄 Updated : Mumbai Hub (Mumbai) [Operational]
  🔄 Updated : Delhi Hub (Delhi) [Operational]
✅ Seeding complete — 0 inserted, 5 updated
📦 Total hubs in database: 5

All hubs:
  • Surat Hub | Surat | 395007 | ✅ Operational
  • Ahmedabad Hub | Ahmedabad | 380001 | ✅ Operational
  • Vadodara Hub | Vadodara | 390001 | ❌ Not Operational
  • Mumbai Hub | Mumbai | 400001 | ✅ Operational
  • Delhi Hub | Delhi | 110001 | ✅ Operational
```

---

## Live API Test Results

### Authentication

| Test | Expected | Result |
|------|----------|--------|
| Register customer | 201, no password | ✅ PASS |
| Duplicate email | 409 Conflict | ✅ PASS |
| Login correct password | 200, JWT issued | ✅ PASS |
| Login wrong password | 401 Invalid credentials | ✅ PASS |
| No token on protected route | 401 Access denied | ✅ PASS |

### Hubs

| Test | Expected | Result |
|------|----------|--------|
| GET /hubs (public) | 200, 5 hubs | ✅ PASS |
| Vadodara marked non-operational | isOperational: false | ✅ PASS |

### Parcel Booking

| Test | Expected | Actual | Result |
|------|----------|--------|--------|
| Book 2kg standard | Rs.90 | Rs.90 | ✅ PASS |
| Book 5kg express | Rs.225 | Rs.225 | ✅ PASS |
| Client sends charge=1, 2kg express | Server ignores, returns Rs.135 | Rs.135 | ✅ PASS |
| Non-operational hub (Vadodara) | 400 "not operational" | ✅ blocked | ✅ PASS |
| Invalid hub ID | 400 "not found" | ✅ blocked | ✅ PASS |

### My Parcels

| Test | Expected | Result |
|------|----------|--------|
| GET /parcels/my | Only own parcels, hub populated, newest first | ✅ PASS |
| Hub name & city in response | originHubId.name = "Surat Hub" | ✅ PASS |

### Cancellation Rule

| Test | Expected | Result |
|------|----------|--------|
| Cancel booked parcel | 200, status=cancelled | ✅ PASS |
| Cancel already-cancelled | 400 "Only booked parcels" | ✅ PASS |
| Cancel delivered parcel | 400 "Only booked parcels" | ✅ PASS |

### Status Transition Rule (Forward-Only)

| Transition | Expected | Result |
|------------|----------|--------|
| booked → in-transit | 200 ✅ | ✅ PASS |
| in-transit → out-for-delivery | 200 ✅ | ✅ PASS |
| out-for-delivery → delivered | 200 ✅ | ✅ PASS |
| delivered → in-transit (backward) | 400 blocked | ✅ PASS |
| booked → delivered (skip) | 400 blocked | ✅ PASS |
| Customer tries agent route | 403 Forbidden | ✅ PASS |

**Exact error messages:**
```
delivered -> in-transit:
"Invalid status transition: 'delivered' → 'in-transit'. Parcels must move forward one step at a time."

booked -> delivered (skip):
"Invalid status transition: 'booked' → 'delivered'. Parcels must move forward one step at a time."
```

### Error Handling

| Test | Expected | Result |
|------|----------|--------|
| Duplicate email (409) | "Email already registered" | ✅ PASS |
| Bad ObjectId (400 CastError) | "Invalid MongoDB ID" | ✅ PASS |
| 404 unknown route | "Route not found" | ✅ PASS |
| No token (401) | "Access denied. No token provided." | ✅ PASS |

### Request Logger Evidence (from server terminal)

```
[POST] [/api/v1/auth/login] [200] [589 ms]
[POST] [/api/v1/auth/login] [200] [207 ms]
[POST] [/api/v1/parcels] [201] [242 ms]
[PATCH] [/api/v1/parcels/6b17d2b2fbec0db74b4ce481/status] [200] [91 ms]
[PATCH] [/api/v1/parcels/6b17d2b2fbec0db74b4ce481/status] [200] [113 ms]
[PATCH] [/api/v1/parcels/6b17d2b2fbec0db74b4ce481/status] [200] [90 ms]
[PATCH] [/api/v1/parcels/6b17d2b2fbec0db74b4ce481/status] [400] [61 ms]
[POST] [/api/v1/parcels] [201] [64 ms]
[PATCH] [/api/v1/parcels/6b17d2b4fbec0db74b4ce48c/status] [400] [27 ms]
[PATCH] [/api/v1/parcels/6b17d2b2fbec0db74b4ce481/cancel] [400] [24 ms]
[PATCH] [/api/v1/parcels/6b17d2b4fbec0db74b4ce48c/status] [403] [1 ms]
[POST] [/api/v1/auth/register] [409] [54 ms]
[PATCH] [/api/v1/parcels/bad-id/cancel] [400] [2 ms]
[GET] [/api/v1/unknown] [404] [0 ms]
[GET] [/api/v1/parcels/my] [401] [0 ms]
```

---

## Summary

| Category | Tests | Passed |
|----------|-------|--------|
| Authentication | 5 | 5 ✅ |
| Hubs | 2 | 2 ✅ |
| Parcel Booking | 5 | 5 ✅ |
| My Parcels | 2 | 2 ✅ |
| Cancellation Rule | 3 | 3 ✅ |
| Status Transitions | 6 | 6 ✅ |
| Error Handling | 4 | 4 ✅ |
| **Total** | **27** | **27 ✅** |

**All 27 live tests passed against MongoDB Atlas.**

---

## Password Security Verified

- Registration response: ✅ No password field
- Login response: ✅ No password hash
- My parcels response: ✅ No password data
- Error responses: ✅ No internal secrets exposed

---

**Phase 4 Live Testing: COMPLETE ✅**
