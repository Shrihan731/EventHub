# EventHub — Booking lifecycle hotfix

This archive contains the complete application source plus the booking lifecycle fix. It intentionally excludes the live SQLite database, backups, `.env`, `.venv`, and `node_modules` so extraction cannot overwrite your local data or secrets.

## Root cause fixed
The existing `bookings` table had a permanent UNIQUE(event_id, vendor_id, service_id) constraint. It blocked any later request for the same event/vendor/service even when the prior booking had been cancelled/rejected. SQLite raised an IntegrityError during `POST /requests/`, which the frontend showed as a failed booking.

## What changed
- `Backend/app/models.py`: replace the permanent combination uniqueness with a partial unique index covering only active `pending_confirmation` and `booked` rows.
- `Backend/app/main.py`: makes a timestamped database backup before schema migration; safely rebuilds the legacy bookings table to remove the old constraint while preserving booking rows and request/offer uniqueness; creates the active-only partial unique index. The migration is idempotent.
- `Backend/app/routers/requests.py`: serializes availability checks on SQLite, blocks duplicate active booking requests with a clear HTTP 409, permits a new request after cancellation/rejection, and converts integrity races into a useful API error.
- `Backend/tests/test_booking_lifecycle.py`: regression test for rebooking after cancellation.

## Important database note
Do NOT replace your existing `Backend/eventhub.db` with any older database snapshot. Keep your local database in place. On first startup after this update, the backend makes a `.bak` copy before migrating the old booking constraint. If startup reports a migration error, stop the server and restore from that timestamped backup.

## Run on Windows
Backend terminal:
```powershell
cd C:\Projects\DBS\EventHub\Backend
.\.venv\Scripts\Activate.ps1
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```
Frontend terminal:
```powershell
cd C:\Projects\DBS\EventHub\Frontend
npm run dev
```

## Verification performed in the build environment
- Backend test suite: 10 passed.
- Python compilation: passed.
- SQLite legacy-constraint migration: tested and verified idempotent.
- Frontend production build: not run in this environment because `node_modules` is intentionally excluded from the archive. Run `npm install` and `npm run build` on Windows.
