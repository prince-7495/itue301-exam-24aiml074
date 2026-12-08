# SwiftParcel - Courier Booking & Tracking System

**Student:** 24AIML074  
**Course:** ITUE301 Exam  
**Set:** A

## Project Overview

SwiftParcel is a comprehensive courier booking and tracking system designed for customers to book parcel deliveries and agents to manage parcel statuses.

## Project Structure

```
itue301-exam-24aiml074/
├── frontend/                  # React + Vite frontend application
│   ├── src/
│   │   ├── api/               # Centralised API helper (api.js)
│   │   ├── components/        # Reusable components
│   │   ├── context/           # React Context for state management
│   │   └── pages/             # Page components
│   ├── .env.example           # Environment variable template
│   └── README.md
├── docs/
│   └── screenshots/
│       └── task-2/            # Build evidence and screenshots
└── README.md
```

---

## Phase Completion Status

### ✅ Phase 1 — COMPLETED
React architecture, routing, authentication state management, and UI components.

**Features:**
- Authentication Context with login / logout
- React Router with protected routes
- Role-based access control (Customer / Agent)
- Lazy loading for Agent Panel
- ParcelCard component with colour-coded status badges
- Login page with temporary frontend authentication
- Book Parcel page with live charge calculator
- My Parcels page skeleton
- Agent Panel skeleton
- Responsive NavBar

---

### ✅ Phase 2 — COMPLETED
API consumption, lazy loading verification, and measured performance evidence.

**Features added:**
- Centralised `src/api/api.js` — all fetch calls routed through one helper
- `VITE_API_URL` environment variable via `.env` / `.env.example`
- **MyParcelsPage** — full API integration:
  - `GET /api/v1/parcels/my` with Bearer token
  - `useEffect` + `AbortController` cleanup
  - Loading / error / success / empty states
  - 401 auto-logout and redirect to `/`
  - Client-side status filter (no extra API request on filter change)
  - Cancel via `PATCH /api/v1/parcels/:id/cancel` — updates single parcel in state
- **BookParcelPage** — POST integration:
  - `POST /api/v1/parcels` with Bearer token + JSON body
  - Submitting state prevents duplicate requests
  - Success banner shows tracking ID returned by server
  - Server-side errors surfaced to the user
  - Live estimated charge preserved from Phase 1 (render-time calculation)
- **AgentPanel** — lazy loading confirmed and Suspense fallback updated
- Production build evidence recorded (see Performance section below)

---

### 🔲 Phase 3 — Pending
Express backend: routes, controllers, middleware

### 🔲 Phase 4 — Pending
Database integration, final charge calculation

### 🔲 Phase 5 — Pending
Final implementation and deployment

---

## Frontend Setup

### Prerequisites
- Node.js v18 or higher
- npm

### Installation

```bash
git clone https://github.com/prince-7495/itue301-exam-24aiml074.git
cd itue301-exam-24aiml074/frontend
npm install
```

### Environment configuration

```bash
# Copy the template and set your backend URL
cp .env.example .env
```

`.env` content:
```
VITE_API_URL=http://localhost:5000/api/v1
```

The variable is consumed in `src/api/api.js` as `import.meta.env.VITE_API_URL`.  
**Never commit the real `.env` file** — it is listed in `.gitignore`.

### Run development server

```bash
npm run dev        # http://localhost:5173
```

### Production build

```bash
npm run build      # output in frontend/dist/
```

---

## API Endpoints Integrated (Phase 2)

| Method | Endpoint | Used in |
|--------|----------|---------|
| `GET` | `/api/v1/parcels/my` | MyParcelsPage — fetch user's parcels |
| `POST` | `/api/v1/parcels` | BookParcelPage — submit new booking |
| `PATCH` | `/api/v1/parcels/:id/cancel` | MyParcelsPage — cancel a parcel |

All requests attach `Authorization: Bearer <token>` from AuthContext.

---

## Lazy Loading — AgentPanel

