# EventHub Backend

FastAPI backend for EventHub, a campus event and vendor management platform.

## Tech Stack

- Python
- FastAPI
- SQLAlchemy
- SQLite
- JWT Authentication
- Pytest

## Project Structure

```text
Backend/
├── app/
│   ├── routers/
│   ├── static/
│   ├── database.py
│   ├── main.py
│   ├── models.py
│   ├── schemas.py
│   └── security.py
├── tests/
├── .env.example
├── create_admin_account.py
├── migrate_vendor_onboarding.py
├── requirements.txt
└── requirements-dev.txt
```

## Setup Instructions

### 1. Create a virtual environment

```bash
python -m venv .venv
```

Activate it on Windows:

```powershell
.venv\Scripts\Activate.ps1
```

### 2. Install dependencies

```bash
pip install -r requirements.txt
```

For development and testing:

```bash
pip install -r requirements-dev.txt
```

### 3. Configure environment variables

Copy `.env.example` to `.env`:

```powershell
Copy-Item .env.example .env
```

Configure the following variables:

| Variable | Description |
|---|---|
| DATABASE_URL | Database connection URL |
| SECRET_KEY | Secret used for JWT signing |
| ACCESS_TOKEN_EXPIRE_MINUTES | Access token validity |
| ADMIN_EMAIL | Administrator email configuration |

Replace the default SECRET_KEY with a strong random secret.

### 4. Start the backend

From the Backend directory:

```bash
uvicorn app.main:app --reload
```

The API will be available at:

http://127.0.0.1:8000

Interactive API documentation:

http://127.0.0.1:8000/docs

## Database

EventHub uses SQLite with SQLAlchemy for database operations.

The application includes incremental database migrations for vendor onboarding, service requests, vendor offers and role-based redesign functionality.

To run the vendor onboarding migration manually, use:

```bash
python migrate_vendor_onboarding.py
```

Run migrations only when required by the application's existing database schema.

## Testing

Run the automated backend test suite:

```bash
python -m pytest -q
```

Tests use an isolated temporary database rather than the local development database.

## Security Features

- JWT-based authentication.
- Password hashing.
- Role-based access control.
- Administrator approval workflows.
- Account disabling and soft deletion.
- SQLite foreign-key enforcement.

## Notes

- Never commit `.env` files or production secrets.
- Local database files and backups should not be committed.
- Use `.env.example` as the environment configuration template.