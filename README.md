# SwiftParcel - Courier Booking & Tracking System

**Student:** 24AIML074  
**Course:** ITUE301 Exam  
**Set:** A

## Project Overview

SwiftParcel is a full-stack courier booking and tracking system with React frontend and Express REST API backend, featuring JWT authentication, role-based authorization, and MongoDB integration.

## Project Structure

```
itue301-exam-24aiml074/
├── frontend/                  # React + Vite frontend
│   ├── src/
│   │   ├── api/               # API helper
│   │   ├── components/        # Reusable components
│   │   ├── context/           # AuthContext
│   │   └── pages/             # Page components
│   ├── .env.example
│   └── package.json
├── backend/                   # Express REST API
│   ├── config/                # Database configuration
│   ├── controllers/           # Route controllers
│   ├── middleware/            # Custom middleware
│   ├── models/                # Mongoose schemas
│   ├── routes/                # API routes
│   ├── utils/                 # Helper functions
│   ├── server.js              # Entry point
│   ├── .env.example
│   └── package.json
├── docs/
│   └── screenshots/task-2/
└── README.md
```

---

## Phase Completion Status

### ✅ Phase 1 — React Architecture & Routing
- Authentication Context with login/logout
- React Router with protected routes
- Role-based access control (Customer/Agent)
- Lazy loading for Agent Panel
- ParcelCard component with status colours
- Responsive NavBar

### ✅ Phase 2 — API Integration & Performance
- Centralized API helper with Bearer token
- MyParcelsPage: fetch, filter, cancel parcels
- BookParcelPage: POST parcel booking
- 401 auto-logout and redirect
- Lazy loading verification
- Bundle size comparison (267.20 kB → 272.59 kB + 1.27 kB chunk)

### ✅ Phase 3 — Express REST API & JWT Authentication
**Backend implementation complete:**
- Express REST API with 8 endpoints
- JWT authentication (1-hour expiry)
- bcrypt password hashing
- MongoDB integration via Mongoose
- Role-based authorization (customer, agent, admin)
- Request logger middleware
- Validation & error handling
- Owner-only parcel cancellation
- Agent-only operations

### 🔲 Phase 4 — Advanced Features
Database schemas, business rules, charge calculation

### 🔲 Phase 5 — Final Implementation
Caching, optimization, deployment

---

## Technology Stack

### Frontend
- React.js
- Vite
- React Router DOM
- React Context API
- CSS

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- bcryptjs (password hashing)
- jsonwebtoken (JWT authentication)
- dotenv (environment variables)
- cors

---

## Installation & Setup

### Prerequisites
- Node.js v18 or higher
- MongoDB running on `mongodb://127.0.0.1:27017`
- npm

### 1. Clone Repository
```bash
git clone https://github.com/prince-7495/itue301-exam-24aiml074.git
cd itue301-exam-24aiml074
```

### 2. Frontend Setup
```bash
cd frontend
npm install
cp .env.example .env
# Edit .env to set VITE_API_URL=http://localhost:5000/api/v1
npm run dev
# Frontend runs at http://localhost:5173
```

### 3. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Edit .env to set MONGO_URI, JWT_SECRET, PORT
npm start
# Backend runs at http://localhost:5000
```

**Environment Variables (backend/.env):**
```env
MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel
JWT_SECRET=your_secret_key_here
PORT=5000
```

---

## API Endpoints

### Base URL: `http://localhost:5000/api/v1`

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| **POST** | `/auth/register` | Public | Register new customer |
| **POST** | `/auth/login` | Public | Login and get JWT token |
| **GET** | `/hubs` | Public | Get all hubs |
| **PATCH** | `/hubs/:id` | Agent | Toggle hub operational status |
| **POST** | `/parcels` | Customer | Book a new parcel |
| **GET** | `/parcels/my` | Customer | Get logged-in customer's parcels |
| **PATCH** | `/parcels/:id/cancel` | Owner | Cancel own parcel |
| **PATCH** | `/parcels/:id/status` | Agent | Update parcel status |

---

## Authentication & Authorization

### JWT Token
- **Generated on login** with 1-hour expiry
- **Payload:** `{ id, role, iat, exp }`
- **Header format:** `Authorization: Bearer <token>`

### Roles
- **customer** — Book parcels, view own parcels, cancel own parcels
- **agent** — Toggle hubs, update parcel statuses
- **admin** — (Reserved for future use)

### Middleware Pipeline
```
requestLogger → express.json() → cors → routes → 404 handler → errorHandler
```

**Middleware Stack:**
1. **requestLogger** — Logs every request with `[METHOD] [PATH] [STATUS] [TIME]`
2. **authGuard** — Verifies JWT, attaches `req.user`
3. **authorize(role)** — Restricts by role
4. **validateParcel** — Validates parcel booking data
5. **errorHandler** — Global error handler (returns structured JSON)

---

## Password Security

- **Hashing:** bcrypt with salt rounds = 10
- **Storage:** Password hash stored in database
- **Response:** Password/hash NEVER returned in API responses
- **Login:** `bcrypt.compare()` for verification

---

## Charge Calculation

