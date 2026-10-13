# EventHub Frontend

A premium React + TypeScript frontend for the EventHub campus event vendor management project. Includes a marketing/marketplace landing page, organizer workspace, vendor workspace, admin console, real API data queries, forms for supported create operations, event deletion, skeleton loading, error/retry states and responsive motion design.

## Requirements
- Node.js 20+ (recommended)
- Existing EventHub FastAPI backend running locally

## Setup
```bash
npm install
cp .env.example .env
npm run dev
```

By default the frontend uses `http://127.0.0.1:8000`. Change `VITE_API_BASE_URL` in `.env` if your backend runs elsewhere. Start the backend according to its own README and ensure CORS allows the Vite development origin (usually `http://localhost:5173`).

## Build
```bash
npm run build
npm run preview
```

## Implemented frontend operations
- Read users, organizations, events, vendors, services, bookings and health endpoint.
- Create user, organization, event, vendor, service and booking records using API endpoints.
- Delete events using the supported DELETE endpoint.
- Search locally among loaded vendor/event/booking records.
- Organizer, vendor and admin dashboard views; role selector is explicitly demo-only.
- Dashboard summaries derived from API records.
- Loading skeletons, API offline status, error feedback and refresh.

## Backend limitations surfaced in the UI
The current API does not provide secure login, authorization, vendor update, event update, booking status changes, vendor availability, ratings, persistent portfolio uploads, or a reliable endpoint to list a vendor's service associations. Role switching is not security. The booking form uses the actual API but booking creation may fail until the selected service is associated with that vendor through the backend. The current frontend does not fabricate successful mutations or pretend unsupported features are implemented.

## Notes
- Marketing photos load from Unsplash and require internet access. Replace them with locally licensed project assets if required.
- Vendor images are illustrative category imagery, not vendor portfolio data.
- The create forms use the field names described in the supplied project brief. Verify field names against your current backend schemas before demoing.
