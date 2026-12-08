# Network Tab — Slow 3G Evidence Instructions

## Purpose
Verify that the AgentPanel JavaScript chunk is downloaded **only when** the `/agent`
route is visited, not on initial page load. This confirms React.lazy code-splitting
is working correctly.

## Steps to Capture Evidence

### 1. Start the development server
```bash
cd frontend
npm run dev
```
Application runs at: http://localhost:5173

### 2. Open Chrome (or any Chromium browser)

### 3. Open DevTools
Press `F12` or right-click → Inspect

### 4. Go to the Network tab

### 5. Enable these settings
- ☑ **Disable cache** (checkbox at top of Network panel)
- Throttling dropdown → Select **Slow 3G**

### 6. Load the application
Navigate to http://localhost:5173

### 7. Check — AgentPanel chunk should NOT be present
In the Network filter, search for `AgentPanel`.
You should see **zero results** at this point.

### 8. Login as an agent
- Email: any email (e.g. agent@test.com)
- Password: `agent123`

### 9. Navigate to /agent
Click Agent Panel in the NavBar.

### 10. Observe the Network tab
You should now see the `AgentPanel-*.js` chunk being downloaded.
On Slow 3G, the download will be visibly delayed — confirming lazy loading.

### 11. Capture the screenshot
Save it as: `docs/screenshots/task-2/agent-panel-network-slow3g.png`

## What to Look For in the Screenshot
- The AgentPanel chunk filename (e.g. `AgentPanel-bHRtK4QU.js`)
- The download triggered **after** navigating to `/agent`
- The 1.27 kB file size in the Size column
- Slow 3G throttling visible in the toolbar

## Why This Matters
Without lazy loading, `AgentPanel` code would be bundled into `index.js` and
downloaded on initial page load — even for customers who never visit `/agent`.
React.lazy + Suspense defers this download until it is actually needed,
improving initial load performance for all users.

## Note on Automated Capture
Browser automation (Puppeteer / Playwright) was not available in this environment.
The build evidence (separate chunk) is recorded in:
  `docs/screenshots/task-2/build-output-after-lazy-loading.txt`
