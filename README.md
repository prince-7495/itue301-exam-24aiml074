# SwiftParcel - Courier Booking & Tracking System

**Student:** 24AIML074  
**Course:** ITUE301 Exam  
**Set:** A

## Project Overview

SwiftParcel is a comprehensive courier booking and tracking system designed for customers to book parcel deliveries and agents to manage parcel statuses.

## Project Structure

```
itue301-exam-24aiml074/
├── frontend/           # React + Vite frontend application
│   ├── src/
│   │   ├── components/    # Reusable components
│   │   ├── pages/         # Page components
│   │   ├── context/       # React Context for state management
│   │   └── ...
│   └── README.md
└── README.md           # This file
```

## Phase Completion Status

### ✅ Phase 1 - COMPLETED
React architecture, routing, authentication state management, and UI components.

**Features:**
- Authentication Context with login/logout
- React Router with protected routes
- Role-based access control (Customer/Agent)
- Lazy loading for Agent Panel
- ParcelCard component with status colors
- Login page with temporary authentication
- Book Parcel page with live charge calculator
- My Parcels page (ready for API integration)
- Agent Panel (ready for status updates)
- Responsive NavBar

**Technology Stack:**
- React.js
- Vite
- React Router DOM
- React Context API
- CSS

### 🔲 Phase 2 - Pending
Backend API integration, real authentication, parcel management

### 🔲 Phase 3 - Pending
Advanced features

### 🔲 Phase 4 - Pending
Additional functionality

### 🔲 Phase 5 - Pending
Final implementation

## Getting Started

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/prince-7495/itue301-exam-24aiml074.git
cd itue301-exam-24aiml074

# Install frontend dependencies
cd frontend
npm install
```

### Running the Application

```bash
# Start the development server
cd frontend
npm run dev
```

The application will be available at `http://localhost:5173`

### Building for Production

```bash
cd frontend
npm run build
```

## Test Credentials (Phase 1 - Temporary)

### Customer Access
- **Email:** Any valid email (e.g., `customer@test.com`)
- **Password:** `customer123`

### Agent Access
- **Email:** Any valid email (e.g., `agent@test.com`)
- **Password:** `agent123`

## Routes

| Route | Component | Access | Description |
|-------|-----------|--------|-------------|
| `/` | LoginPage | Public | User login |
| `/book` | BookParcelPage | Protected | Book new parcel |
| `/my-parcels` | MyParcelsPage | Protected | View user parcels |
| `/agent` | AgentPanel | Agent only | Manage parcel statuses |

## Charge Calculator

The booking form calculates charges in real-time based on:

**Standard Service:**
```
Charge = ₹50 + ₹20 × weightKg
```

**Express Service:**
```
Charge = (₹50 + ₹20 × weightKg) × 1.5
```

**Example:**
- 2 kg Standard = ₹90
- 2 kg Express = ₹135

## ParcelCard Status Colors

| Status | Color |
|--------|-------|
| booked | Blue (#3b82f6) |
| in-transit | Orange (#f97316) |
| out-for-delivery | Purple (#a855f7) |
| delivered | Green (#22c55e) |
| cancelled | Grey (#6b7280) |

## Development Guidelines

- Follow React best practices
- Use functional components with hooks
- Maintain component reusability
- Keep authentication state in Context
- Use controlled forms with useState
- Implement proper error handling
- Write clean, readable code
- Add comments for complex logic

## Git Workflow

Each phase is committed separately with clear commit messages:
```
feat(task-X): brief description of implementation
```

## License

This is an academic project for ITUE301 examination.

---

**Current Status:** Phase 1 Completed ✅  
**Last Updated:** December 8, 2026