AgentPanel is loaded with `React.lazy` and `Suspense` in `frontend/src/App.jsx`:

```jsx
const AgentPanel = lazy(() => import('./pages/AgentPanel'));

<Suspense fallback={<div>Loading agent tools...</div>}>
  <AgentPanel />
</Suspense>
```

**Effect:** The AgentPanel JavaScript module is not downloaded on initial page load.  
It is fetched from the server only when a user navigates to the `/agent` route.  
This reduces the amount of JavaScript parsed on the first visit for all customers.

---

## Performance — Main Bundle Size Comparison

Measurements taken with `npm run build` (Vite 8.4.2).

| Build | Main JS Bundle | AgentPanel Chunk |
|-------|---------------|-----------------|
| **Before lazy loading** (static import) | 267.20 kB | — (merged into main) |
| **After lazy loading** (React.lazy) | 272.59 kB | 1.27 kB (separate) |

> The main bundle is slightly larger in the after-build because Task 2 added new
> application code (api.js helper, filter logic, API integration across pages).  
> The critical result is that **AgentPanel is split into its own chunk** and deferred —
> it is not downloaded until the `/agent` route is visited.

Full build terminal output saved at:  
`docs/screenshots/task-2/build-output-after-lazy-loading.txt`

---

## Separate AgentPanel Chunk — Evidence

Running `npm run build` produces:

```
dist/assets/AgentPanel-bHRtK4QU.js     1.27 kB │ gzip:  0.42 kB
dist/assets/index-B7cTxrer.js        272.59 kB │ gzip: 86.15 kB
```

The filename prefix `AgentPanel-` confirms Vite code-split the component into its
own bundle. It is absent from the main `index-*.js` file.

---

## Network Tab — Slow 3G Verification

To manually verify that the AgentPanel chunk downloads only on `/agent`:

1. Run `npm run dev` and open `http://localhost:5173` in Chrome.
2. Open DevTools → **Network** tab.
3. Enable **Disable cache** and set throttling to **Slow 3G**.
4. Load the app — confirm no `AgentPanel-*.js` request appears.
5. Login as agent (password: `agent123`) and navigate to `/agent`.
6. Observe the `AgentPanel-*.js` chunk downloading in the Network tab.

Detailed steps: `docs/screenshots/task-2/agent-panel-network-slow3g-instructions.md`

> Browser automation was unavailable in this environment.  
> The build chunk evidence above is the verifiable automated proof.

---

## Test Credentials

| Role | Email | Password |
|------|-------|----------|
| Customer | any valid email | `customer123` |
| Agent | any valid email | `agent123` |

---

## Routes

| Route | Component | Access |
|-------|-----------|--------|
| `/` | LoginPage | Public |
| `/book` | BookParcelPage | Authenticated |
| `/my-parcels` | MyParcelsPage | Authenticated |
| `/agent` | AgentPanel | Agent role only (lazy loaded) |

---

## Charge Calculator

Calculated at render time in BookParcelPage — never stored in a separate state variable.

| Service | Formula | Example (2 kg) |
|---------|---------|----------------|
| Standard | `₹50 + ₹20 × kg` | ₹90 |
| Express | `(₹50 + ₹20 × kg) × 1.5` | ₹135 |

The server recalculates the final charge on booking (Phase 4). The client value is an estimate only.

---

## ParcelCard Status Colours

| Status | Colour |
|--------|--------|
| booked | Blue `#3b82f6` |
| in-transit | Orange `#f97316` |
| out-for-delivery | Purple `#a855f7` |
| delivered | Green `#22c55e` |
| cancelled | Grey `#6b7280` |

---

## Git Commit History

| Phase | Commit message |
|-------|---------------|
| Phase 1 | `feat(task-1): implement React architecture routing and auth state` |
| Phase 2 | `feat(task-2): integrate parcel APIs and lazy loading performance` |

---

## License

Academic project — ITUE301 examination.

---

**Current Status:** Phase 2 Completed ✅  
**Last Updated:** December 8, 2026
