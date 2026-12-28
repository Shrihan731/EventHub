# EventHub – Frontend

The frontend application for **EventHub**, a full-stack campus event and vendor management platform. Built with React, TypeScript and Vite, it provides dedicated interfaces for organizers, vendors and administrators to manage campus events, vendor services, service requests and bookings.

## Overview

EventHub connects campus event organizers with service providers through a centralized platform. The frontend communicates with the FastAPI backend through REST APIs and provides role-specific workspaces with authenticated access.

## Features

### Authentication & Account Management
- Organizer registration and login.
- Vendor registration with an application approval workflow.
- JWT-based authentication.
- Authenticated API requests using Bearer tokens.
- Session-based token storage.
- Role-specific access to organizer, vendor and administrator workspaces.
- Logout and session management.

### Organizer Workspace
- View dashboard summaries and platform activity.
- Create and manage campus events.
- Discover vendors and their services.
- Submit service requests with requirements, budgets and scheduling details.
- Review vendor offers.
- Select vendor offers and manage booking requests.
- Submit organization affiliation requests.
- Track booking and request statuses.

### Vendor Workspace
- View and manage vendor business profile.
- Create and manage services.
- Receive incoming service requests.
- Submit offers to organizers.
- Manage booking decisions and booking-related workflows.
- Track application approval status.

### Administrator Console
- View platform dashboard information.
- Manage users and organizations.
- Manage campus events, vendors and services.
- Review and approve or reject vendor applications.
- Review organization affiliation requests.
- Monitor bookings and platform activity.

### Interface & User Experience
- Responsive dashboard layouts.
- Light and dark themes.
- Interactive components and animations.
- Search and filtering.
- Loading skeletons and error states.
- API connection status indicators.
- Notifications and dashboard refresh functionality.

## Technology Stack

| Technology | Purpose |
|---|---|
| React 18 | UI development |
| TypeScript | Type-safe application development |
| Vite | Development server and build tool |
| React Router | Client-side routing |
| TanStack React Query | API data fetching and caching |
| Framer Motion | UI animations |
| Lucide React | Icons |
| CSS | Styling and responsive layouts |

## Project Structure

```text
Frontend/
│
├── public/
│
├── src/
│   ├── lib/
│   │   └── api.ts
│   │
│   ├── App.tsx
│   ├── main.tsx
│   ├── styles.css
│   └── vite-env.d.ts
│
├── .env.example
├── .gitignore
├── eslint.config.js
├── index.html
├── package.json
├── package-lock.json
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
└── vite.config.ts
```

## Prerequisites

- Node.js 20 or later.
- npm.
- EventHub FastAPI backend running locally.

## Installation & Setup

### 1. Navigate to the frontend directory

```bash
cd Frontend
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file using the example configuration:

**Windows PowerShell:**

```powershell
Copy-Item .env.example .env
```

The default configuration is:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Update the API URL if the backend is running on a different address.

### 4. Start the development server

```bash
npm run dev
```

The frontend will be available at:

```text
http://localhost:5173
```

Make sure the backend is running and its CORS configuration permits the frontend origin.

## Available Scripts

| Command | Description |
|---|---|
| `npm install` | Install project dependencies |
| `npm run dev` | Start the development server |
| `npm run build` | Type-check and create a production build |
| `npm run preview` | Preview the production build locally |

### Production Build

Run:

```bash
npm run build
```

The optimized production files are generated in the `dist/` directory.

To preview the build:

```bash
npm run preview
```

## Backend Integration

The frontend communicates with the EventHub FastAPI backend through the API utility module:

```text
src/lib/api.ts
```

The API module handles:
- Authentication and registration.
- JWT token management.
- Automatic authorization headers.
- API requests and response handling.
- Error handling and network connectivity failures.
- Event, vendor, service, organization and booking operations.
- Service requests, vendor offers and notifications.

The backend API documentation is available at:

```text
http://127.0.0.1:8000/docs
```

## Authentication & Security

- Password hashing and credential verification are handled by the backend.
- JWT access tokens are issued by the backend after successful login.
- Protected API requests include the access token in the Authorization header.
- User roles are determined by the authenticated backend account.
- Vendor applications require administrator approval.
- Administrator accounts are provisioned through a trusted backend process rather than public administrator registration.

Frontend role-specific interfaces are not a substitute for backend authorization. Access control must be enforced by the backend.

## Notes

- The frontend requires the EventHub backend for its application data and authenticated workflows.
- Marketing and illustrative images use externally hosted Unsplash images and require an internet connection.
- API availability and functionality depend on the backend service and its database configuration.
- Environment-specific configuration should be maintained in `.env`, not committed to GitHub.

---

**EventHub – Bringing Campus Events and Vendors Together.**