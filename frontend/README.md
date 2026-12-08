# SwiftParcel - Courier Booking & Tracking System (Frontend)

## Phase 1 - React Architecture, Routing & Authentication State

This is the frontend implementation for the SwiftParcel Courier Booking System using React and Vite.

## Technology Stack

- **React.js** - UI library
- **Vite** - Build tool and dev server
- **React Router DOM** - Client-side routing
- **React Context API** - State management
- **CSS** - Styling

## Project Structure

```
frontend/
├── src/
│   ├── components/
│   │   ├── NavBar.jsx
│   │   ├── NavBar.css
│   │   ├── ParcelCard.jsx
│   │   ├── ParcelCard.css
│   │   └── ProtectedRoute.jsx
│   ├── pages/
│   │   ├── LoginPage.jsx
│   │   ├── LoginPage.css
│   │   ├── BookParcelPage.jsx
│   │   ├── BookParcelPage.css
│   │   ├── MyParcelsPage.jsx
│   │   ├── MyParcelsPage.css
│   │   ├── AgentPanel.jsx
│   │   └── AgentPanel.css
│   ├── context/
│   │   └── AuthContext.jsx
│   ├── App.jsx
│   ├── App.css
│   ├── main.jsx
│   └── index.css
├── package.json
└── vite.config.js
```

## Features Implemented (Phase 1)

### 1. Authentication Context
- Global authentication state management
- Login and logout functionality
- Stores customer, token, and role information

### 2. Routing Configuration
- `/` - LoginPage
- `/book` - BookParcelPage (Protected)
- `/my-parcels` - MyParcelsPage (Protected)
- `/agent` - AgentPanel (Protected, Agent only, Lazy loaded)

### 3. Protected Routes
- Redirects to login if not authenticated
- Role-based access control for Agent Panel
- Redirects non-agents to My Parcels page

### 4. ParcelCard Component
- Reusable presentational component
- Displays: tracking ID, destination, weight, service type, status, charge
- Color-coded status badges:
  - booked: Blue
  - in-transit: Orange
  - out-for-delivery: Purple
  - delivered: Green
  - cancelled: Grey
- EXPRESS tag for express service
- Cancel button (only for "booked" status)

### 5. Login Page
- Email and password inputs
- Form validation
- Temporary frontend authentication for testing
- Test credentials:
  - Customer: any email + password `customer123`
  - Agent: any email + password `agent123`

### 6. Book Parcel Page
- Controlled form with useState
- Fields: Origin Hub, Destination City, Weight, Service Type
- Live charge calculation:
  - Standard: ₹50 + ₹20 × weightKg
  - Express: (₹50 + ₹20 × weightKg) × 1.5
- Real-time charge display
- Form validation

### 7. My Parcels Page
- Empty state display
- Ready for API integration in Phase 2

### 8. Agent Panel
- Lazy loaded with React.lazy and Suspense
- Loading fallback spinner
- Dashboard layout with statistics cards
- Ready for status update functionality in Phase 2

### 9. Navigation Bar
- Role-aware navigation
- Shows appropriate links based on authentication state
- Logout functionality

## Installation & Setup

```bash
cd frontend
npm install
npm run dev
```

## Testing

### Test Customer Login
1. Go to login page
2. Enter any email (e.g., `customer@test.com`)
3. Enter password: `customer123`
4. Access Book Parcel and My Parcels pages

### Test Agent Login
1. Go to login page
2. Enter any email (e.g., `agent@test.com`)
3. Enter password: `agent123`
4. Access Agent Panel, Book Parcel, and My Parcels pages

### Test Protected Routes
1. Try accessing `/book`, `/my-parcels`, or `/agent` without logging in
2. Should redirect to login page

### Test Charge Calculator
1. Login as customer
2. Go to Book Parcel page
3. Enter weight (e.g., 2 kg)
4. Select Standard: Should show ₹90
5. Select Express: Should show ₹135

## Build

```bash
npm run build
```

## Next Phase

Phase 2 will implement:
- Backend API integration
- Real authentication with JWT
- Parcel booking API calls
- Fetch and display user parcels
- Cancel parcel functionality
- Agent status updates

---

**Phase 1 Completed** ✅