| Service | Formula | Example (2 kg) |
|---------|---------|----------------|
| Standard | `₹50 + ₹20 × kg` | ₹90 |
| Express | `(₹50 + ₹20 × kg) × 1.5` | ₹135 |

Backend calculates final charge on booking.

---

## Richardson Maturity Model

**Level Achieved: Level 2 — HTTP Verbs**

**Justification:**
1. **Resources:** API uses resource-based URLs (`/parcels`, `/hubs`, `/auth`)
2. **HTTP Methods:** Correct verbs (GET, POST, PATCH) for operations
3. **Status Codes:** Appropriate codes (200, 201, 400, 401, 403, 404, 409, 500)

Level 3 (HATEOAS) not implemented — API responses do not include hypermedia links.

---

## Testing the API

### Using Postman / Thunder Client

See **`backend/API-TESTING-GUIDE.md`** for:
- Complete test sequence (20+ test cases)
- Sample request/response bodies
- JWT testing (decode, expiry, invalid token)
- Authorization testing (customer vs agent)
- Validation testing
- 404 and error handler verification

### Quick Test Sequence

1. **Register:** `POST /api/v1/auth/register`
2. **Login:** `POST /api/v1/auth/login` → save token
3. **Get Hubs:** `GET /api/v1/hubs`
4. **Book Parcel:** `POST /api/v1/parcels` (with customer token)
5. **Get My Parcels:** `GET /api/v1/parcels/my` (with customer token)
6. **Cancel Parcel:** `PATCH /api/v1/parcels/:id/cancel` (with owner token)
7. **Update Status:** `PATCH /api/v1/parcels/:id/status` (with agent token)

### Seed Data (MongoDB Shell)

```javascript
use swiftparcel

// Insert hubs
db.hubs.insertMany([
  { name: "Delhi Hub", city: "Delhi", address: "Connaught Place", isOperational: true },
  { name: "Mumbai Hub", city: "Mumbai", address: "Andheri West", isOperational: true },
  { name: "Bangalore Hub", city: "Bangalore", address: "Koramangala", isOperational: true }
])

// Insert agent (password: password123)
db.customers.insertOne({
  name: "Agent Smith",
  email: "agent@test.com",
  password: "$2a$10$7EqJtq98hPqEX7fNZaFWoO7RWzL8c/.JQGQ3jqT.J9n6vgfOQyIyC",
  phone: "9123456789",
  role: "agent",
  createdAt: new Date(),
  updatedAt: new Date()
})
```

---

## Performance — Bundle Size Comparison

| Build | Main JS Bundle | AgentPanel Chunk |
|-------|---------------|-----------------|
| **Before lazy loading** | 267.20 kB | — (merged into main) |
| **After lazy loading** | 272.59 kB | 1.27 kB (separate) |

AgentPanel is code-split and only downloads when `/agent` route is visited.

---

## Git Commit History

| Phase | Commit |
|-------|--------|
| Phase 1 | `feat(task-1): implement React architecture routing and auth state` |
| Phase 2 | `feat(task-2): integrate parcel APIs and lazy loading performance` |
| Phase 3 | `feat(task-3): implement Express REST API and JWT authentication` |

---

## Folder Structure Details

### Backend
```
backend/
├── config/
│   └── db.js                    # MongoDB connection
├── controllers/
│   ├── authController.js        # Register, login
│   ├── hubController.js         # Get hubs, toggle status
│   └── parcelController.js      # Book, fetch, cancel, update parcels
├── middleware/
│   ├── requestLogger.js         # Global request logging
│   ├── authGuard.js             # JWT verification
│   ├── authorize.js             # Role-based authorization
│   ├── validateParcel.js        # Parcel booking validation
│   └── errorHandler.js          # Global error handler
├── models/
│   ├── Customer.js              # Customer schema
│   ├── Hub.js                   # Hub schema
│   └── Parcel.js                # Parcel schema
├── routes/
│   ├── authRoutes.js            # /api/v1/auth/*
│   ├── hubRoutes.js             # /api/v1/hubs/*
│   └── parcelRoutes.js          # /api/v1/parcels/*
├── utils/
│   └── generateToken.js         # JWT generation helper
├── server.js                    # Express app entry point
├── .env.example                 # Environment template
└── package.json
```

---

## Security Features

✅ **Password Hashing** — bcrypt with salt  
✅ **JWT Authentication** — 1-hour expiry  
✅ **Authorization Middleware** — Role-based access control  
✅ **Input Validation** — Middleware validates requests  
✅ **Error Sanitization** — No stack traces or secrets exposed  
✅ **Environment Variables** — `.env` never committed  
✅ **Owner-Only Operations** — Customers can only cancel their own parcels  

---

## Development

### Run Frontend Dev Server
```bash
cd frontend
npm run dev
```

### Run Backend Server
```bash
cd backend
npm start
# Or: node server.js
```

### Run Backend with Auto-Reload
```bash
cd backend
npm run dev  # Uses nodemon
```

---

## License

Academic project for ITUE301 examination.

---

**Current Status:** Phase 3 Completed ✅  
**Last Updated:** December 8, 2026
