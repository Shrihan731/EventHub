# EventHub – Campus Event & Vendor Management Platform

EventHub is a full-stack web application designed to simplify campus event management by connecting event organizers with vendors through a centralized platform. It provides dedicated workspaces for administrators, organizers, and vendors to manage events, services, bookings, and organizational requests.

## Overview

Managing campus events often involves coordinating multiple vendors, tracking service requests, handling bookings, and managing organizational approvals. EventHub brings these workflows together into a single platform with role-based access and centralized data management.

## Key Features

### Authentication & User Management
- User registration and login with JWT-based authentication.
- Secure password hashing and token-based authorization.
- Role-based access for administrators, organizers, and vendors.
- Account activation and management.

### Organizer Workspace
- Create and manage campus events.
- Discover vendors and their available services.
- Submit service requests with requirements and budgets.
- Review vendor offers and manage bookings.
- Request organization affiliation.

### Vendor Workspace
- Register and submit vendor applications for approval.
- Manage business profiles and services.
- View incoming service requests.
- Submit offers and manage booking-related workflows.
- Service activation and deactivation.

### Administrator Console
- Manage users, organizations, events, and vendors.
- Review and approve or reject vendor applications.
- Manage organization affiliation requests.
- Monitor platform bookings and services.

### Additional Features
- Dashboard summaries and analytics.
- Notifications and periodic data refresh.
- Search and filtering.
- Responsive interface with light and dark themes.
- Soft deletion to preserve historical business records.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| UI & Styling | CSS, Framer Motion, Lucide React |
| Data Fetching | TanStack React Query |
| Backend | Python, FastAPI |
| Database | SQLite, SQLAlchemy |
| Authentication | JWT, Password Hashing |
| Testing | Pytest |
| Development Tools | Git, GitHub, npm |

## Project Structure

```text
EventHub/
│
├── Backend/
│   ├── app/
│   │   ├── routers/
│   │   ├── static/
│   │   ├── database.py
│   │   ├── main.py
│   │   ├── models.py
│   │   ├── schemas.py
│   │   └── security.py
│   ├── tests/
│   ├── .env.example
│   ├── requirements.txt
│   └── requirements-dev.txt
│
├── Frontend/
│   ├── src/
│   ├── .env.example
│   ├── package.json
│   ├── package-lock.json
│   └── vite.config.ts
│
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

- Python 3.10 or later.
- Node.js 20 or later.
- npm.

### 1. Clone the repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd EventHub
```

### 2. Set up the Backend

```powershell
cd Backend

python -m venv .venv
.\.venv\Scripts\Activate.ps1

pip install -r requirements.txt
Copy-Item .env.example .env
```

Configure the environment variables in `Backend/.env`, especially `SECRET_KEY`, using a strong random value.

Start the backend:

```bash
uvicorn app.main:app --reload
```

Backend API:

`http://127.0.0.1:8000`

Interactive API documentation:

`http://127.0.0.1:8000/docs`

### 3. Set up the Frontend

Open another terminal:

```powershell
cd Frontend

npm install
Copy-Item .env.example .env

npm run dev
```

Frontend development server:

`http://localhost:5173`

Ensure the backend is running and its CORS configuration allows the frontend development origin.

## Running Tests

From the Backend directory:

```bash
pip install -r requirements-dev.txt
python -m pytest -q
```

The backend test suite uses an isolated temporary database.

## Security

- Passwords are stored as hashes rather than plaintext.
- JWT tokens are used for authenticated API requests.
- Backend endpoints enforce role-based access restrictions.
- Administrator approval workflows control vendor and organization onboarding.
- Environment secrets and local database files are excluded from the repository.

## Screenshots

Screenshots of the application can be added here to demonstrate the organizer, vendor, and administrator workspaces.

## Future Improvements

- Automated notification delivery.
- Enhanced analytics and reporting.
- Vendor availability and scheduling improvements.
- Deployment with a production database.
- Expanded automated frontend and integration testing.

## Author

Developed as a full-stack software engineering project.

**EventHub – Bringing Campus Events and Vendors Together.**